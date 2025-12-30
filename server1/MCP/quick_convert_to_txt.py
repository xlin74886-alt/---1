import sys
from pathlib import Path
import docx2txt

try:
    import mammoth
except ImportError:
    mammoth = None

try:
    import win32com.client as win32
except ImportError:
    win32 = None


def convert_with_docx2txt(file: Path) -> str:
    try:
        return docx2txt.process(str(file))
    except Exception as e:
        print(f"docx2txt 失败: {e}")
        return ""


def convert_with_mammoth(file: Path) -> str:
    if not mammoth:
        return ""
    try:
        with open(file, "rb") as f:
            result = mammoth.extract_raw_text(f)
            return result.value or ""
    except Exception as e:
        print(f"mammoth 失败: {e}")
        return ""


def convert_with_wps(file: Path) -> str:
    if not win32:
        return ""
    try:
        try:
            wps = win32.Dispatch("wps.Application")
        except Exception:
            wps = win32.Dispatch("kwps.Application")
        wps.Visible = False
        doc = wps.Documents.Open(str(file))
        tmp = Path(file).with_suffix(".tmp.txt")
        doc.SaveAs(str(tmp), 7)
        doc.Close(False)
        wps.Quit()
        text = tmp.read_text(encoding="utf-8", errors="ignore")
        tmp.unlink(missing_ok=True)
        return text
    except Exception as e:
        print(f"WPS COM 失败: {e}")
        return ""


def main():
    if len(sys.argv) < 2:
        print("用法: python quick_convert_to_txt.py <文件路径>")
        return
    file = Path(sys.argv[1])
    if not file.exists():
        print("文件不存在")
        return

    text = ""
    if file.suffix.lower() == ".docx":
        text = convert_with_docx2txt(file) or convert_with_mammoth(file) or convert_with_wps(file)
    elif file.suffix.lower() == ".doc":
        text = convert_with_mammoth(file) or convert_with_wps(file)
    else:
        print("暂只支持 .doc / .docx")
        return

    if text:
        print("✅ 转换成功，前 300 字:\n")
        print(text[:300])
    else:
        print("❌ 所有方法都失败，无法转换")


if __name__ == "__main__":
    main() 