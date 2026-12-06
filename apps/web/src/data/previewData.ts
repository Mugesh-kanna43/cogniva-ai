import type {
  ActivityPoint,
  ConversationPreview,
  DocumentItem,
  SystemComponentStatus,
} from '../types/cogniva';

/**
 * Structured preview dataset for Phase 1 UI layout verification.
 * Live backend records will replace this layer in Phase 8.
 */
export const PREVIEW_USER = {
  name: 'Mugesh Kanna',
  role: 'AI Engineering Workspace',
  email: 'mugesh@cogniva.local',
  initials: 'MK',
};

export const PREVIEW_WORKSPACES = [
  { id: 'ws-1', name: 'Cogniva Enterprise', docs: 42 },
  { id: 'ws-2', name: 'Research & Engineering', docs: 18 },
];

export const PREVIEW_KPIS = {
  totalDocuments: 42,
  questionsAsked: 186,
  activeCollections: 6,
  researchReports: 11,
};

export const PREVIEW_ACTIVITY: ActivityPoint[] = [
  { day: 'Mon', queries: 18, uploads: 4 },
  { day: 'Tue', queries: 26, uploads: 7 },
  { day: 'Wed', queries: 31, uploads: 5 },
  { day: 'Thu', queries: 24, uploads: 9 },
  { day: 'Fri', queries: 39, uploads: 6 },
  { day: 'Sat', queries: 21, uploads: 3 },
  { day: 'Sun', queries: 27, uploads: 8 },
];

export const PREVIEW_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-1',
    name: 'Enterprise_Security_Policy_v3.pdf',
    fileType: 'PDF',
    sizeLabel: '2.4 MB',
    pages: 34,
    collection: 'Security & Compliance',
    uploadedAt: '2 hours ago',
    status: 'Indexed',
  },
  {
    id: 'doc-2',
    name: 'RAG_Architecture_Benchmark_2026.pdf',
    fileType: 'PDF',
    sizeLabel: '4.1 MB',
    pages: 52,
    collection: 'AI Research',
    uploadedAt: 'Yesterday',
    status: 'Indexed',
  },
  {
    id: 'doc-3',
    name: 'Product_Onboarding_Handbook.docx',
    fileType: 'DOCX',
    sizeLabel: '1.3 MB',
    pages: 19,
    collection: 'Operations',
    uploadedAt: '2 days ago',
    status: 'Indexed',
  },
  {
    id: 'doc-4',
    name: 'Q4_API_Gateway_Notes.txt',
    fileType: 'TXT',
    sizeLabel: '148 KB',
    pages: 8,
    collection: 'Engineering Docs',
    uploadedAt: 'Just now',
    status: 'Processing',
  },
];

export const PREVIEW_CONVERSATIONS: ConversationPreview[] = [
  {
    id: 'conv-1',
    title: 'Summarize data retention requirements across security policies',
    collection: 'Security & Compliance',
    updatedAt: 'Today, 10:24 AM',
    citationsCount: 5,
    confidence: 94,
  },
  {
    id: 'conv-2',
    title: 'Compare cross-encoder reranking latency vs. top-k recall',
    collection: 'AI Research',
    updatedAt: 'Yesterday',
    citationsCount: 4,
    confidence: 91,
  },
  {
    id: 'conv-3',
    title: 'What are the key SLA targets in the onboarding handbook?',
    collection: 'Operations',
    updatedAt: '3 days ago',
    citationsCount: 3,
    confidence: 88,
  },
];

export const SYSTEM_HEALTH_COMPONENTS: SystemComponentStatus[] = [
  {
    name: 'Web Interface (React + Vite)',
    status: 'Ready',
    detail: 'Phase 1 UI Preview active',
  },
  {
    name: 'FastAPI & PostgreSQL',
    status: 'Planned',
    detail: 'Scheduled for Phases 3–4',
  },
  {
    name: 'Qdrant Vector Store',
    status: 'Planned',
    detail: 'Scheduled for Phase 5',
  },
  {
    name: 'Local Ollama LLM (RTX 3050 4GB)',
    status: 'Planned',
    detail: 'Scheduled for Phase 6',
  },
];
