import type {
  MobileConversation,
  MobileDocumentItem,
  MobileResearchReport,
} from '../types/mobile';

export const MOBILE_PREVIEW_USER = {
  name: 'Mugesh Kanna',
  role: 'AI Engineering Workspace',
  email: 'mugesh@cogniva.local',
  initials: 'MK',
};

export const MOBILE_PREVIEW_COLLECTIONS = [
  'Security & Compliance',
  'AI Research',
  'Operations',
  'Engineering Docs',
];

export const MOBILE_PREVIEW_DOCUMENTS: MobileDocumentItem[] = [
  {
    id: 'doc-1',
    name: 'Enterprise_Security_Policy_v3.pdf',
    fileType: 'PDF',
    sizeLabel: '2.4 MB',
    pages: 34,
    collection: 'Security & Compliance',
    uploadedAt: '2h ago',
    status: 'Indexed',
    summary:
      'Encryption standards, role-based access rules, 365-day audit retention, and remote VPN + MFA policies.',
    previewExcerpt:
      'Section 4.2: All enterprise documents must be encrypted at rest and scoped to the owning user_id. Audit logs are retained for 365 days.',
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
      'Compares Qdrant + BM25 hybrid retrieval, cross-encoder reranking latency, and 3B quantized local LLMs.',
    previewExcerpt:
      'Page 18: Combining dense retrieval with BM25 lexical matching improved top-5 recall by 14.2% while reranking adds ~180 ms.',
  },
  {
    id: 'doc-3',
    name: 'Product_Onboarding_Handbook.docx',
    fileType: 'DOCX',
    sizeLabel: '1.3 MB',
    pages: 19,
    collection: 'Operations',
    uploadedAt: '2d ago',
    status: 'Indexed',
    summary:
      'Customer onboarding SLA targets, 4-hour workspace provisioning, and 30-minute critical response rules.',
    previewExcerpt:
      'Section 2.1: Standard workspace provisioning completes within 4 business hours; critical incidents require response under 30 minutes.',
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
      'FastAPI /api/v1 rate limiting (60 req/min on chat), CORS allowlists, and Pydantic payload validation.',
    previewExcerpt:
      'Line 14: Client endpoints sit behind /api/v1 with per-user rate limits and strict Pydantic schema validation.',
  },
];

export const MOBILE_PREVIEW_CONVERSATIONS: MobileConversation[] = [
  {
    id: 'conv-1',
    title: 'Data retention & remote work policy',
    collection: 'Security & Compliance',
    updatedAt: 'Today, 10:24 AM',
    messages: [
      {
        id: 'm-1',
        role: 'user',
        content: 'Summarize data retention & remote work rules across security policies',
        timestamp: '10:24 AM',
      },
      {
        id: 'm-2',
        role: 'assistant',
        timestamp: '10:24 AM',
        confidence: 94,
        isGroundedMatch: true,
        feedback: null,
        content:
          'Enterprise documents are scoped by user_id, encrypted at rest, and covered by 365-day audit log retention.',
        keyPoints: [
          'Remote work is allowed up to 3 days/week via approved VPN + MFA.',
          'Audit logs are retained for 365 days and reviewed quarterly.',
          'Onboarding SLA targets 4-hour provisioning.',
        ],
        citations: [
          {
            id: 'cit-1',
            documentName: 'Enterprise_Security_Policy_v3.pdf',
            pageNumber: 12,
            collection: 'Security & Compliance',
            score: 0.96,
            excerpt:
              'All uploaded enterprise documents must be encrypted at rest and scoped to the owning user_id. Audit logs are retained for 365 days.',
          },
          {
            id: 'cit-2',
            documentName: 'Enterprise_Security_Policy_v3.pdf',
            pageNumber: 15,
            collection: 'Security & Compliance',
            score: 0.91,
            excerpt:
              'Employees working remotely up to 3 days per week must connect via approved VPN with MFA.',
          },
        ],
      },
    ],
  },
];

export const MOBILE_PREVIEW_REPORTS: MobileResearchReport[] = [
  {
    id: 'rep-1',
    topic: 'Security Policy vs. Onboarding SLA',
    mode: 'comparison',
    createdAt: 'Today, 9:40 AM',
    documentNames: [
      'Enterprise_Security_Policy_v3.pdf',
      'Product_Onboarding_Handbook.docx',
    ],
    executiveSummary:
      'Both documents enforce strict tenant isolation and rapid incident response, while manual MFA compliance checks may affect 4-hour provisioning.',
    findings: [
      'Encryption at rest and user_id scoping are mandatory across all workspaces.',
      'Critical incident response target is under 30 minutes.',
      'VPN + MFA verification is required prior to remote admin access.',
    ],
    sources: [
      { documentName: 'Enterprise_Security_Policy_v3.pdf', pageNumber: 12 },
      { documentName: 'Product_Onboarding_Handbook.docx', pageNumber: 6 },
    ],
  },
];
