import re
import shutil
from pathlib import Path
from typing import List
from uuid import UUID, uuid4

from fastapi import HTTPException, UploadFile, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.document import Collection, CollectionDocument, Document, DocumentChunk
from app.models.governance import AuditLog
from app.schemas.documents import DocumentFileType
from app.services.document_extractor import extract_document_text

ALLOWED_EXTENSIONS: dict[str, DocumentFileType] = {
    ".pdf": "PDF",
    ".docx": "DOCX",
    ".txt": "TXT",
}

SAFE_FILENAME_RE = re.compile(r"[^A-Za-z0-9._-]+")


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


async def save_and_extract_document(
    db: Session,
    user_id: UUID,
    upload: UploadFile,
    collection_id: UUID | None = None,
) -> Document:
    """Validate, save to storage/, extract pages, and persist Document + DocumentChunks."""
    settings = get_settings()
    safe_name = _sanitize_filename(upload.filename)
    file_type = _detect_file_type(safe_name)

    if collection_id is not None:
        collection = db.scalar(
            select(Collection).where(
                Collection.id == collection_id,
                Collection.user_id == user_id,
            )
        )
        if collection is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Target collection not found.",
            )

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

    doc = Document(
        id=doc_id,
        user_id=user_id,
        filename=safe_name,
        file_type=file_type,
        size_bytes=len(content),
        page_count=extracted.page_count,
        status="extracted",
        storage_path=str(file_path),
        preview_text=extracted.preview_text,
    )
    db.add(doc)

    for idx, page in enumerate(extracted.pages):
        db.add(
            DocumentChunk(
                document_id=doc.id,
                user_id=user_id,
                chunk_index=idx,
                page_number=page.page_number,
                content=page.text,
                token_count=len(page.text.split()),
            )
        )

    if collection_id is not None:
        db.add(
            CollectionDocument(
                collection_id=collection_id,
                document_id=doc.id,
            )
        )

    db.add(
        AuditLog(
            user_id=user_id,
            action="document.uploaded",
            resource_type="document",
            resource_id=str(doc.id),
            details={"filename": safe_name, "file_type": file_type},
        )
    )

    try:
        db.commit()
    except Exception:
        db.rollback()
        shutil.rmtree(doc_dir, ignore_errors=True)
        raise

    db.refresh(doc)
    return doc


def list_documents_for_user(
    db: Session,
    user_id: UUID,
    search: str | None = None,
    file_type: DocumentFileType | None = None,
    collection_id: UUID | None = None,
) -> List[Document]:
    stmt = select(Document).where(Document.user_id == user_id)

    if file_type is not None:
        stmt = stmt.where(Document.file_type == file_type)

    if collection_id is not None:
        stmt = stmt.join(
            CollectionDocument, CollectionDocument.document_id == Document.id
        ).where(CollectionDocument.collection_id == collection_id)

    if search:
        pattern = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                Document.filename.ilike(pattern),
                Document.preview_text.ilike(pattern),
            )
        )

    stmt = stmt.order_by(Document.created_at.desc())
    return list(db.scalars(stmt).all())


def get_document_for_user(db: Session, user_id: UUID, document_id: UUID) -> Document:
    doc = db.scalar(
        select(Document).where(
            Document.id == document_id,
            Document.user_id == user_id,
        )
    )
    if doc is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found.",
        )
    return doc


def delete_document_for_user(db: Session, user_id: UUID, document_id: UUID) -> None:
    doc = get_document_for_user(db, user_id, document_id)
    storage_dir = Path(doc.storage_path).parent

    db.add(
        AuditLog(
            user_id=user_id,
            action="document.deleted",
            resource_type="document",
            resource_id=str(doc.id),
            details={"filename": doc.filename},
        )
    )
    db.delete(doc)
    db.commit()
    shutil.rmtree(storage_dir, ignore_errors=True)
