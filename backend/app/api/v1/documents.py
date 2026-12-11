from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.rate_limit import RateLimiter
from app.database.session import get_db
from app.models.document import Document
from app.models.user import User
from app.schemas.documents import (
    DocumentDetailResponse,
    DocumentFileType,
    DocumentListResponse,
    DocumentResponse,
    ExtractedPageSchema,
)
from app.services.document_store import (
    delete_document_for_user,
    get_document_for_user,
    list_documents_for_user,
    save_and_extract_document,
)

router = APIRouter(prefix="/documents", tags=["documents"])

upload_rate_limit = RateLimiter(max_requests=30, window_seconds=60, scope="upload")


def _to_document_response(doc: Document) -> DocumentResponse:
    collection_id = doc.collection_links[0].collection_id if doc.collection_links else None
    return DocumentResponse(
        id=doc.id,
        filename=doc.filename,
        file_type=doc.file_type,  # type: ignore[arg-type]
        size_bytes=doc.size_bytes,
        page_count=doc.page_count,
        status=doc.status,
        collection_id=collection_id,
        created_at=doc.created_at,
    )


def _to_document_detail(doc: Document) -> DocumentDetailResponse:
    collection_id = doc.collection_links[0].collection_id if doc.collection_links else None
    sorted_chunks = sorted(doc.chunks, key=lambda c: c.chunk_index)
    return DocumentDetailResponse(
        id=doc.id,
        filename=doc.filename,
        file_type=doc.file_type,  # type: ignore[arg-type]
        size_bytes=doc.size_bytes,
        page_count=doc.page_count,
        status=doc.status,
        collection_id=collection_id,
        created_at=doc.created_at,
        preview_text=doc.preview_text,
        extracted_pages=[
            ExtractedPageSchema(page_number=chunk.page_number, text=chunk.content)
            for chunk in sorted_chunks
        ],
    )


@router.post(
    "/upload",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(upload_rate_limit)],
    summary="Upload and extract a PDF, DOCX, or TXT document",
)
async def upload_document(
    file: UploadFile = File(...),
    collection_id: UUID | None = Form(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DocumentResponse:
    doc = await save_and_extract_document(
        db=db,
        user_id=current_user.id,
        upload=file,
        collection_id=collection_id,
    )
    return _to_document_response(doc)


@router.get(
    "",
    response_model=DocumentListResponse,
    summary="List documents owned by the authenticated user",
)
def list_documents(
    search: str | None = Query(default=None, max_length=200),
    file_type: DocumentFileType | None = Query(default=None),
    collection_id: UUID | None = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DocumentListResponse:
    items = list_documents_for_user(
        db=db,
        user_id=current_user.id,
        search=search,
        file_type=file_type,
        collection_id=collection_id,
    )
    return DocumentListResponse(
        items=[_to_document_response(item) for item in items],
        total=len(items),
    )


@router.get(
    "/{document_id}",
    response_model=DocumentDetailResponse,
    summary="Get document metadata and extracted text pages",
)
def get_document(
    document_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DocumentDetailResponse:
    doc = get_document_for_user(
        db=db,
        user_id=current_user.id,
        document_id=document_id,
    )
    return _to_document_detail(doc)


@router.delete(
    "/{document_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a document and its stored file",
)
def delete_document(
    document_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    delete_document_for_user(
        db=db,
        user_id=current_user.id,
        document_id=document_id,
    )
