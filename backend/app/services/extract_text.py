from __future__ import annotations

import io
import re
from pathlib import Path


def extract_text_from_bytes(data: bytes, filename: str | None = None) -> tuple[str, str]:
    """Return (text, method). Supports PDF via pypdf, DOCX via zip/xml lite, else UTF-8."""
    name = (filename or "").lower()
    if name.endswith(".pdf") or data[:4] == b"%PDF":
        text = _pdf_text(data)
        if text.strip():
            return text, "pypdf"
    if name.endswith(".docx") or _looks_like_docx(data):
        text = _docx_text(data)
        if text.strip():
            return text, "docx-xml"
    text = data.decode("utf-8", errors="ignore")
    return text, "utf8"


def _pdf_text(data: bytes) -> str:
    try:
        from pypdf import PdfReader
    except ImportError:
        return ""
    reader = PdfReader(io.BytesIO(data))
    parts: list[str] = []
    for page in reader.pages:
        parts.append(page.extract_text() or "")
    return "\n".join(parts)


def _looks_like_docx(data: bytes) -> bool:
    return data[:2] == b"PK" and b"word/" in data[:2000]


def _docx_text(data: bytes) -> str:
    import zipfile
    from xml.etree import ElementTree as ET

    try:
        with zipfile.ZipFile(io.BytesIO(data)) as zf:
            xml = zf.read("word/document.xml")
    except Exception:  # noqa: BLE001
        return ""
    root = ET.fromstring(xml)
    texts = [
        node.text
        for node in root.iter()
        if node.tag.endswith("}t") and node.text
    ]
    return "\n".join(texts)


def clean_resume_text(text: str) -> str:
    text = text.replace("\x00", " ")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def guess_name_from_filename(filename: str | None) -> str | None:
    if not filename:
        return None
    stem = Path(filename).stem
    stem = re.sub(r"(?i)(resume|cv|curriculum|vitae|_|-)+", " ", stem)
    stem = re.sub(r"\d+", " ", stem)
    parts = [p for p in stem.split() if len(p) > 1]
    if 1 <= len(parts) <= 4:
        return " ".join(w.capitalize() for w in parts)
    return None
