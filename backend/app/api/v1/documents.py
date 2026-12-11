from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile, status

from app.api.deps import get_current_user
from app.core.rate_limit import RateLimiter
from app.schemas.documents import (
    DocumentDetailResponse,
    DocumentFileType,
    DocumentListResponse,
    DocumentResponse,
    ExtractedPageSchema,
)
from app.services.auth_store import UserRecord
from app.services.document_store import DocumentRecord, document_store

router = APIRouter(prefix="/documents", tags=["documents"])

upload_rate_limit = RateLimiter(max_requests=30, window_seconds=60, scope="upload")


def _to_document_response(record: DocumentRecord) -> DocumentResponse:
    return DocumentResponse(
        id=record.id,
        filename=record.filename,
        file_type=record.file_type,
        size_bytes=record.size_bytes,
        page_count=record.page_count,
        status=record.status,
        collection_id=record.collection_id,
        created_at=record.created_at,
    )


def _to_document_detail(record: DocumentRecord) -> DocumentDetailResponse:
    return DocumentDetailResponse(
        id=record.id,
        filename=record.filename,
        file_type=record.file_type,
        size_bytes=record.size_bytes,
        page_count=record.page_count,
        status=record.status,
        collection_id=record.collection_id,
        created_at=record.created_at,
        preview_text=record.preview_text,
        extracted_pages=[
            ExtractedPageSchema(page_number=p.page_number, text=p.text)
            for p in record.extracted_pages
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
    current_user: UserRecord = Depends(get_current_user),
) -> DocumentResponse:
    record = await document_store.save_and_extract(
        user_id=current_user.id,
        upload=file,
        collection_id=collection_id,
    )
    return _to_document_response(record)


@router.get(
    "",
    response_model=DocumentListResponse,
    summary="List documents owned by the authenticated user",
)
def list_documents(
    search: str | None = Query(default=None, max_length=200),
    file_type: DocumentFileType | None = Query(default=None),
    collection_id: UUID | None = Query(default=None),
    current_user: UserRecord = Depends(get_current_user),
) -> DocumentListResponse:
    items = document_store.list_for_user(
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
    current_user: UserRecord = Depends(get_current_user),
) -> DocumentDetailResponse:
    record = document_store.get_for_user(
        user_id=current_user.id,
        document_id=document_id,
    )
    return _to_document_detail(record)


@router.delete(
    "/{document_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a document and its stored file",
)
def delete_document(
    document_id: UUID,
    current_user: UserRecord = Depends(get_current_user),
) -> None:
    document_store.delete_for_user(
        user_id=current_user.id,
        document_id=document_id,
    )
