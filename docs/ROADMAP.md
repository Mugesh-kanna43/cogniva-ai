# ROADMAP.md — Cogniva AI Development Roadmap

**Current Milestone:** Phase 4 — Database & Persistence Complete *(Ready for Phase 5 — Document Intelligence & Vector Store)*

---

## Phase 0 — Project Initialization *(Completed)*
- [x] Inspect workspace (`c:\Users\ASUS\OneDrive\Desktop\Cogniva AI` — clean/empty)
- [x] Verify Node.js (`v20.17.0`), npm (`10.8.2`), Git (`2.55.0`)
- [x] Verify Python (`3.14.0` / `3.13` detected; note Python 3.12 check for ML wheels later)
- [x] Verify GPU & VRAM (`NVIDIA GeForce RTX 3050 Laptop GPU`, `4096 MiB` VRAM, CUDA `13.1`)
- [x] Check Docker & Ollama availability (not yet on PATH; flagged for Phases 4–6)
- [x] Create `PROJECT_CONTEXT.md`
- [x] Create `docs/ROADMAP.md`
- [x] Create `docs/ARCHITECTURE.md`
- [x] Create `docs/DECISIONS.md`
- [x] Create `docs/DEVELOPMENT_LOG.md`
- [x] Review and approve proposed architecture and monorepo folder structure

---

## Phase 1 — Web Frontend Foundation *(Completed)*
- [x] Initialize monorepo root files (`.gitignore`, `.env.example`, `README.md`, `package.json`) and `apps/web/` with Vite + React + TypeScript
- [x] Configure Tailwind CSS and Cogniva AI dark navy/violet design tokens (`packages/shared/constants/theme.ts` + `apps/web/tailwind.config.js`)
- [x] Build shared UI primitives (`Card`, `Badge`, `StatCard`, `CognivaLogo`)
- [x] Build App Shell (`Sidebar`, `TopHeader`, workspace switcher, responsive mobile drawer)
- [x] Build Module 1: Landing Page & Module 2: Auth Pages (Login / Register UI)
- [x] Build Module 3: Executive Dashboard (KPIs, Recharts activity chart, recent docs/chats, system health, quick actions)
- [x] Build Module 4: Document Library (drag-and-drop upload UI, search, file filters, preview drawer, metadata, status badges)
- [x] Build Module 5: AI Assistant (chat interface, citations right-panel, confidence & latency pills, suggested & follow-up questions)
- [x] Build Module 6: Research Workspace (multi-doc selection, comparison view, report generator UI, export modal)
- [x] Build Module 7: Collections, Module 8: Analytics, Module 10: Settings
- [x] Verify desktop & mobile-web responsiveness and run Vitest + production build (`npm run build`)

---

## Phase 2 — Mobile Frontend (Expo / React Native) *(Completed)*
- [x] Initialize `apps/mobile/` with Expo + TypeScript + Expo Router
- [x] Share design tokens and TypeScript types via `packages/shared/`
- [x] Implement 5-tab navigation (`Home`, `Documents`, `AI Chat`, `Research`, `Profile`)
- [x] Implement mobile dashboard, document picker/preview, AI chat with citation cards, and research views
- [x] Verify Android/iOS compatibility and keyboard handling (`npx expo export --platform android`, `tsc --noEmit`, Vitest)

---

## Phase 3 — Backend API Foundation (FastAPI) *(Completed)*
- [x] Verify Python environment & wheel compatibility (`backend/.venv` on Python 3.14.0 — all FastAPI, PyMuPDF, python-docx, PyJWT, bcrypt, Pytest wheels installed cleanly)
- [x] Initialize `backend/` with FastAPI, Pydantic v2, Uvicorn, and `/api/v1/health`
- [x] Document OpenAPI contracts before frontend integration (`docs/API_CONTRACTS.md`)
- [x] Implement JWT authentication (`/api/v1/auth/register`, `/login`, `/me`)
- [x] Implement document upload validation, safe local storage, and text extraction (`PyMuPDF`, `python-docx`, `txt`)
- [x] Implement rate limiting, CORS, error handling, and Pytest endpoint tests (`11 passed`)

---

## Phase 4 — PostgreSQL Database & Persistence *(Completed)*
- [x] Configure SQLAlchemy 2.0 + `psycopg[binary]` + Alembic (`docker-compose.yml` added for PostgreSQL 16; local SQLite fallback active until Docker/PostgreSQL is started)
- [x] Create all 12 core tables (`users`, `documents`, `collections`, `collection_documents`, `document_chunks`, `conversations`, `messages`, `citations`, `research_reports`, `feedback`, `model_versions`, `audit_logs`)
- [x] Add UUID primary keys, foreign keys, indexes, and strict per-user ownership checks
- [x] Run initial Alembic migration (`c4664d190559_initial_12_tables.py`) and persistence Pytest tests (`13 passed`)

---

## Phase 5 — Document Intelligence & Vector Store
- [ ] Build `ai_engine/` ingestion, cleaning, and page-preserving chunking pipeline
- [ ] Implement metadata extraction and lightweight local embeddings (`Sentence Transformers`)
- [ ] Configure Qdrant vector database and payload filtering (`user_id`, `collection_id`, `document_id`)
- [ ] Verify end-to-end indexing and semantic search accuracy

---

## Phase 6 — Core RAG Engine (Ollama)
- [ ] Install and configure Ollama with a 4 GB-VRAM-friendly quantized model + CPU fallback
- [ ] Build retrieval + grounded prompt builder + citation mapper
- [ ] Enforce strict grounding ("say when not found in documents") and prompt-injection defenses
- [ ] Integrate streaming/non-streaming responses into `/api/v1/chat/message`
- [ ] Test grounded answers and unsupported-question refusal

---

## Phase 7 — Advanced AI & Evaluation
- [ ] Implement Hybrid Search (semantic + BM25/keyword)
- [ ] Implement Cross-Encoder Reranking
- [ ] Implement Document Comparison workflow & Multi-step Research Agent
- [ ] Build Feedback pipeline & RAG Evaluation suite (`datasets/` + `ai_engine/evaluation/`)
- [ ] Harden prompt-injection detection and audit logging

---

## Phase 8 — Full End-to-End Integration
- [ ] Replace frontend mock/preview state with live FastAPI calls across `apps/web` and `apps/mobile`
- [ ] Connect TanStack Query, Auth tokens (Web + Expo Secure Store), real uploads, real RAG chat, and real analytics
- [ ] Run full end-to-end Playwright / integration workflows

---

## Phase 9 — Testing, Hardening & Deployment
- [ ] Complete unit, integration, security, and performance test suites
- [ ] Finalize `docker-compose.yml` and production `.env.example`
- [ ] Complete README, OpenAPI docs, and portfolio/interview demo scripts
