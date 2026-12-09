# API_CONTRACTS.md — Cogniva AI REST API Contracts (`/api/v1`)

All Web (`apps/web`) and Mobile (`apps/mobile`) clients communicate exclusively through the versioned FastAPI REST API under `/api/v1`. Interactive OpenAPI docs are served at `/docs` and `/redoc`.

---

## 1. Authentication & Security Headers

Protected endpoints require a Bearer JWT token:
```http
Authorization: Bearer <access_token>
```

Standard error format:
```json
{
  "detail": "Descriptive error message"
}
```

---

## 2. System Health

### `GET /api/v1/health`
Public liveness & readiness check.

- **Response (`200 OK`):**
```json
{
  "status": "ok",
  "service": "Cogniva AI API",
  "version": "0.1.0",
  "environment": "development",
  "timestamp": "2026-12-09T16:30:00Z",
  "components": {
    "api": "ready",
    "database": "planned_phase_4",
    "vector_store": "planned_phase_5",
    "llm_engine": "planned_phase_6"
  }
}
```

---

## 3. Authentication (Phase 3 — Step 2)

### `POST /api/v1/auth/register`
- **Request:** `{ "full_name": "string", "email": "user@example.com", "password": "string (min 8)" }`
- **Response (`201 Created`):** `{ "id": "uuid", "full_name": "string", "email": "user@example.com", "created_at": "iso8601" }`

### `POST /api/v1/auth/login`
- **Request:** `{ "email": "user@example.com", "password": "string" }`
- **Response (`200 OK`):** `{ "access_token": "jwt", "token_type": "bearer", "expires_in": 3600 }`

### `GET /api/v1/auth/me` *(Protected)*
- **Response (`200 OK`):** `{ "id": "uuid", "full_name": "string", "email": "user@example.com" }`

---

## 4. Documents (Phase 3 — Step 3 + Phases 4–5)

### `POST /api/v1/documents/upload` *(Protected, `multipart/form-data`)*
- **Form Fields:** `file` (`.pdf`, `.docx`, `.txt`, max 25 MB), optional `collection_id`
- **Response (`201 Created`):**
```json
{
  "id": "uuid",
  "filename": "Enterprise_Security_Policy_v3.pdf",
  "file_type": "PDF",
  "size_bytes": 2411200,
  "page_count": 34,
  "status": "extracted",
  "collection_id": null,
  "created_at": "iso8601"
}
```

### `GET /api/v1/documents` *(Protected)*
- **Query Params:** `search`, `file_type`, `collection_id`
- **Response (`200 OK`):** `{ "items": [ ... ], "total": 4 }`

### `GET /api/v1/documents/{document_id}` *(Protected)*
- **Response (`200 OK`):** Document metadata + extracted preview snippet.

### `DELETE /api/v1/documents/{document_id}` *(Protected)*
- **Response (`204 No Content`)**

---

## 5. Collections (Phases 4 & 8)

- `POST /api/v1/collections` — `{ "name": "string", "description": "string?" }`
- `GET /api/v1/collections` — List user-owned collections with document counts.

---

## 6. Grounded AI Chat (Phases 6–8)

### `POST /api/v1/chat/message` *(Protected)*
- **Request:** `{ "question": "string", "conversation_id": "uuid?", "collection_id": "uuid?" }`
- **Response (`200 OK`):**
```json
{
  "conversation_id": "uuid",
  "message_id": "uuid",
  "answer": "string",
  "confidence": 0.92,
  "response_time_ms": 1340,
  "citations": [
    {
      "document_id": "uuid",
      "document_name": "Enterprise_Security_Policy_v3.pdf",
      "page_number": 12,
      "excerpt": "string",
      "score": 0.96
    }
  ]
}
```

### `GET /api/v1/chat/conversations` *(Protected)*
### `GET /api/v1/chat/conversations/{conversation_id}` *(Protected)*

---

## 7. Research & Analytics (Phases 7–8)

- `POST /api/v1/research/create` — `{ "topic": "string", "mode": "synthesis | comparison", "document_ids": ["uuid"] }`
- `GET /api/v1/research/{research_id}` — Fetch generated research report + citations.
- `GET /api/v1/analytics/dashboard` — Aggregate document, query, and latency metrics for the authenticated user.
