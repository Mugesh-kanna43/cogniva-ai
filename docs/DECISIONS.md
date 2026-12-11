# DECISIONS.md — Architecture & Technical Decisions

This log records every major technical decision, the reasoning behind it, and any deviations from the original blueprint.

---

## DEC-001: Project Renamed to **Cogniva AI**
- **Date:** 2026-12-06
- **Decision:** Use **Cogniva AI** (instead of `CortexAI`) as the official brand name across UI, documentation, package names, and codebase.
- **Reason:** Explicit user instruction at project kickoff.

## DEC-002: Phased Frontend-First Execution Order
- **Date:** 2026-12-06
- **Decision:** Complete Phase 0 initialization and build a polished, responsive Web Frontend (`apps/web/`) in Phase 1 before implementing backend, database, or AI services.
- **Reason:** Allows early review of UX, layout, navigation, and information hierarchy against the reference designs while keeping complexity manageable. Frontend data services will be cleanly abstracted so live APIs plug in cleanly during Phase 8.

## DEC-003: Hardware-Constrained Local AI Sizing (4 GB VRAM / 16 GB RAM)
- **Date:** 2026-12-06
- **Context:** `nvidia-smi` confirmed an **NVIDIA GeForce RTX 3050 Laptop GPU** with **4096 MiB (4 GB) VRAM** (~3.0 GB free at idle) and 16 GB system RAM.
- **Decision:**
  - Target compact quantized Ollama models (`2B–4B` parameters, `Q4_K_M` quantization such as `qwen2.5:3b` or `llama3.2:3b`) rather than 7B+ models that would spill into system RAM and degrade latency.
  - Use compact embedding models (`all-MiniLM-L6-v2` or `BAAI/bge-small-en-v1.5`) capable of fast CPU execution so GPU VRAM remains dedicated to LLM inference.
  - Run Docker containers selectively (PostgreSQL + Qdrant only when needed) instead of heavy always-on stacks.
- **Reason:** Prevents out-of-memory crashes and ensures responsive local development on the user's laptop.

## DEC-004: Python Version Compatibility Check Deferred to Phase 3
- **Date:** 2026-12-06
- **Context:** Environment audit detected **Python 3.14.0** (default) and **Python 3.13**, whereas the target stack specifies **Python 3.11 or 3.12**.
- **Decision:** Proceed through Phases 0–2 (documentation, Web, Mobile) using Node.js `v20.17.0`, and verify wheel compatibility (or install Python 3.12 alongside 3.14) before initializing `backend/` in Phase 3.
- **Reason:** Avoids premature Python environment changes during frontend phases while flagging potential PyTorch/PyMuPDF wheel issues on Python 3.14 early.

## DEC-005: Custom Python RAG Pipeline Prioritized Over Heavy Frameworks
- **Date:** 2026-12-06
- **Decision:** Build the core ingestion, chunking, Qdrant retrieval, and grounded prompting pipeline in plain, modular Python inside `ai_engine/` before considering LangChain or LlamaIndex.
- **Reason:** Ensures full transparency, easier debugging, zero magic abstractions, and strong interview-level understanding of every RAG stage.

## DEC-006: Dual Light & Dark Theme + Streamlined Essential Navigation
- **Date:** 2026-12-07
- **Decision:** Introduce a semantic CSS-variable **Light Mode** (default, `#F5F7FB` canvas + `#FFFFFF` cards + `#4F46E5` primary) alongside **Dark Mode** (`#090914` canvas + `#141421` cards + `#8955E9` primary), and streamline the primary sidebar to 6 essential items (`Dashboard`, `Knowledge Base`, `AI Assistant`, `Collections`, `Research`, `Settings`) modeled after the two approved reference designs.
- **Reason:** User feedback requested a cleaner, less congested SaaS layout with both Light and Dark mode options and only necessary core features.

## DEC-007: Expo SDK 58 + Expo Router + Shared Light/Dark Palette
- **Date:** 2026-12-09
- **Context:** `create-expo-app` scaffolded Expo SDK 58 (`react-native@0.88.1`, `expo-router@58`) which warns about `Node.js >= 22.13.0` on `v20.17.0` while still bundling cleanly (`1223` modules).
- **Decision:** Use `expo-router/entry` with Metro `watchFolders` pointing to `packages/shared/`, share `getCognivaPalette(theme)` across Web and Mobile, wrap `expo-secure-store` with a web fallback in `services/secureStorage.ts`, and retire unused template files (`App.tsx`, `index.ts`).
- **Reason:** Keeps Web and Mobile visually consistent, prevents duplicating backend logic in mobile, and preserves native `expo-document-picker` and `expo-secure-store` compatibility across Android and iOS.

## DEC-008: Dialect-Agnostic SQLAlchemy 2.0 Models + Local SQLite Fallback Until PostgreSQL Is Started
- **Date:** 2026-12-11
- **Context:** Neither Docker Desktop nor PostgreSQL (`psql`) was detected on the host machine during Phase 4 setup.
- **Decision:** Build all 12 ORM models using SQLAlchemy 2.0 `Uuid(as_uuid=True)` and standard types, add `docker-compose.yml` for PostgreSQL 16, and default `DATABASE_URL` to local `backend/cogniva_local.db` when PostgreSQL is not yet configured in `.env`.
- **Reason:** Allows immediate end-to-end API persistence, Alembic migration generation (`c4664d190559`), and automated Pytest verification today, while switching cleanly to PostgreSQL via `DATABASE_URL=postgresql+psycopg://...` + `alembic upgrade head` with zero model changes.
