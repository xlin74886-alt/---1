import json
import time
import re

from MCP.deepseek_config import DEEPSEEK_CONFIG
from MCP.test_deepseek_api import DeepSeekAPI
from MCP.db_utils import init_db, start_conversation, save_message, fetch_recent_messages, list_conversations, fetch_employee_by_name, fetch_employee_in_text, fetch_document_in_text, fetch_document_by_name
import uuid
from MCP.vector_db import similarity_search


def chat_loop(system_prompt: str = "你是一个大型语言模型助手，能够流畅地用中文与用户对话。", model: str = None,
              temperature: float = None, max_tokens: int = None):
    """简单的命令行对话循环。

    Args:
        system_prompt: 对话系统角色设定。
        model: 使用的模型名称，默认取 deepseek_config 里的 default_model。
        temperature: 随机性控制，默认取配置文件 default_temperature。
        max_tokens: 回复最大 token 数，默认取配置文件 default_max_tokens。
    """

    # 从配置文件获取默认值
    if model is None:
        model = DEEPSEEK_CONFIG.get("default_model", "deepseek-chat")
    if temperature is None:
        temperature = DEEPSEEK_CONFIG.get("default_temperature", 0.7)
    if max_tokens is None:
        max_tokens = DEEPSEEK_CONFIG.get("default_max_tokens", 1000)

    # 初始化 API 客户端
    client = DeepSeekAPI()

    # 初始化数据库并生成 conversation_id
    init_db()
    conversation_id = start_conversation()

    # 对话历史，加入系统提示词
    conversation = [{"role": "system", "content": system_prompt}]

    print("\n================ DeepSeek 简易对话 ================")
    print("输入内容后回车发送，输入 /exit 或 /quit 退出\n")

    while True:
        try:
            user_input = input("👤 你: ").strip()
        except (KeyboardInterrupt, EOFError):
            print("\n👋 已退出对话")
            break

        # 退出指令
        if user_input.lower() in {"/exit", "exit", "/quit", "quit"}:
            print("👋 已退出对话")
            break

        # history 命令：/history [n]
        if user_input.lower().startswith("/history"):
            try:
                parts = user_input.split()
                n = int(parts[1]) if len(parts) > 1 else 10
            except (ValueError, IndexError):
                n = 10
            rows = fetch_recent_messages(conversation_id, n)
            print(f"📜 最近 {n} 条消息 (新→旧):")
            for row in rows:
                ts = row["created_at"].strftime("%Y-%m-%d %H:%M:%S")
                print(f"[{ts}] {row['role']}: {row['content']}")
            continue

        # list 命令：/list 会话
        if user_input.lower().startswith("/list"):
            rows = list_conversations()
            print("🗂️  最近活跃的会话:")
            for idx, row in enumerate(rows, 1):
                ts = row["last_time"].strftime("%Y-%m-%d %H:%M:%S")
                cid = row["conversation_id"]
                print(f"{idx}. {cid} (last: {ts})")
            continue

        # ---------- 自动注入知识 ----------
        # 1. 员工 / 文档数据库
        injected = False
        employee = fetch_employee_in_text(user_input)
        if employee:
            emp_name = employee["name"]
            emp_json = json.dumps(employee, ensure_ascii=False, indent=2, default=str)
            conversation.append({"role": "system", "content": f"以下是员工 {emp_name} 的数据库信息:\n{emp_json}\n请结合这些信息回答用户的提问。"})
            injected = True

        # 文档数据库
        if not injected:
            doc = fetch_document_in_text(user_input)
            if doc:
                doc_name = doc["name"]
                doc_json = json.dumps(doc, ensure_ascii=False, indent=2, default=str)
                conversation.append({"role": "system", "content": f"以下是文档 {doc_name} 的数据库信息:\n{doc_json}\n请结合这些信息回答用户的提问。请在回答中附上该文档的链接。"})

        if not user_input:
            continue

        # 添加用户消息
        conversation.append({"role": "user", "content": user_input})

        # 2. 向量数据库检索（放在用户消息之后，使参考片段更靠近模型输入尾部）
        try:
            vec_results = similarity_search("documents", user_input, top_k=3)

            if vec_results:
                passages = []
                # 先把需要查的文件名收集起来，避免对数据库重复查询
                need_names = {item["metadata"].get("file_name") for item in vec_results}
                url_map = {}
                for name in need_names:
                    row = fetch_document_by_name(name)          # 返回 None 或 dict
                    if row:
                        url_map[name] = row["file_url"]

                for i, item in enumerate(vec_results, 1):
                    meta = item["metadata"] or {}
                    fname = meta.get("file_name", "文档")
                    snippet = item["document"][:400].replace("\n", " ")
                    link = url_map.get(fname, "")               # 没查到就留空
                    if link:
                        passages.append(f"【{i}.{fname}】{snippet}\n链接: {link}")
                    else:
                        passages.append(f"【{i}.{fname}】{snippet}")

                conversation.append({
                    "role": "system",
                    "content": (
                        "下列为与用户问题最相关的文档片段，请根据它们回答；若答案不在片段中则回复“资料中未找到”。请在回答中附上引用文档的链接。\n"
                        + "\n".join(passages)
                    )
                })
        except Exception as e:
            # 若向量库不可用，忽略，但打印一次警告方便调试
            print("[向量检索异常]", e)

        # 保存到数据库
        save_message(conversation_id, "user", user_input)

        # 调用 API 获取回复
        result = client.chat_completion(
            conversation,
            model=model,
            temperature=temperature,
            max_tokens=max_tokens
        )

        if result and "choices" in result and result["choices"]:
            ai_msg = result["choices"][0]["message"]["content"]
            print("🤖 AI: " + ai_msg)

            # 记录 AI 回复到对话历史
            conversation.append({"role": "assistant", "content": ai_msg})
            # 保存到数据库
            save_message(conversation_id, "assistant", ai_msg)

            # 打印 token 使用情况（如有）
            if "usage" in result:
                usage = result["usage"]
                tokens_info = json.dumps(usage, ensure_ascii=False)
                print(f"📊 Token 用量: {tokens_info}")
        else:
            print("❌ 获取回复失败，请稍后重试。")
            # 防止无限累积错误消息
            time.sleep(1)


def ask_wind_turbine_qa(
    user_input: str,
    system_prompt: str = "你是一个专业的风机问答助手，能够流畅地用中文为风电行业用户解答问题。",
    model: str = None,
    temperature: float = None,
    max_tokens: int = None,
    mode: str = "all",
    conversation_id: str = None
) -> dict:
    """
    单轮风机智能问答，结合数据库和知识库，返回AI回复字符串
    mode: 'all'（数据库+知识库）或 'db'（仅数据库）
    conversation_id: 会话ID，支持短期记忆（记忆最近10条问答）
    返回dict: {"answer": ..., "conversation_id": ...}
    """
    if model is None:
        model = DEEPSEEK_CONFIG.get("default_model", "deepseek-chat")
    if temperature is None:
        temperature = DEEPSEEK_CONFIG.get("default_temperature", 0.7)
    if max_tokens is None:
        max_tokens = DEEPSEEK_CONFIG.get("default_max_tokens", 1000)

    client = DeepSeekAPI()
    init_db()
    # 会话ID处理
    if not conversation_id:
        conversation_id = start_conversation()
    # 取历史消息（短期记忆）
    history = fetch_recent_messages(conversation_id, limit=10)
    conversation = []
    if system_prompt:
        conversation.append({"role": "system", "content": system_prompt})
    # 按时间正序拼接历史
    for row in reversed(history):
        conversation.append({"role": row["role"], "content": row["content"]})
    # ---------- 自动注入知识 ----------
    injected = False
    employee = fetch_employee_in_text(user_input)
    if employee:
        emp_name = employee["name"]
        emp_json = json.dumps(employee, ensure_ascii=False, indent=2, default=str)
        conversation.append({"role": "system", "content": f"以下是员工 {emp_name} 的数据库信息:\n{emp_json}\n请结合这些信息回答用户的提问。"})
        injected = True
    if not injected:
        doc = fetch_document_in_text(user_input)
        if doc:
            doc_name = doc["name"]
            doc_json = json.dumps(doc, ensure_ascii=False, indent=2, default=str)
            conversation.append({"role": "system", "content": f"以下是文档 {doc_name} 的数据库信息:\n{doc_json}\n请结合这些信息回答用户的提问。请在回答中附上该文档的链接。"})
    if not user_input:
        return {"answer": "问题不能为空", "conversation_id": conversation_id}
    conversation.append({"role": "user", "content": user_input})
    # 向量数据库检索（仅mode==all时）
    if mode == "all":
        try:
            vec_results = similarity_search("documents", user_input, top_k=3)
            if vec_results:
                passages = []
                need_names = {item["metadata"].get("file_name") for item in vec_results}
                url_map = {}
                for name in need_names:
                    row = fetch_document_by_name(name)
                    if row:
                        url_map[name] = row["file_url"]
                for i, item in enumerate(vec_results, 1):
                    meta = item["metadata"] or {}
                    fname = meta.get("file_name", "文档")
                    snippet = item["document"][:400].replace("\n", " ")
                    link = url_map.get(fname, "")
                    if link:
                        passages.append(f"【{i}.{fname}】{snippet}\n链接: {link}")
                    else:
                        passages.append(f"【{i}.{fname}】{snippet}")
                conversation.append({
                    "role": "system",
                    "content": (
                        "下列为与用户问题最相关的文档片段，请根据它们回答；若答案不在片段中则回复“资料中未找到”。请在回答中附上引用文档的链接。\n"
                        + "\n".join(passages)
                    )
                })
        except Exception as e:
            pass
    # 保存本轮用户消息
    save_message(conversation_id, "user", user_input)
    result = client.chat_completion(
        conversation,
        model=model,
        temperature=temperature,
        max_tokens=max_tokens
    )
    if result and "choices" in result and result["choices"]:
        ai_msg = result["choices"][0]["message"]["content"]
        save_message(conversation_id, "assistant", ai_msg)
        return {"answer": ai_msg, "conversation_id": conversation_id}
    else:
        return {"answer": "❌ 获取回复失败，请稍后重试。", "conversation_id": conversation_id}


if __name__ == "__main__":
    chat_loop() 