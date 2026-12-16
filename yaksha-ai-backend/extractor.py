"""Text extraction utilities for uploaded textbook and document files."""

from __future__ import annotations

import io
from dataclasses import dataclass
from pathlib import Path

from docx import Document as DocxDocument
from pypdf import PdfReader

SUPPORTED_EXTENSIONS = {".txt", ".md", ".csv", ".json", ".log", ".pdf", ".docx"}
MAX_FILE_BYTES = 20 * 1024 * 1024  # 20 MB


class ExtractionError(ValueError):
    """Raised when an uploaded file cannot be parsed or yields no readable text."""


@dataclass(frozen=True)
class ExtractedDocument:
    """Normalized text and metadata extracted from an uploaded file."""

    text: str
    page_count: int | None
    extension: str


def _decode_plain_text(raw_bytes: bytes) -> str:
    for encoding in ("utf-8-sig", "utf-8", "cp1252", "latin-1"):
        try:
            return raw_bytes.decode(encoding)
        except UnicodeDecodeError:
            continue
    return raw_bytes.decode("utf-8", errors="replace")


def _extract_pdf(raw_bytes: bytes) -> tuple[str, int]:
    try:
        reader = PdfReader(io.BytesIO(raw_bytes))
    except Exception as exc:
        raise ExtractionError(f"Could not open PDF file: {exc}") from exc

    if reader.is_encrypted:
        try:
            decrypt_result = reader.decrypt("")
            if not decrypt_result:
                raise ExtractionError("This PDF is password-protected and cannot be read.")
        except ExtractionError:
            raise
        except Exception as exc:
            raise ExtractionError("This PDF is encrypted and cannot be read.") from exc

    pages: list[str] = []
    for idx, page in enumerate(reader.pages, start=1):
        content = (page.extract_text() or "").strip()
        if content:
            pages.append(f"[Page {idx}]\n{content}")

    if not pages:
        raise ExtractionError(
            "No selectable text was found in this PDF. It may be a scanned image-only PDF."
        )

    return "\n\n".join(pages), len(reader.pages)


def _extract_docx(raw_bytes: bytes) -> str:
    try:
        doc = DocxDocument(io.BytesIO(raw_bytes))
    except Exception as exc:
        raise ExtractionError(f"Could not open DOCX file: {exc}") from exc

    parts: list[str] = []
    for paragraph in doc.paragraphs:
        text = paragraph.text.strip()
        if text:
            parts.append(text)

    for table in doc.tables:
        for row in table.rows:
            row_cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
            if row_cells:
                parts.append(" | ".join(row_cells))

    combined = "\n\n".join(parts).strip()
    if not combined:
        raise ExtractionError("The uploaded DOCX file contains no readable text.")
    return combined


def extract_text_from_file(filename: str, raw_bytes: bytes) -> ExtractedDocument:
    """Extract readable text from supported textbook/document file formats."""
    if not raw_bytes:
        raise ExtractionError("The uploaded file is empty.")
    if len(raw_bytes) > MAX_FILE_BYTES:
        raise ExtractionError("File exceeds the 20 MB upload limit.")

    ext = Path(filename or "").suffix.lower()
    if ext not in SUPPORTED_EXTENSIONS:
        supported = ", ".join(sorted(SUPPORTED_EXTENSIONS))
        raise ExtractionError(
            f"Unsupported file type '{ext or 'unknown'}'. Supported formats: {supported}"
        )

    if ext == ".pdf":
        text, page_count = _extract_pdf(raw_bytes)
        return ExtractedDocument(text=text, page_count=page_count, extension=ext)

    if ext == ".docx":
        text = _extract_docx(raw_bytes)
        return ExtractedDocument(text=text, page_count=None, extension=ext)

    text = _decode_plain_text(raw_bytes).strip()
    if not text:
        raise ExtractionError("The uploaded text file is empty.")
    return ExtractedDocument(text=text, page_count=None, extension=ext)
