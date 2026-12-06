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
}

export interface ConversationPreview {
  id: string;
  title: string;
  collection: string;
  updatedAt: string;
  citationsCount: number;
  confidence: number;
}

export interface ActivityPoint {
  day: string;
  queries: number;
  uploads: number;
}

export interface SystemComponentStatus {
  name: string;
  status: 'Ready' | 'Planned';
  detail: string;
}
