import shutil
from pathlib import Path
from typing import List

import docx2txt
from vector_db import add_texts

try:
    import win32com.client as win32
except ImportError:
    win32 = None

try:
    from docling import Document as DoclingDoc
except ImportError:
    DoclingDoc = None

SUPPORTED_DOC_EXTS = {".docx", ".doc"}
SUPPORTED_TXT_EXTS = {".txt"}


def convert_docx_to_txt(src: Path, dst: Path):
    """将 docx 或伪装 docx 的文件转换为 txt，依次尝试 docx2txt -> mammoth -> WPS COM"""
    text = ""
    # 1. docx2txt
    try:
        text = docx2txt.process(str(src))
    except Exception as e:
        print(f"docx2txt 失败 {src}: {e}")
    # 2. mammoth
    if (not text) and mammoth:
        try:
            with open(src, "rb") as f:
                result = mammoth.extract_raw_text(f)
                text = result.value or ""
        except Exception as e:
            print(f"mammoth 失败 {src}: {e}")
    # 3. WPS COM
    if (not text):
        try:
            convert_doc_to_txt_via_wps(src, dst)
            return True
        except Exception as e:
            print(f"WPS COM 失败 {src}: {e}")
    if text:
        dst.write_text(text, encoding="utf-8", errors="ignore")
        return True
    return False


def convert_doc_to_txt_via_wps(src: Path, dst: Path):
    """利用 WPS COM 接口把 .doc 另存为 txt"""
    if not win32:
        raise RuntimeError("未安装 pywin32，无法调用 WPS COM")
    wps = None
    try:
        try:
            wps = win32.Dispatch("wps.Application")
        except Exception:
            wps = win32.Dispatch("kwps.Application")
        wps.Visible = False
        doc = wps.Documents.Open(str(src))
        # 7 = wdFormatText
        doc.SaveAs(str(dst), 7)
        doc.Close(False)
    finally:
        if wps:
            wps.Quit()


def convert_documents_to_txt(src_dir: str = "documents", out_dir: str = "converted_txt") -> List[Path]:
    src_path = Path(src_dir)
    out_path = Path(out_dir)
    out_path.mkdir(parents=True, exist_ok=True)

    txt_files: List[Path] = []
    for file in src_path.rglob("*"):
        if file.suffix.lower() in SUPPORTED_TXT_EXTS:
            # 直接复制到输出目录
            dst = out_path / file.name
            shutil.copyfile(file, dst)
            txt_files.append(dst)
        elif file.suffix.lower() == ".docx":
            dst = out_path / (file.stem + ".txt")
            success = convert_docx_to_txt(file, dst)
            if success:
                txt_files.append(dst)
        elif file.suffix.lower() == ".doc":
            dst = out_path / (file.stem + ".txt")
            try:
                convert_doc_to_txt_via_wps(file, dst)
                txt_files.append(dst)
            except Exception as e:
                print(f"❌ doc 转换失败 {file}: {e}")
    return txt_files


def embed_txt_files(txt_files: List[Path], collection: str = "documents"):
    texts = [p.read_text(encoding="utf-8", errors="ignore") for p in txt_files]
    metas = [{"file_name": p.name, "path": str(p)} for p in txt_files]
    add_texts(collection, texts, metadatas=metas)


def convert_with_docling(src: Path) -> str:
    if not DoclingDoc:
        return ""
    try:
        doc = DoclingDoc(src)
        return "\n".join(doc.paragraphs)
    except Exception:
        return ""


if __name__ == "__main__":
    txts = convert_documents_to_txt()
    if txts:
        print(f"🚀 已转换 {len(txts)} 个 txt，开始写入向量库…")
        embed_txt_files(txts)
        print("✅ 全部完成！")
    else:
        print("⚠️  没有成功转换的文件。") 