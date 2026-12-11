from fastapi.testclient import TestClient
from sqlalchemy import inspect, select

from app.database.session import get_engine, get_session_factory
from app.main import app
from app.models.document import Collection, CollectionDocument, DocumentChunk
from app.models.governance import AuditLog
from app.models.user import User

client = TestClient(app)

EXPECTED_TABLES = {
    "users",
    "documents",
    "collections",
    "collection_documents",
    "document_chunks",
    "conversations",
    "messages",
    "citations",
    "research_reports",
    "feedback",
    "model_versions",
    "audit_logs",
}


def test_all_twelve_core_tables_exist() -> None:
    inspector = inspect(get_engine())
    tables = set(inspector.get_table_names())
    assert EXPECTED_TABLES.issubset(tables)


def test_persistence_chunks_and_audit_logs_across_sessions() -> None:
    client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Persist User",
            "email": "persist@cogniva.ai",
            "password": "StrongPassword123",
        },
    )
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "persist@cogniva.ai", "password": "StrongPassword123"},
    )
    headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}

    upload_res = client.post(
        "/api/v1/documents/upload",
        headers=headers,
        files={"file": ("logistics.txt", b"Fleet dispatch SLA rules", "text/plain")},
    )
    assert upload_res.status_code == 201
    doc_id = upload_res.json()["id"]

    SessionLocal = get_session_factory()
    with SessionLocal() as db:
        user = db.scalar(select(User).where(User.email == "persist@cogniva.ai"))
        assert user is not None

        chunks = list(db.scalars(select(DocumentChunk)).all())
        assert len(chunks) == 1
        assert chunks[0].content == "Fleet dispatch SLA rules"
        assert str(chunks[0].document_id) == doc_id

        actions = list(db.scalars(select(AuditLog.action)).all())
        assert "user.registered" in actions
        assert "user.login" in actions
        assert "document.uploaded" in actions

        col = Collection(user_id=user.id, name="Logistics Ops")
        db.add(col)
        db.commit()
        db.refresh(col)

        link = CollectionDocument(collection_id=col.id, document_id=chunks[0].document_id)
        db.add(link)
        db.commit()
