from dataclasses import dataclass
from pathlib import Path
from typing import List

import pymupdf
from docx import Document as DocxDocument
from fastapi import HTTPException, status

from app.schemas.documents import DocumentFileType


@dataclass(frozen=True)
class ExtractedPage:
    page_number: int
    text: str


@dataclass(frozen=True)
class ExtractedDocument:
    page_count: int
    pages: List[ExtractedPage]
    preview_text: str


def _normalize_text(raw: str) -> str:
    lines = [line.strip() for line in raw.splitlines()]
    non_empty = [line for line in lines if line]
    return "\n".join(non_empty)


def _build_preview(pages: List[ExtractedPage], max_chars: int = 500) -> str:
    combined = "\n\n".join(page.text for page in pages if page.text).strip()
    if len(combined) <= max_chars:
        return combined
    return f"{combined[:max_chars].rstrip()}..."


def extract_pdf(file_path: Path) -> ExtractedDocument:
    """Extract page-numbered text from a PDF file using PyMuPDF."""
    try:
        with pymupdf.open(file_path) as pdf_doc:
            pages: List[ExtractedPage] = []
            for idx, page in enumerate(pdf_doc, start=1):
                cleaned = _normalize_text(page.get_text("text"))
                pages.append(ExtractedPage(page_number=idx, text=cleaned))
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to parse PDF file. Ensure the file is a valid, uncorrupted PDF.",
        ) from exc

    page_count = max(1, len(pages))
    return ExtractedDocument(
        page_count=page_count,
        pages=pages,
        preview_text=_build_preview(pages),
    )


def extract_docx(file_path: Path) -> ExtractedDocument:
    """Extract paragraph and table text from a DOCX file using python-docx."""
    try:
        docx_file = DocxDocument(str(file_path))
        segments: List[str] = [
            para.text.strip() for para in docx_file.paragraphs if para.text.strip()
        ]
        for table in docx_file.tables:
            for row in table.rows:
                row_text = " | ".join(
                    cell.text.strip() for cell in row.cells if cell.text.strip()
                )
                if row_text:
                    segments.append(row_text)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to parse DOCX file. Ensure the file is a valid Word document.",
        ) from exc

    cleaned = "\n".join(segments)
    pages = [ExtractedPage(page_number=1, text=cleaned)]
    return ExtractedDocument(
        page_count=1,
        pages=pages,
        preview_text=_build_preview(pages),
    )


def extract_txt(file_path: Path) -> ExtractedDocument:
    """Extract normalized UTF-8 text from a plain text file."""
    try:
        raw = file_path.read_text(encoding="utf-8", errors="replace")
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to read TXT file.",
        ) from exc

    cleaned = _normalize_text(raw)
    pages = [ExtractedPage(page_number=1, text=cleaned)]
    return ExtractedDocument(
        page_count=1,
        pages=pages,
        preview_text=_build_preview(pages),
    )


def extract_document_text(
    file_path: Path, file_type: DocumentFileType
) -> ExtractedDocument:
    """Dispatch text extraction based on validated document file type."""
    if file_type == "PDF":
        return extract_pdf(file_path)
    if file_type == "DOCX":
        return extract_docx(file_path)
    return extract_txt(file_path)
