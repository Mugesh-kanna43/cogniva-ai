# PROJECT_CONTEXT.md — Cogniva AI

## 1. Project Identity

- **Project Name:** Cogniva AI *(updated from initial draft name CortexAI)*
- **Full Name:** Enterprise AI Knowledge & Research Intelligence Platform
- **Tagline:** *Transform Documents Into Intelligence.*
- **Project Type:** Full-stack, multi-platform SaaS application (Desktop Web, Mobile Web, Android, and iOS) backed by a unified FastAPI backend, PostgreSQL database, Qdrant vector database, and local Retrieval-Augmented Generation (RAG) engine.

---

## 2. Project Vision & Problem Statement

Organizations store critical knowledge across scattered PDFs, Word documents, technical manuals, research papers, company policies, and reports. Traditional keyword search fails when users need synthesized, contextual answers.

**Cogniva AI** solves this by enabling users to:
- Upload and organize large document collections (`PDF`, `DOCX`, `TXT`).
- Ask natural-language questions and receive grounded, citation-backed AI answers.
- Inspect exact source documents, page references, and confidence metrics.
- Compare multiple documents to spot similarities, differences, and conflicts.
- Run multi-step research workflows and export structured research reports.

**Core Rule:** Cogniva AI must retrieve answers from actual uploaded documents rather than hallucinating unsupported claims. When documents do not contain an answer, the AI must state that clearly.

---

## 3. Approved Technology Stack

| Layer | Technologies | Notes |
| --- | --- | --- |
| **Web Frontend** | React, TypeScript, Vite, Tailwind CSS, React Router, Lucide React, Recharts, TanStack Query | Responsive desktop & mobile web app |
| **Mobile App** | React Native, Expo, TypeScript, Expo Router, React Native Paper / custom UI, Expo Document Picker, Expo Secure Store | Dedicated Android & iOS apps sharing the backend |
| **Backend API** | Python (3.11/3.12 recommended; check compatibility), FastAPI, Pydantic, SQLAlchemy, Alembic, Uvicorn | REST APIs, auth, ingestion orchestration, AI endpoints |
| **Main Database** | PostgreSQL, SQLAlchemy ORM, Alembic | System of record for users, documents, collections, chats, citations, reports, audit logs |
| **Vector Database** | Qdrant | Stores chunk embeddings and metadata filters for semantic & hybrid search |
| **AI & ML** | Ollama, Sentence Transformers, Hugging Face open-source models, PyTorch, Scikit-learn | 100% free & local inference with CPU fallback; custom Python RAG pipeline first |
| **Document Parsing** | PyMuPDF (`fitz`), `python-docx`, standard Python text processing | OCR reserved as a future optional module |
| **Testing** | Pytest, FastAPI TestClient, Vitest, React Testing Library, Playwright | Automated unit, API, and UI verification |
| **DevOps & Docs** | Git, GitHub, Docker, Docker Compose, Markdown, OpenAPI | Selective Docker usage to preserve RAM |

> **Cost & Licensing Constraint:** Zero paid APIs, paid LLMs, or paid dependencies. Local-first development must work before any cloud deployment.

---

## 4. Visual Design System & UX Direction

Inspired by the three approved UI reference mockups (enterprise dark SaaS desktop knowledge search + mobile document management + mobile AI chat):

- **Color Tokens:**
  - Background: `#090914`
  - Sidebar: `#080812`
  - Primary Card: `#141421`
  - Secondary Card: `#1B1A2B`
  - Primary Accent: `#8955E9`
  - Secondary Accent: `#A78BFA`
  - Success: `#42C995`
  - Warning: `#F5A623`
  - Error: `#F06472`
  - Primary Text: `#F5F3FF`
  - Secondary Text: `#A4A1B5`
- **UX Principles:** High-contrast dark navy surfaces, violet/lavender interactive accents, crisp typography, clean card borders, grounded citation panels, and minimal visual clutter.

---

## 5. Development Hardware & Environment Constraints

Observed during Phase 0 environment audit (`2026-12-06`):

- **Machine:** ASUS TUF Gaming A15, Windows 11, 16 GB System RAM
- **GPU:** NVIDIA GeForce RTX 3050 Laptop GPU — **4096 MiB (4 GB) VRAM** (~1083 MiB used by OS/display at idle, leaving ~3.0 GB free VRAM; Driver `592.00`, CUDA `13.1`)
- **Installed Runtimes Verified:**
  - Node.js `v20.17.0` & npm `10.8.2` (ready for Web & Mobile phases)
  - Git `2.55.0.windows.2`
  - Python `3.14.0` (default) and `3.13`
- **Action Items Before Later Phases:**
  - **Python 3.11 / 3.12:** Verify PyTorch, PyMuPDF, and Sentence Transformers wheel availability on Windows; install Python 3.12 alongside 3.14 if ML packages lack 3.13/3.14 wheels (before Phase 3 / Phase 5).
  - **Docker Desktop & Ollama:** Not currently detected on `PATH`; install/enable selectively when entering Phase 4 (PostgreSQL), Phase 5 (Qdrant), and Phase 6 (Ollama).

### Hardware-Aware AI Sizing Rules
1. Because VRAM is **4 GB**, choose small quantized local LLMs (`2B–4B` parameter models in `Q4_K_M`, e.g., `qwen2.5:3b` or `llama3.2:3b`) that fit comfortably within ~2–2.5 GB VRAM.
2. Use lightweight embedding models (e.g., `BAAI/bge-small-en-v1.5` or `sentence-transformers/all-MiniLM-L6-v2`) that run fast even on CPU.
3. Always support **CPU fallback** when GPU memory is constrained.
4. Keep background containers selective to protect the 16 GB system RAM budget.

---

## 6. Core Functional Scope (10 Web Modules + Mobile App)

1. **Landing Page** — Cogniva AI branding, overview, workflow, tech stack, login/register navigation.
2. **Authentication** — Register, login, logout, user profile, session management, protected routes.
3. **Dashboard** — KPIs (documents, questions, collections, reports), activity charts, recent docs/chats, system health, quick actions.
4. **Document Management** — Drag-and-drop upload (`PDF`, `DOCX`, `TXT`), search, filter, preview, status, delete, metadata, collection assignment.
5. **AI Assistant** — Multi-turn chat, conversation history, streaming UI, source citations, page numbers, copy, feedback, suggested & follow-up questions.
6. **Research Workspace** — Topic input, multi-document selection & comparison, structured report generation, export, research history.
7. **Collections** — Create/manage collections, assign/remove docs, scoped search & collection-specific AI chat.
8. **Analytics** — Upload volume, query trends, retrieval performance, response latency, top collections, processing stats.
9. **AI Agents** — Research agent, document comparison agent, knowledge retrieval agent *(introduced only after core RAG is reliable)*.
10. **Settings** — Profile, theme preferences, account settings, app & AI model configuration.
11. **Mobile App (Expo)** — 5-tab navigation (`Home`, `Documents`, `AI Chat`, `Research`, `Profile`) sharing the exact same backend.

---

## 7. Current Development Priority

- **Current Phase:** Phase 0 — Project Initialization (awaiting architecture & folder structure approval).
- **Immediate Next Milestone:** Phase 1 — Polished, responsive Desktop Web Frontend (`apps/web/`) with realistic UI workflows and clean architecture before backend/DB/AI integration.
