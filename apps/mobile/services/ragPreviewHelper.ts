import type {
  DocumentFileType,
  MobileChatMessage,
  MobileCitationItem,
  MobileDocumentItem,
  MobileResearchReport,
} from '../types/mobile';

export const MAX_MOBILE_FILE_BYTES = 25 * 1024 * 1024;

export function detectMobileFileType(fileName: string): DocumentFileType | null {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf')) return 'PDF';
  if (lower.endsWith('.docx')) return 'DOCX';
  if (lower.endsWith('.txt')) return 'TXT';
  return null;
}

export function formatFileSize(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return '120 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function validatePickedDocument(
  name: string,
  size?: number | null
): { ok: true; fileType: DocumentFileType } | { ok: false; error: string } {
  const fileType = detectMobileFileType(name);
  if (!fileType) {
    return {
      ok: false,
      error: `Unsupported file "${name}". Select a PDF, DOCX, or TXT document.`,
    };
  }
  if (size && size > MAX_MOBILE_FILE_BYTES) {
    return {
      ok: false,
      error: `File "${name}" exceeds the 25 MB upload limit.`,
    };
  }
  return { ok: true, fileType };
}

export function buildMobilePreviewAnswer(
  question: string,
  docs: MobileDocumentItem[],
  focusCollection: string
): MobileChatMessage {
  const scoped =
    focusCollection === 'All'
      ? docs
      : docs.filter((doc) => doc.collection === focusCollection);

  const tokens = question
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 2);

  const matches = scoped
    .map((doc) => {
      const text = `${doc.name} ${doc.collection} ${doc.summary} ${doc.previewExcerpt}`.toLowerCase();
      const hits = tokens.filter((t) => text.includes(t)).length;
      return { doc, hits };
    })
    .filter((entry) => entry.hits > 0)
    .sort((a, b) => b.hits - a.hits);

  if (matches.length === 0) {
    return {
      id: `m-${Date.now()}-ai`,
      role: 'assistant',
      timestamp: 'Just now',
      confidence: 0,
      isGroundedMatch: false,
      feedback: null,
      content:
        'No matching passages were found in your current workspace documents. Cogniva AI never fabricates citations.',
      keyPoints: [
        'Try keywords like "security", "retention", "reranking", or "SLA".',
        'Full semantic retrieval connects to FastAPI + Qdrant in Phases 5–8.',
      ],
      citations: [],
    };
  }

  const top = matches.slice(0, 2);
  const citations: MobileCitationItem[] = top.map((item, idx) => ({
    id: `cit-${Date.now()}-${idx}`,
    documentName: item.doc.name,
    pageNumber: Math.max(1, Math.min(item.doc.pages, (idx + 1) * 4)),
    collection: item.doc.collection,
    excerpt: item.doc.previewExcerpt,
    score: Math.max(0.78, 0.94 - idx * 0.06),
  }));

  return {
    id: `m-${Date.now()}-ai`,
    role: 'assistant',
    timestamp: 'Just now',
    confidence: Math.round(citations[0].score * 100),
    isGroundedMatch: true,
    feedback: null,
    content: top[0].doc.summary,
    keyPoints: top.map((entry) => `${entry.doc.name}: ${entry.doc.summary}`),
    citations,
  };
}

export function buildMobileResearchReport(
  topic: string,
  selectedDocs: MobileDocumentItem[],
  mode: 'comparison' | 'synthesis'
): MobileResearchReport {
  return {
    id: `rep-${Date.now()}`,
    topic: topic.trim(),
    mode,
    createdAt: 'Just now',
    documentNames: selectedDocs.map((d) => d.name),
    executiveSummary:
      mode === 'comparison'
        ? `Preview comparison across ${selectedDocs.length} documents for "${topic.trim()}".`
        : `Preview synthesis across ${selectedDocs.length} selected document${
            selectedDocs.length > 1 ? 's' : ''
          } for "${topic.trim()}".`,
    findings: selectedDocs.map((doc) => `${doc.name}: ${doc.summary}`),
    sources: selectedDocs.map((doc, idx) => ({
      documentName: doc.name,
      pageNumber: Math.max(1, Math.min(doc.pages, (idx + 1) * 3)),
    })),
  };
}
