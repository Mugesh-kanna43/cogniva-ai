import type {
  ActivityPoint,
  AISettings,
  ConversationThread,
  DocumentItem,
  ResearchReport,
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

export const PREVIEW_COLLECTIONS = [
  'Security & Compliance',
  'AI Research',
  'Operations',
  'Engineering Docs',
];

export const PREVIEW_KPIS = {
  totalDocuments: 42,
  questionsAsked: 186,
  activeCollections: 4,
  researchReports: 11,
};

export const PREVIEW_ACTIVITY: ActivityPoint[] = [
  { day: 'Mon', queries: 18, uploads: 4, avgLatencyMs: 1420 },
  { day: 'Tue', queries: 26, uploads: 7, avgLatencyMs: 1380 },
  { day: 'Wed', queries: 31, uploads: 5, avgLatencyMs: 1510 },
  { day: 'Thu', queries: 24, uploads: 9, avgLatencyMs: 1290 },
  { day: 'Fri', queries: 39, uploads: 6, avgLatencyMs: 1460 },
  { day: 'Sat', queries: 21, uploads: 3, avgLatencyMs: 1180 },
  { day: 'Sun', queries: 27, uploads: 8, avgLatencyMs: 1340 },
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
    summary:
      'Defines encryption standards, role-based access rules, audit log retention (365 days), and remote work security controls.',
    previewExcerpt:
      'Section 4.2 (Data Retention & Access Control): All uploaded enterprise documents must be encrypted at rest and scoped to the owning user_id. Audit logs are retained for 365 days and reviewed quarterly. Employees working remotely up to 3 days per week must connect via approved VPN with MFA.',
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
    summary:
      'Evaluates hybrid semantic + BM25 retrieval, cross-encoder reranking latency, and quantized 3B local LLM accuracy on 4 GB VRAM GPUs.',
    previewExcerpt:
      'Benchmark Findings (Page 18): Combining Qdrant dense vector retrieval with BM25 lexical matching improved top-5 recall by 14.2%. Adding a lightweight cross-encoder reranker adds ~180 ms latency while reducing unsupported hallucinations by 31%.',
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
    summary:
      'Outlines customer onboarding SLA targets, workspace provisioning steps, and support escalation timelines.',
    previewExcerpt:
      'Section 2.1 (SLA Targets): Standard workspace provisioning completes within 4 business hours. Critical ingestion or authentication incidents require first response under 30 minutes.',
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
    summary:
      'Engineering notes covering FastAPI rate limiting, CORS allowlists, and OpenAPI schema versioning for /api/v1.',
    previewExcerpt:
      'Gateway Config Notes (Line 14): All client endpoints sit behind /api/v1 with per-user rate limits (60 req/min on chat endpoints) and strict Pydantic payload validation.',
  },
];

export const PREVIEW_CONVERSATIONS: ConversationThread[] = [
  {
    id: 'conv-1',
    title: 'Summarize data retention & remote work rules across security policies',
    collection: 'Security & Compliance',
    updatedAt: 'Today, 10:24 AM',
    citationsCount: 3,
    confidence: 94,
    followUps: [
      'What MFA requirements apply to remote employees?',
      'How often are audit logs reviewed?',
      'Which documents mention SLA response targets?',
    ],
    messages: [
      {
        id: 'msg-1',
        role: 'user',
        content: 'Summarize data retention & remote work rules across security policies',
        timestamp: 'Today at 10:24 AM',
      },
      {
        id: 'msg-2',
        role: 'assistant',
        timestamp: 'Today at 10:24 AM',
        responseTimeSec: 1.8,
        confidence: 94,
        isGroundedMatch: true,
        feedback: null,
        content:
          'Based on your indexed workspace policies, enterprise documents are strictly isolated by user ownership, encrypted at rest, and backed by 365-day audit retention.',
        keyPoints: [
          'All uploaded documents must remain scoped to the owning user_id and encrypted at rest.',
          'Security audit logs are retained for 365 days with quarterly compliance reviews.',
          'Remote work is permitted up to 3 days per week using an approved VPN and MFA.',
          'Onboarding SLA requires workspace provisioning within 4 business hours.',
        ],
        relatedDocs: [
          'Enterprise_Security_Policy_v3.pdf',
          'Product_Onboarding_Handbook.docx',
        ],
        citations: [
          {
            id: 'cit-1',
            documentId: 'doc-1',
            documentName: 'Enterprise_Security_Policy_v3.pdf',
            fileType: 'PDF',
            pageNumber: 12,
            collection: 'Security & Compliance',
            score: 0.96,
            excerpt:
              'All uploaded enterprise documents must be encrypted at rest and scoped to the owning user_id. Audit logs are retained for 365 days and reviewed quarterly.',
          },
          {
            id: 'cit-2',
            documentId: 'doc-1',
            documentName: 'Enterprise_Security_Policy_v3.pdf',
            fileType: 'PDF',
            pageNumber: 15,
            collection: 'Security & Compliance',
            score: 0.91,
            excerpt:
              'Employees working remotely up to 3 days per week must connect via approved VPN with multi-factor authentication enabled.',
          },
          {
            id: 'cit-3',
            documentId: 'doc-3',
            documentName: 'Product_Onboarding_Handbook.docx',
            fileType: 'DOCX',
            pageNumber: 6,
            collection: 'Operations',
            score: 0.84,
            excerpt:
              'Standard workspace provisioning completes within 4 business hours; critical incidents require first response under 30 minutes.',
          },
        ],
      },
    ],
  },
  {
    id: 'conv-2',
    title: 'Compare cross-encoder reranking latency vs. top-k recall',
    collection: 'AI Research',
    updatedAt: 'Yesterday',
    citationsCount: 2,
    confidence: 91,
    followUps: [
      'Which quantized models fit on a 4 GB VRAM GPU?',
      'How much does hybrid search improve top-5 recall?',
    ],
    messages: [
      {
        id: 'msg-3',
        role: 'user',
        content: 'Compare cross-encoder reranking latency vs. top-k recall',
        timestamp: 'Yesterday at 4:15 PM',
      },
      {
        id: 'msg-4',
        role: 'assistant',
        timestamp: 'Yesterday at 4:15 PM',
        responseTimeSec: 2.1,
        confidence: 91,
        isGroundedMatch: true,
        feedback: null,
        content:
          'Your RAG benchmark report shows that pairing hybrid retrieval with a lightweight cross-encoder delivers substantial precision gains for a modest latency trade-off.',
        keyPoints: [
          'Hybrid Qdrant + BM25 search boosts top-5 recall by 14.2% over dense search alone.',
          'Cross-encoder reranking adds roughly 180 ms per query.',
          'Hallucinations dropped by 31% when passing top-3 reranked chunks to a 3B quantized LLM.',
        ],
        relatedDocs: ['RAG_Architecture_Benchmark_2026.pdf'],
        citations: [
          {
            id: 'cit-4',
            documentId: 'doc-2',
            documentName: 'RAG_Architecture_Benchmark_2026.pdf',
            fileType: 'PDF',
            pageNumber: 18,
            collection: 'AI Research',
            score: 0.94,
            excerpt:
              'Combining Qdrant dense vector retrieval with BM25 lexical matching improved top-5 recall by 14.2%.',
          },
          {
            id: 'cit-5',
            documentId: 'doc-2',
            documentName: 'RAG_Architecture_Benchmark_2026.pdf',
            fileType: 'PDF',
            pageNumber: 21,
            collection: 'AI Research',
            score: 0.89,
            excerpt:
              'Adding a lightweight cross-encoder reranker adds ~180 ms latency while reducing unsupported hallucinations by 31%.',
          },
        ],
      },
    ],
  },
];

export const PREVIEW_RESEARCH_REPORTS: ResearchReport[] = [
  {
    id: 'rep-1',
    topic: 'Security Governance vs. Onboarding SLA Alignment',
    mode: 'comparison',
    createdAt: 'Today, 09:40 AM',
    documentNames: [
      'Enterprise_Security_Policy_v3.pdf',
      'Product_Onboarding_Handbook.docx',
    ],
    executiveSummary:
      'Both documents enforce strict tenant isolation and rapid incident response, though security MFA verification can extend standard 4-hour workspace provisioning when manual approval is required.',
    findings: [
      'Encryption at rest and user_id scoping are mandatory across all customer workspaces.',
      'Critical incident response SLA is under 30 minutes, aligning with audit logging alerts.',
      'Potential bottleneck: Security policy requires VPN + MFA verification before remote admin provisioning.',
    ],
    comparisonRows: [
      {
        dimension: 'Access Isolation',
        summary: 'Both require strict user-level isolation and RBAC.',
        conflictFlag: false,
      },
      {
        dimension: 'Provisioning Window',
        summary: 'Onboarding targets 4 hours; Security requires MFA + compliance check.',
        conflictFlag: true,
      },
      {
        dimension: 'Auditability',
        summary: 'Security enforces 365-day log retention; Handbook references audit trails.',
        conflictFlag: false,
      },
    ],
    sources: [
      {
        documentName: 'Enterprise_Security_Policy_v3.pdf',
        pageNumber: 12,
        note: 'Data retention and user_id isolation controls',
      },
      {
        documentName: 'Product_Onboarding_Handbook.docx',
        pageNumber: 6,
        note: '4-hour provisioning and 30-minute critical SLA',
      },
    ],
  },
];

export const DEFAULT_AI_SETTINGS: AISettings = {
  llmModel: 'qwen2.5:3b (Q4_K_M • 4GB VRAM Safe)',
  embeddingModel: 'BAAI/bge-small-en-v1.5 (CPU Fast)',
  cpuFallback: true,
  topK: 5,
  compactDensity: false,
};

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
