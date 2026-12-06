# ARCHITECTURE.md — Cogniva AI System Architecture

## 1. High-Level Architecture

Cogniva AI uses a **modular monorepo architecture** where Web and Mobile clients connect to one unified FastAPI backend. The backend coordinates relational storage (PostgreSQL), vector storage (Qdrant), file storage, and the local AI/RAG engine (`ai_engine`).

```mermaid
flowchart TB
    subgraph Clients["Client Applications"]
        Web["Web App (React + Vite + Tailwind)"]
        Mobile["Mobile App (React Native + Expo)"]
    end

    subgraph Shared["packages/shared"]
        Types["Shared Types, Schemas, Design Tokens"]
    end

    subgraph Backend["FastAPI Backend (backend/)"]
        API["REST API Layer (/api/v1/*)"]
        Auth["Auth & Ownership Guard (JWT + RBAC)"]
        Services["Business Services & Audit Logging"]
        Agents["Controlled AI Agents (Phase 7)"]
    end

    subgraph AIEngine["Core AI Engine (ai_engine/)"]
        Ingest["Ingestion & Parsing (PyMuPDF, python-docx)"]
        Chunk["Chunking & Metadata"]
        Embed["Embeddings (Sentence Transformers)"]
        Retrieve["Hybrid Retrieval + Reranking"]
        Gen["Grounded Generation (Ollama Local LLM)"]
    end

    subgraph Data["Persistence & Storage"]
        PG[("PostgreSQL (12 Tables)")]
        Qdrant[("Qdrant Vector DB")]
        Files[("Local / Object File Storage")]
    end

    Web --> API
    Mobile --> API
    Shared -.-> Web
    Shared -.-> Mobile

    API --> Auth --> Services
    Services --> PG
    Services --> Files
    Services --> Ingest
    Services --> Retrieve
    Services --> Agents

    Ingest --> Chunk --> Embed --> Qdrant
    Chunk --> PG
    Retrieve --> Qdrant
    Retrieve --> Gen
```

---

## 2. Monorepo Folder Structure (`cogniva-ai/`)

```text
Cogniva AI/
├── apps/
│   ├── web/                  # Desktop & mobile-responsive web application (React + TS + Vite)
│   │   ├── src/
│   │   │   ├── components/   # Reusable UI components (cards, modals, charts, citation cards)
│   │   │   ├── pages/        # Route pages (Landing, Auth, Dashboard, Library, Chat, Research, Collections, Analytics, Settings)
│   │   │   ├── layouts/      # AppShell (Sidebar + TopHeader + Main viewport)
│   │   │   ├── hooks/        # Custom React hooks (queries, debouncing, theme/layout state)
│   │   │   ├── services/     # API client layer (will connect to FastAPI in Phase 8)
│   │   │   ├── types/        # Web-specific TypeScript interfaces
│   │   │   ├── data/         # Initial structured preview data for Phase 1 UI verification
│   │   │   └── App.tsx
│   │   └── package.json
│   └── mobile/               # Dedicated iOS & Android app (Expo + React Native + Expo Router)
│       ├── app/
│       ├── components/
│       ├── hooks/
│       ├── services/
│       ├── assets/
│       └── package.json
├── packages/
│   └── shared/               # Shared constants, API contracts, design tokens, and TS types
│       ├── types/
│       ├── api/
│       ├── schemas/
│       └── constants/
├── backend/                  # FastAPI REST backend
│   ├── app/
│   │   ├── api/              # Versioned route handlers (/api/v1/*)
│   │   ├── core/             # Config, security, JWT, rate limiting, logging
│   │   ├── database/         # SQLAlchemy engine, session, Alembic setup
│   │   ├── models/           # 12 SQLAlchemy ORM models
│   │   ├── schemas/          # Pydantic request/response contracts
│   │   ├── services/         # Auth, document, chat, research, collection, analytics logic
│   │   ├── agents/           # Multi-step research & comparison workflows
│   │   └── main.py
│   ├── tests/                # Pytest + FastAPI TestClient test suite
│   └── requirements.txt
├── ai_engine/                # Standalone, inspectable Python RAG modules
│   ├── ingestion/            # PDF/DOCX/TXT extraction & cleaning
│   ├── chunking/             # Token/sentence-aware chunking with page preservation
│   ├── embeddings/           # Local Hugging Face / Sentence Transformers wrapper
│   ├── retrieval/            # Qdrant semantic + BM25 hybrid retrieval
│   ├── reranking/            # Cross-encoder reranker
│   ├── generation/           # Grounded prompt builder, injection guard, Ollama client
│   ├── evaluation/           # Precision, recall, faithfulness, latency benchmarks
│   └── experiments/          # Experiment logs and dataset runs
├── infrastructure/
│   ├── docker/
│   ├── qdrant/
│   └── postgres/
├── docs/                     # Persistent engineering docs (ROADMAP, ARCHITECTURE, DECISIONS, DEVELOPMENT_LOG)
├── datasets/                 # Fixed evaluation datasets for RAG benchmarking
├── storage/                  # Local uploaded document storage (gitignored contents)
├── PROJECT_CONTEXT.md        # Master project identity, stack, and hardware profile
├── docker-compose.yml        # Selective local services (PostgreSQL, Qdrant)
├── .env.example              # Safe environment variable template
├── .gitignore
└── README.md
```

---

## 3. Frontend Architecture (`apps/web`)

- **Routing:** `react-router-dom` separating public routes (`/`, `/login`, `/register`) from authenticated workspace routes (`/dashboard`, `/documents`, `/chat`, `/research`, `/collections`, `/analytics`, `/agents`, `/settings`).
- **Layout Pattern:** Fixed left navigation sidebar (`#080812`) with workspace switcher, main navigation, storage/usage summary, and user profile card; top header bar with global search/actions; flexible dark navy canvas (`#090914`).
- **State & Data Separation:** UI components consume typed service/hook interfaces so Phase 1 preview data can be swapped cleanly for live FastAPI + TanStack Query calls in Phase 8 without rewriting components.

---

## 4. Backend & Database Architecture (Phases 3–4)

- **API Prefix:** `/api/v1/*` with strict Pydantic schemas and OpenAPI documentation.
- **Database Source of Truth (PostgreSQL — 12 Core Tables):**
  1. `users`
  2. `documents`
  3. `collections`
  4. `collection_documents`
  5. `document_chunks`
  6. `conversations`
  7. `messages`
  8. `citations`
  9. `research_reports`
  10. `feedback`
  11. `model_versions`
  12. `audit_logs`
- **Multi-Tenant Isolation:** Every query filters by `user_id` derived from the verified JWT token; both PostgreSQL rows and Qdrant vector payloads carry `user_id` to prevent cross-user leakage.

---

## 5. Core RAG & AI Engine Architecture (Phases 5–7)

### Ingestion Flow
1. Validate extension (`pdf`, `docx`, `txt`), MIME type, and file size.
2. Save safely under `storage/<user_id>/<document_id>/`.
3. Extract text page-by-page (`PyMuPDF` for PDF, `python-docx` for DOCX, UTF-8 reader for TXT).
4. Normalize whitespace while preserving `page_number` and `section` metadata.
5. Split into overlapping semantic chunks (`~400–600` tokens with overlap).
6. Compute embeddings locally and upsert into Qdrant with `{user_id, document_id, collection_ids, page_number, chunk_index}`.
7. Save chunk metadata in PostgreSQL and mark document status `ready`.

### Retrieval & Grounded Generation Flow
1. Embed user question.
2. Retrieve top-K candidate chunks from Qdrant filtered strictly by `user_id` (and optional `collection_id` / `document_ids`).
3. Combine with keyword scoring (hybrid search) and cross-encoder reranking (Phase 7).
4. Wrap retrieved chunks in explicit untrusted-data delimiters to block prompt injection.
5. Send grounded prompt to local Ollama LLM (sized for 4 GB VRAM, with CPU fallback).
6. Return structured answer + verbatim citations (`document_name`, `page_number`, `excerpt`, `confidence`).
