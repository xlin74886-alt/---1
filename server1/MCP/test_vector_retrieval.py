"""test_vector_retrieval.py
用法:
    python test_vector_retrieval.py "查询内容" [top_k]

功能:
    调用 vector_db.similarity_search 检索 documents 集合，
    打印命中条数、得分及片段预览，方便验证向量库是否正常。
"""

import sys
from vector_db import similarity_search

def main():
    if len(sys.argv) < 2:
        print("用法: python test_vector_retrieval.py <查询句子> [top_k]")
        return

    query = sys.argv[1]
    try:
        top_k = int(sys.argv[2]) if len(sys.argv) > 2 else 5
    except ValueError:
        top_k = 5

    results = similarity_search("documents", query, top_k=top_k)
    print(f"🔍 查询: {query}")
    print(f"返回 {len(results)} 条结果 (top_k={top_k})\n")
    for idx, item in enumerate(results, 1):
        score = item["score"]
        meta = item.get("metadata", {}) or {}
        file_name = meta.get("file_name", "")
        preview = item["document"][:200].replace("\n", " ")
        print(f"{idx}. 文件: {file_name}  距离: {score:.4f}\n   片段: {preview}...\n")

if __name__ == "__main__":
    main() 