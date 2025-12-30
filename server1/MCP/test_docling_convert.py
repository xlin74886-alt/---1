import sys
from pathlib import Path

try:
    from docling import Document as DoclingDoc
except ImportError:
    print("❌ 未安装 docling，请先执行: pip install docling")
    sys.exit(1)


def convert_file(src_path: Path, save_txt: bool = True) -> str:
    """使用 Docling 解析 Word 文档并可选保存为同名 txt"""
    if not src_path.exists():
        raise FileNotFoundError(src_path)
    doc = DoclingDoc(src_path)
    text = "\n".join(doc.paragraphs)
    if save_txt:
        dst = src_path.with_suffix(".txt")
        dst.write_text(text, encoding="utf-8", errors="ignore")
        print(f"✅ 已保存为 {dst}")
    return text


def main():
    if len(sys.argv) < 2:
        print("用法: python test_docling_convert.py <文件路径1> [文件路径2 ...]")
        return
    for arg in sys.argv[1:]:
        path = Path(arg)
        print(f"\n=== 处理 {path.name} ===")
        try:
            text = convert_file(path)
            preview = text[:500] + ("..." if len(text) > 500 else "")
            print("内容预览:\n", preview)
        except Exception as e:
            print(f"❌ 解析失败: {e}")


if __name__ == "__main__":
    main() 