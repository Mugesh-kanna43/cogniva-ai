# Cogniva AI

**Enterprise AI Knowledge & Research Intelligence Platform**  
*Transform Documents Into Intelligence.*

Cogniva AI is a full-stack knowledge intelligence platform that lets organizations upload documents (`PDF`, `DOCX`, `TXT`), ask natural-language questions, verify grounded answers with page-level citations, compare multiple documents, and run structured research workflows.

## Monorepo Structure

```text
Cogniva AI/
├── apps/
│   ├── web/              # React + TypeScript + Vite + Tailwind web application
│   └── mobile/           # React Native + Expo mobile app (Phase 2)
├── packages/
│   └── shared/           # Shared design tokens, types, and API contracts
├── backend/              # FastAPI REST backend (Phase 3+)
├── ai_engine/            # Custom Python RAG pipeline (Phase 5+)
├── infrastructure/       # Docker & service configs (Phase 4+)
├── docs/                 # Roadmap, Architecture, Decisions, Dev Log
├── datasets/             # RAG evaluation datasets (Phase 7)
├── storage/              # Local file uploads (ignored in Git)
└── PROJECT_CONTEXT.md    # Master specification & hardware profile
```

## Current Status

- **Phase 0 (Initialization):** Complete — documentation and architecture established.
- **Phase 1 (Web Frontend):** In progress — building the desktop & responsive web UI in `apps/web/`.

## Documentation

- [Project Context](PROJECT_CONTEXT.md)
- [Roadmap](docs/ROADMAP.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Decisions](docs/DECISIONS.md)
- [Development Log](docs/DEVELOPMENT_LOG.md)
