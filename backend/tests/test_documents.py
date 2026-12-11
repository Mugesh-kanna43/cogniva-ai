import io
from pathlib import Path
from uuid import UUID

import pymupdf
import pytest
from docx import Document as DocxDocument
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.database.session import get_session_factory
from app.main import app
from app.models.document import Document

client = TestClient(app)


def _register_and_login(email: str, name: str = "Test User") -> dict[str, str]:
    client.post(
        "/api/v1/auth/register",
        json={
            "full_name": name,
            "email": email,
            "password": "StrongPassword123",
        },
    )
    res = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "StrongPassword123"},
    )
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def _build_sample_pdf_bytes() -> bytes:
    pdf = pymupdf.open()
    page1 = pdf.new_page()
    page1.insert_text((72, 72), "Cogniva Logistics Policy Page One")
    page2 = pdf.new_page()
    page2.insert_text((72, 72), "Warehouse Safety Guidelines Page Two")
    data = pdf.tobytes()
    pdf.close()
    return data


def _build_sample_docx_bytes() -> bytes:
    doc = DocxDocument()
    doc.add_paragraph("Freight SLA Target: Dispatch within 4 hours.")
    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


def test_upload_and_extract_txt_pdf_and_docx() -> None:
    headers = _register_and_login("uploader@cogniva.ai")

    txt_res = client.post(
        "/api/v1/documents/upload",
        headers=headers,
        files={"file": ("notes.txt", b"Line one\n\nLine two", "text/plain")},
    )
    assert txt_res.status_code == 201
    txt_doc = txt_res.json()
    assert txt_doc["file_type"] == "TXT"
    assert txt_doc["page_count"] == 1

    pdf_bytes = _build_sample_pdf_bytes()
    pdf_res = client.post(
        "/api/v1/documents/upload",
        headers=headers,
        files={"file": ("../../policy.pdf", pdf_bytes, "application/pdf")},
    )
    assert pdf_res.status_code == 201
    pdf_doc = pdf_res.json()
    assert pdf_doc["filename"] == "policy.pdf"
    assert pdf_doc["file_type"] == "PDF"
    assert pdf_doc["page_count"] == 2

    pdf_detail = client.get(f"/api/v1/documents/{pdf_doc['id']}", headers=headers)
    assert pdf_detail.status_code == 200
    pages = pdf_detail.json()["extracted_pages"]
    assert len(pages) == 2
    assert "Cogniva Logistics Policy Page One" in pages[0]["text"]
    assert "Warehouse Safety Guidelines Page Two" in pages[1]["text"]

    docx_bytes = _build_sample_docx_bytes()
    docx_res = client.post(
        "/api/v1/documents/upload",
        headers=headers,
        files={
            "file": (
                "sla.docx",
                docx_bytes,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert docx_res.status_code == 201
    docx_detail = client.get(
        f"/api/v1/documents/{docx_res.json()['id']}", headers=headers
    )
    assert "Dispatch within 4 hours" in docx_detail.json()["preview_text"]

    list_pdf = client.get("/api/v1/documents?file_type=PDF", headers=headers)
    assert list_pdf.status_code == 200
    assert list_pdf.json()["total"] == 1

    search_res = client.get("/api/v1/documents?search=Dispatch", headers=headers)
    assert search_res.status_code == 200
    assert search_res.json()["total"] == 1


def test_upload_validation_and_size_limits(monkeypatch: pytest.MonkeyPatch) -> None:
    headers = _register_and_login("validator@cogniva.ai")

    bad_ext = client.post(
        "/api/v1/documents/upload",
        headers=headers,
        files={"file": ("malware.exe", b"MZ", "application/octet-stream")},
    )
    assert bad_ext.status_code == 400

    empty_res = client.post(
        "/api/v1/documents/upload",
        headers=headers,
        files={"file": ("empty.txt", b"", "text/plain")},
    )
    assert empty_res.status_code == 400

    settings = get_settings()
    monkeypatch.setattr(settings, "MAX_UPLOAD_MB", 1)
    too_big = b"a" * (1024 * 1024 + 10)
    big_res = client.post(
        "/api/v1/documents/upload",
        headers=headers,
        files={"file": ("huge.txt", too_big, "text/plain")},
    )
    assert big_res.status_code == 413

    unauth = client.post(
        "/api/v1/documents/upload",
        files={"file": ("notes.txt", b"hello", "text/plain")},
    )
    assert unauth.status_code == 401


def test_user_isolation_and_delete_removes_file() -> None:
    user_a = _register_and_login("usera@cogniva.ai", "User A")
    user_b = _register_and_login("userb@cogniva.ai", "User B")

    upload_res = client.post(
        "/api/v1/documents/upload",
        headers=user_a,
        files={"file": ("secret.txt", b"Private contract terms", "text/plain")},
    )
    assert upload_res.status_code == 201
    doc_id = upload_res.json()["id"]

    list_b = client.get("/api/v1/documents", headers=user_b)
    assert list_b.json()["total"] == 0
    assert client.get(f"/api/v1/documents/{doc_id}", headers=user_b).status_code == 404
    assert client.delete(f"/api/v1/documents/{doc_id}", headers=user_b).status_code == 404

    SessionLocal = get_session_factory()
    with SessionLocal() as db:
        db_doc = db.get(Document, UUID(doc_id))
        assert db_doc is not None
        stored_path = Path(db_doc.storage_path)
    assert stored_path.exists()

    del_res = client.delete(f"/api/v1/documents/{doc_id}", headers=user_a)
    assert del_res.status_code == 204
    assert not stored_path.exists()
    assert client.get(f"/api/v1/documents/{doc_id}", headers=user_a).status_code == 404
