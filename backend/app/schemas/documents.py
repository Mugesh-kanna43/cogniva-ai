from datetime import datetime
from typing import List, Literal
from uuid import UUID

from pydantic import BaseModel

DocumentFileType = Literal["PDF", "DOCX", "TXT"]


class ExtractedPageSchema(BaseModel):
    page_number: int
    text: str


class DocumentResponse(BaseModel):
    id: UUID
    filename: str
    file_type: DocumentFileType
    size_bytes: int
    page_count: int
    status: str
    collection_id: UUID | None = None
    created_at: datetime


class DocumentDetailResponse(DocumentResponse):
    preview_text: str
    extracted_pages: List[ExtractedPageSchema]


class DocumentListResponse(BaseModel):
    items: List[DocumentResponse]
    total: int
