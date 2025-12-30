from pathlib import Path
from typing import List, Optional, Dict, Any

import chromadb

# ------------------ 初始化 Chroma Client ------------------

CHROMA_PERSIST_DIR = Path(__file__).parent / "chroma_storage"
CHROMA_PERSIST_DIR.mkdir(exist_ok=True)

# 新架构(>=0.5) 提供 PersistentClient，旧版本依旧使用原 Settings 方式
if hasattr(chromadb, "PersistentClient"):
    _client = chromadb.PersistentClient(path=str(CHROMA_PERSIST_DIR))
else:
    from chromadb.config import Settings
    _client = chromadb.Client(
        Settings(
            chroma_db_impl="duckdb+parquet",
            persist_directory=str(CHROMA_PERSIST_DIR),
        )
    )

# ----------------------------------------------------------

# 加载中文/多语句向量模型，可根据需要更换
_EMBEDDING_MODEL_NAME = "moka-ai/m3e-small"  # 开源中文句嵌入模型
from sentence_transformers import SentenceTransformer

_embedding_model: Optional[SentenceTransformer] = None


def _get_embedding_model() -> SentenceTransformer:
    """懒加载 embedding 模型"""
    global _embedding_model
    if _embedding_model is None:
        import os
        os.environ.setdefault("HF_HUB_OFFLINE", "1")  # 强制离线
        _embedding_model = SentenceTransformer(_EMBEDDING_MODEL_NAME, local_files_only=True)
    return _embedding_model


def _embed_texts(texts: List[str]) -> List[List[float]]:
    """使用 SentenceTransformer 生成嵌入向量"""
    model = _get_embedding_model()
    return model.encode(texts, normalize_embeddings=True).tolist()


# ---------------------------- Chroma 操作 API ----------------------------


def get_or_create_collection(name: str):
    """获取或创建 collection"""
    try:
        coll = _client.get_collection(name)
    except Exception:
        coll = _client.create_collection(name)
    return coll


def add_texts(collection_name: str, texts: List[str], metadatas: Optional[List[Dict[str, Any]]] = None,
               ids: Optional[List[str]] = None):
    """向指定集合插入文本（自动生成嵌入）"""
    import uuid
    coll = get_or_create_collection(collection_name)
    embeddings = _embed_texts(texts)
    if ids is None:
        ids = [str(uuid.uuid4()) for _ in texts]
    coll.add(documents=texts, embeddings=embeddings, metadatas=metadatas or [{} for _ in texts], ids=ids)
    # 新版 PersistentClient 会自动持久化；旧版需要显式调用 persist，但有方法才调用
    if hasattr(_client, "persist"):
        try:
            _client.persist()
        except Exception:
            pass


def similarity_search(collection_name: str, query_text: str, top_k: int = 5):
    """在指定集合中进行相似度检索，返回 top_k 条结果"""
    coll = get_or_create_collection(collection_name)
    query_embed = _embed_texts([query_text])[0]
    results = coll.query(query_embeddings=[query_embed], n_results=top_k)
    # 返回 (文本, metadata, score) 列表
    outs = []
    for docs, metas, dists in zip(results["documents"], results["metadatas"], results["distances"]):
        for doc, meta, dist in zip(docs, metas, dists):
            outs.append({"document": doc, "metadata": meta, "score": dist})
    return outs


if __name__ == "__main__":
    # 简单测试
    sample_texts = [
        "风力发电是一种可再生能源形式。",
        "太阳能利用光伏面板将阳光转化为电能。",
        "储能技术对于平滑可再生能源输出非常重要。"
    ]
    add_texts("demo", sample_texts)
    res = similarity_search("demo", "什么是风力发电？")
    for r in res:
        print(r) 