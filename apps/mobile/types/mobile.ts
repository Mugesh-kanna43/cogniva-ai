export type DocumentFileType = 'PDF' | 'DOCX' | 'TXT';
export type ProcessingStatus = 'Indexed' | 'Processing' | 'Queued';

export interface MobileDocumentItem {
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

export interface MobileCitationItem {
  id: string;
  documentName: string;
  pageNumber: number;
  collection: string;
  excerpt: string;
  score: number;
}

export interface MobileChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  keyPoints?: string[];
  citations?: MobileCitationItem[];
  confidence?: number;
  isGroundedMatch?: boolean;
  feedback?: 'up' | 'down' | null;
}

export interface MobileConversation {
  id: string;
  title: string;
  collection: string;
  updatedAt: string;
  messages: MobileChatMessage[];
}

export interface MobileResearchReport {
  id: string;
  topic: string;
  mode: 'comparison' | 'synthesis';
  createdAt: string;
  documentNames: string[];
  executiveSummary: string;
  findings: string[];
  sources: Array<{ documentName: string; pageNumber: number }>;
}
