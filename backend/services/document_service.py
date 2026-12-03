import io
from pathlib import Path
from docx import Document
from pypdf import PdfReader

ALLOWED_EXTENSIONS = {".txt", ".pdf", ".docx"}


def extract_text_from_upload(filename: str, content: bytes, max_chars: int) -> dict:
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError("Unsupported file type. Upload a .txt, .pdf, or .docx file.")

    if ext == ".txt":
        try:
            raw_text = content.decode("utf-8")
        except UnicodeDecodeError:
            raw_text = content.decode("latin-1", errors="ignore")
    elif ext == ".pdf":
        reader = PdfReader(io.BytesIO(content))
        pages = [page.extract_text() or "" for page in reader.pages]
        raw_text = "\n".join(pages)
    else:
        doc = Document(io.BytesIO(content))
        raw_text = "\n".join(p.text for p in doc.paragraphs)

    normalized = " ".join(raw_text.split())
    if not normalized:
        raise ValueError("No readable text could be extracted from the uploaded file.")

    truncated = len(normalized) > max_chars
    final_text = normalized[:max_chars]
    return {
        "text": final_text,
        "truncated": truncated,
        "original_length": len(normalized),
    }
