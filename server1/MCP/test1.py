"""docling 诊断脚本

1. 尝试导入 docling，并打印：
   • 成功/失败信息
   • 版本号（优先 __version__，否则通过 pkg_resources 查询）
   • 模块文件路径
   • 与 Document 相关的属性名
2. 若导入失败，输出完整 Traceback 以便排查。
"""

import importlib
import traceback
from pathlib import Path

# 当前仅支持 docx。若需要处理 .doc，请先在 Office/WPS 中另存为 .docx，然后再运行脚本。


def _get_docling_version(mod) -> str:
    """安全获取 docling 版本号。"""
    # 优先尝试 __version__
    version = getattr(mod, "__version__", None)
    if version:
        return version

    # 尝试通过已安装包元数据获取
    try:
        import pkg_resources  # type: ignore

        return pkg_resources.get_distribution("docling").version
    except Exception:
        return "未知"


def chunk_text(text: str, max_len: int = 400) -> list[str]:
    buf, chunks = [], []
    for ln in text.splitlines():
        if not ln.strip():
            continue
        buf.append(ln)
        if sum(len(s) for s in buf) >= max_len:
            chunks.append("\n".join(buf))
            buf = []
    if buf:
        chunks.append("\n".join(buf))
    return chunks


def main():
    try:
        docling = importlib.import_module("docling")
    except Exception:
        print("❌ 无法导入 docling，异常详情如下：")
        traceback.print_exc()
        return

    # 成功导入
    print("✅ 成功导入 docling 模块！")

    # 打印版本
    print("docling 版本:", _get_docling_version(docling))

    # 打印模块文件路径
    mod_path = getattr(docling, "__file__", "<未知>")
    print("模块文件路径:", Path(mod_path))

    # 列出可能与 Document 相关的属性，最多 20 个
    doc_attrs = [name for name in dir(docling) if "Document" in name][:20]
    print("Document 相关属性:", doc_attrs or "<未找到>")

    try:
        from docling.core import DoclingDocument
        print("可用的 DoclingDocument:", DoclingDocument)
    except ImportError:
        print("当前版本未提供 docling.core.DoclingDocument")

    # ----------- 可选：演示 DocumentConverter 使用 -----------
    # 运行方式: python test1.py <文件路径>
    import sys

    if len(sys.argv) >= 2:
        try:
            from docling.document_converter import DocumentConverter

            file_path = Path(sys.argv[1])
            if not file_path.exists():
                print(f"⚠️  文件不存在: {file_path}")
            else:
                print(f"🚀 开始转换文件: {file_path}")
                converter = DocumentConverter()
                if file_path.suffix.lower() == ".docx":
                    # 解析 docx
                    result = converter.convert(source=str(file_path))
                    doc = result.document
                    preview = "\n".join(t.text for t in doc.texts[:5])
                    print("内容预览:\n", preview, "..." if len(doc.texts) > 5 else "")

                    # ---- 写入向量库 ----
                    text_md = doc.export_to_markdown()
                    chunks = chunk_text(text_md)            # 切块
                    from vector_db import add_texts
                    add_texts("documents", chunks,
                              metadatas=[{"file_name": file_path.name}]*len(chunks))
                    print(f"✅ 已写入 {len(chunks)} 段文本到向量库")
                else:
                    print("⚠️  当前脚本仅支持 .docx 文件；请先将 .doc 另存为 .docx 再试。")
        except ImportError:
            print("当前 docling 版本未提供 DocumentConverter，跳过文档转换演示。")
        except Exception as e:
            print(f"❌ 转换失败: {e}")
    else:
        print("（如需测试文档转换，请在命令行附加文件路径。例如: python test1.py example.docx）")


if __name__ == "__main__":
    main()