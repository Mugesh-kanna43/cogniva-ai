import re
import shutil
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from typing import List
from uuid import UUID, uuid4

from fastapi import HTTPException, UploadFile, status

from app.core.config import get_settings
from app.schemas.documents import DocumentFileType
from app.services.document_extractor import ExtractedPage, extract_document_text

ALLOWED_EXTENSIONS: dict[str, DocumentFileType] = {
    ".pdf": "PDF",
    ".docx": "DOCX",
    ".txt": "TXT",
}

SAFE_FILENAME_RE = re.compile(r"[^A-Za-z0-9._-]+")


@dataclass(frozen=True)
class DocumentRecord:
    id: UUID
    user_id: UUID
    filename: str
    file_type: DocumentFileType
    size_bytes: int
    page_count: int
    status: str
    collection_id: UUID | None
    storage_path: Path
    preview_text: str
    extracted_pages: List[ExtractedPage]
    created_at: datetime


def _sanitize_filename(raw_name: str | None) -> str:
    base = Path(raw_name or "document.txt").name
    cleaned = SAFE_FILENAME_RE.sub("_", base).strip("._")
    return cleaned or "document.txt"


def _detect_file_type(filename: str) -> DocumentFileType:
    suffix = Path(filename).suffix.lower()
    file_type = ALLOWED_EXTENSIONS.get(suffix)
    if file_type is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Only PDF, DOCX, and TXT files are allowed.",
        )
    return file_type


class DocumentStore:
    """Phase 3 document repository with safe local disk storage and per-user isolation."""

    def __init__(self) -> None:
        self._records: dict[UUID, DocumentRecord] = {}
        self._lock = Lock()

    def clear(self) -> None:
        with self._lock:
            self._records.clear()

    async def save_and_extract(
        self,
        user_id: UUID,
        upload: UploadFile,
        collection_id: UUID | None = None,
    ) -> DocumentRecord:
        settings = get_settings()
        safe_name = _sanitize_filename(upload.filename)
        file_type = _detect_file_type(safe_name)

        max_bytes = settings.MAX_UPLOAD_MB * 1024 * 1024
        content = await upload.read(max_bytes + 1)
        if len(content) == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded file is empty.",
            )
        if len(content) > max_bytes:
            raise HTTPException(
                status_code=status.HTTP_413_CONTENT_TOO_LARGE,
                detail=f"File exceeds maximum allowed size of {settings.MAX_UPLOAD_MB} MB.",
            )

        doc_id = uuid4()
        doc_dir = Path(settings.STORAGE_DIR) / str(user_id) / str(doc_id)
        doc_dir.mkdir(parents=True, exist_ok=True)
        file_path = doc_dir / safe_name
        file_path.write_bytes(content)

        try:
            extracted = extract_document_text(file_path, file_type)
        except Exception:
            shutil.rmtree(doc_dir, ignore_errors=True)
            raise

        record = DocumentRecord(
            id=doc_id,
            user_id=user_id,
            filename=safe_name,
            file_type=file_type,
            size_bytes=len(content),
            page_count=extracted.page_count,
            status="extracted",
            collection_id=collection_id,
            storage_path=file_path,
            preview_text=extracted.preview_text,
            extracted_pages=extracted.pages,
            created_at=datetime.now(timezone.utc),
        )

        with self._lock:
            self._records[doc_id] = record
        return record

    def list_for_user(
        self,
        user_id: UUID,
        search: str | None = None,
        file_type: DocumentFileType | None = None,
        collection_id: UUID | None = None,
    ) -> List[DocumentRecord]:
        with self._lock:
            items = [r for r in self._records.values() if r.user_id == user_id]

        if file_type is not None:
            items = [r for r in items if r.file_type == file_type]
        if collection_id is not None:
            items = [r for r in items if r.collection_id == collection_id]
        if search:
            q = search.strip().lower()
            items = [
                r
                for r in items
                if q in r.filename.lower() or q in r.preview_text.lower()
            ]

        return sorted(items, key=lambda r: r.created_at, reverse=True)

    def get_for_user(self, user_id: UUID, document_id: UUID) -> DocumentRecord:
        with self._lock:
            record = self._records.get(document_id)

        if record is None or record.user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Document not found.",
            )
        return record

    def delete_for_user(self, user_id: UUID, document_id: UUID) -> None:
        with self._lock:
            record = self._records.get(document_id)
            if record is None or record.user_id != user_id:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Document not found.",
                )
            del self._records[document_id]

        shutil.rmtree(record.storage_path.parent, ignore_errors=True)


document_store = DocumentStore()
