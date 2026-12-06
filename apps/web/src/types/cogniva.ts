export type DocumentFileType = 'PDF' | 'DOCX' | 'TXT';
export type ProcessingStatus = 'Indexed' | 'Processing' | 'Queued';

export interface DocumentItem {
  id: string;
  name: string;
  fileType: DocumentFileType;
  sizeLabel: string;
  pages: number;
  collection: string;
  uploadedAt: string;
  status: ProcessingStatus;
  summary: string;
  previewExcerpt: string;
}

export interface CitationItem {
  id: string;
  documentId: string;
  documentName: string;
  fileType: DocumentFileType;
  pageNumber: number;
  collection: string;
  excerpt: string;
  score: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  keyPoints?: string[];
  relatedDocs?: string[];
  citations?: CitationItem[];
  responseTimeSec?: number;
  confidence?: number;
  feedback?: 'up' | 'down' | null;
  isGroundedMatch?: boolean;
}

export interface ConversationThread {
  id: string;
  title: string;
  collection: string;
  updatedAt: string;
  citationsCount: number;
  confidence: number;
  messages: ChatMessage[];
  followUps: string[];
}

export interface ResearchComparisonRow {
  dimension: string;
  summary: string;
  conflictFlag: boolean;
}

export interface ResearchReport {
  id: string;
  topic: string;
  mode: 'synthesis' | 'comparison';
  createdAt: string;
  documentNames: string[];
  executiveSummary: string;
  findings: string[];
  comparisonRows?: ResearchComparisonRow[];
  sources: Array<{ documentName: string; pageNumber: number; note: string }>;
}

export interface AISettings {
  llmModel: string;
  embeddingModel: string;
  cpuFallback: boolean;
  topK: number;
  compactDensity: boolean;
}

export interface ActivityPoint {
  day: string;
  queries: number;
  uploads: number;
  avgLatencyMs?: number;
}

export interface SystemComponentStatus {
  name: string;
  status: 'Ready' | 'Planned';
  detail: string;
}
