import os
from pathlib import Path
from typing import List, Dict, Any

from vector_db import add_texts

try:
    import docx
except ImportError:
    docx = None

try:
    import PyPDF2
except ImportError:
    PyPDF2 = None

try:
    import textract
except ImportError:
    textract = None

try:
    import win32com.client as win32  # Windows COM 自动化
except ImportError:
    win32 = None

try:
    from tika import parser as tika_parser
except ImportError:
    tika_parser = None

try:
    import mammoth
except ImportError:
    mammoth = None

import subprocess


SUPPORTED_EXTS = {".txt", ".docx", ".pdf", ".doc"}


def _extract_with_win32(file_path: Path) -> str:
    """使用 Win32 COM 自动化读取 Word 文本（需安装 MS Word 和 pywin32）"""
    if not win32:
        return ""
    try:
        word = win32.Dispatch("Word.Application")
        word.Visible = False
        doc = word.Documents.Open(str(file_path))
        text = doc.Content.Text
        doc.Close(False)
        word.Quit()
        return text
    except Exception:
        return ""


def _extract_with_antiword(file_path: Path) -> str:
    """使用 antiword 命令行工具解析旧版 .doc 文本。需先在系统安装 antiword 并加入 PATH"""
    try:
        result = subprocess.run(["antiword", str(file_path)], capture_output=True, text=True, timeout=30)
        if result.returncode == 0:
            return result.stdout
    except FileNotFoundError:
        # antiword 未安装
        pass
    except Exception:
        pass
    return ""


def _extract_with_wps(file_path: Path) -> str:
    """通过 WPS COM 把 doc/docx 另存为 txt，再读取"""
    if not win32:
        return ""
    try:
        # 不同版本的 WPS ProgID 可能为 wps.Application 或 kwps.Application
        try:
            wps = win32.Dispatch("wps.Application")
        except Exception:
            wps = win32.Dispatch("kwps.Application")
        wps.Visible = False
        doc = wps.Documents.Open(str(file_path))
        tmp_txt = str(file_path) + "_tmp.txt"
        # 7 = wdFormatText
        doc.SaveAs(tmp_txt, 7)
        doc.Close(False)
        wps.Quit()
        text = Path(tmp_txt).read_text(encoding="utf-8", errors="ignore")
        Path(tmp_txt).unlink(missing_ok=True)
        return text
    except Exception:
        return ""


def _extract_with_catdoc(path: Path) -> str:
    try:
        r = subprocess.run(["catdoc", str(path)],
                           capture_output=True, text=True, timeout=30)
        if r.returncode == 0:
            return r.stdout
    except FileNotFoundError:
        pass
    return ""


def _extract_with_tika(file_path: Path) -> str:
    """使用 Apache Tika 解析各类文档（需要安装 Java & tika-python）"""
    if not tika_parser:
        return ""
    try:
        parsed = tika_parser.from_file(str(file_path))
        return parsed.get("content", "") or ""
    except Exception:
        return ""


def _extract_with_mammoth(file_path: Path) -> str:
    """使用 mammoth 提取 Word 文本，支持 docx，也尝试 doc"""
    if not mammoth:
        return ""
    try:
        with open(file_path, "rb") as f:
            result = mammoth.extract_raw_text(f)
            return result.value or ""
    except Exception:
        return ""


def extract_text_from_file(file_path: Path) -> str:
    """根据文件类型提取纯文本"""
    ext = file_path.suffix.lower()
    if ext == ".txt":
        return file_path.read_text(encoding="utf-8", errors="ignore")
    elif ext == ".docx":
        text = ""
        if docx:
            try:
                d = docx.Document(str(file_path))
                text = "\n".join(p.text for p in d.paragraphs)
            except Exception:
                text = ""
        if not text and textract:
            try:
                text = textract.process(str(file_path)).decode("utf-8", errors="ignore")
            except Exception:
                text = ""
        if not text and mammoth:
            text = _extract_with_mammoth(file_path)
        if not text:
            text = _extract_with_win32(file_path) \
                   or _extract_with_antiword(file_path) \
                   or _extract_with_wps(file_path) \
                   or _extract_with_tika(file_path)
        if not text:
            raise RuntimeError("无法解析 .docx 文件，请确保安装 python-docx、textract 或 pywin32 + MS Word，并文件有效")
        return text
    elif ext == ".pdf":
        if not PyPDF2:
            raise RuntimeError("PyPDF2 未安装，无法解析 PDF 文件")
        text_parts: List[str] = []
        with open(file_path, "rb") as f:
            reader = PyPDF2.PdfReader(f)
            for page in reader.pages:
                text_parts.append(page.extract_text() or "")
        return "\n".join(text_parts)
    elif ext == ".doc":
        text = ""
        if textract:
            try:
                text = textract.process(str(file_path)).decode("utf-8", errors="ignore")
            except Exception:
                text = ""
        if not text:
            text = _extract_with_win32(file_path) \
                   or _extract_with_antiword(file_path) \
                   or _extract_with_catdoc(file_path) \
                   or _extract_with_wps(file_path) \
                   or _extract_with_tika(file_path) \
                   or _extract_with_mammoth(file_path)
        if not text:
            raise RuntimeError("无法解析 .doc 文件，需要安装 textract 或 pywin32 + MS Word")
        return text
    else:
        raise ValueError(f"不支持的文件类型: {ext}")


def build_vector_db_from_directory(directory: str = "documents", collection_name: str = "documents"):
    dir_path = Path(directory)
    if not dir_path.exists():
        raise FileNotFoundError(f"目录不存在: {dir_path}")

    texts: List[str] = []
    metadatas: List[Dict[str, Any]] = []

    for file in dir_path.rglob("*"):
        if file.is_file() and file.suffix.lower() in SUPPORTED_EXTS:
            try:
                content = extract_text_from_file(file)
                if not content.strip():
                    continue
                texts.append(content)
                metadatas.append({"file_name": file.name, "path": str(file)})
            except Exception as e:
                print(f"❌ 解析 {file} 失败: {e}")

    if not texts:
        print("⚠️  未找到可处理的文件。")
        return

    print(f"🚀 开始写入 {len(texts)} 条文档到向量数据库…")
    add_texts(collection_name, texts, metadatas=metadatas)
    print("✅ 写入完成！")


if __name__ == "__main__":
    build_vector_db_from_directory() 