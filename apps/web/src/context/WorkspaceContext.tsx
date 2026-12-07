import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_AI_SETTINGS,
  PREVIEW_COLLECTIONS,
  PREVIEW_CONVERSATIONS,
  PREVIEW_DOCUMENTS,
  PREVIEW_RESEARCH_REPORTS,
  PREVIEW_USER,
} from '../data/previewData';
import type {
  AISettings,
  ChatMessage,
  CitationItem,
  ConversationThread,
  DocumentFileType,
  DocumentItem,
  ResearchReport,
} from '../types/cogniva';

interface UserProfileState {
  name: string;
  role: string;
  email: string;
  initials: string;
}

export type ThemeMode = 'light' | 'dark';

interface WorkspaceContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  userProfile: UserProfileState;
  updateUserProfile: (patch: Partial<UserProfileState>) => void;
  aiSettings: AISettings;
  updateAISettings: (patch: Partial<AISettings>) => void;
  documents: DocumentItem[];
  collections: string[];
  createCollection: (name: string) => { ok: boolean; error?: string };
  conversations: ConversationThread[];
  activeConversationId: string;
  setActiveConversationId: (id: string) => void;
  addDocument: (file: File, collection: string) => { ok: boolean; error?: string };
  deleteDocument: (id: string) => void;
  assignDocumentCollection: (id: string, collection: string) => void;
  createNewConversation: (collection?: string) => string;
  askQuestion: (question: string, focusCollection: string) => void;
  setMessageFeedback: (
    conversationId: string,
    messageId: string,
    feedback: 'up' | 'down'
  ) => void;
  researchReports: ResearchReport[];
  generateResearchReport: (
    topic: string,
    documentIds: string[],
    mode: 'synthesis' | 'comparison'
  ) => { ok: boolean; report?: ResearchReport; error?: string };
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB UI guard

function detectFileType(fileName: string): DocumentFileType | null {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf')) return 'PDF';
  if (lower.endsWith('.docx')) return 'DOCX';
  if (lower.endsWith('.txt')) return 'TXT';
  return null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Local Phase 1 preview search over in-memory document metadata/excerpts.
 * Replaced by FastAPI + Qdrant + Ollama RAG in Phases 5-8.
 */
function buildPreviewReply(
  question: string,
  docs: DocumentItem[],
  focusCollection: string
): ChatMessage {
  const scopedDocs =
    focusCollection === 'All Collections'
      ? docs
      : docs.filter((doc) => doc.collection === focusCollection);

  const tokens = question
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 2);

  const scored = scopedDocs
    .map((doc) => {
      const haystack = `${doc.name} ${doc.collection} ${doc.summary} ${doc.previewExcerpt}`.toLowerCase();
      const hits = tokens.filter((t) => haystack.includes(t)).length;
      return { doc, hits };
    })
    .filter((entry) => entry.hits > 0)
    .sort((a, b) => b.hits - a.hits);

  const nowLabel = 'Just now';

  if (scored.length === 0) {
    return {
      id: `msg-${Date.now()}-ai`,
      role: 'assistant',
      timestamp: nowLabel,
      responseTimeSec: 0.4,
      confidence: 0,
      isGroundedMatch: false,
      feedback: null,
      content:
        scopedDocs.length === 0
          ? `No documents exist in "${focusCollection}" yet. Upload or assign a document first to query this collection.`
          : `I could not find matching evidence in your ${
              focusCollection === 'All Collections' ? 'workspace' : focusCollection
            } documents for that question. (Phase 1 preview searches sample document summaries; full semantic RAG with Qdrant & Ollama connects in Phases 5–6.)`,
      keyPoints: [
        'Grounded retrieval rule: Cogniva AI will never invent unsupported answers or fake citations.',
        'Try keywords like "security", "retention", "reranking", "SLA", or "rate limit".',
      ],
      relatedDocs: [],
      citations: [],
    };
  }

  const topMatches = scored.slice(0, 3);
  const citations: CitationItem[] = topMatches.map((m, idx) => ({
    id: `cit-${Date.now()}-${idx}`,
    documentId: m.doc.id,
    documentName: m.doc.name,
    fileType: m.doc.fileType,
    pageNumber: Math.max(1, Math.min(m.doc.pages, (idx + 1) * 4)),
    collection: m.doc.collection,
    excerpt: m.doc.previewExcerpt,
    score: Math.max(0.75, 0.95 - idx * 0.06),
  }));

  return {
    id: `msg-${Date.now()}-ai`,
    role: 'assistant',
    timestamp: nowLabel,
    responseTimeSec: 1.2,
    confidence: Math.round(citations[0].score * 100),
    isGroundedMatch: true,
    feedback: null,
    content: `Phase 1 UI Preview matched ${topMatches.length} document${
      topMatches.length > 1 ? 's' : ''
    } in ${focusCollection}: ${topMatches[0].doc.summary}`,
    keyPoints: topMatches.map(
      (m) => `${m.doc.name} (${m.doc.collection}): ${m.doc.summary}`
    ),
    relatedDocs: topMatches.map((m) => m.doc.name),
    citations,
  };
}

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('cogniva-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore storage access errors in restricted environments
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('cogniva-theme', theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  const setTheme = (next: ThemeMode) => setThemeState(next);
  const toggleTheme = () =>
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));

  const [userProfile, setUserProfile] = useState<UserProfileState>(PREVIEW_USER);
  const [aiSettings, setAISettings] = useState<AISettings>(DEFAULT_AI_SETTINGS);
  const [documents, setDocuments] = useState<DocumentItem[]>(PREVIEW_DOCUMENTS);
  const [collections, setCollections] = useState<string[]>(PREVIEW_COLLECTIONS);
  const [conversations, setConversations] = useState<ConversationThread[]>(
    PREVIEW_CONVERSATIONS
  );
  const [activeConversationId, setActiveConversationId] = useState<string>(
    PREVIEW_CONVERSATIONS[0].id
  );
  const [researchReports, setResearchReports] = useState<ResearchReport[]>(
    PREVIEW_RESEARCH_REPORTS
  );

  const updateUserProfile = (patch: Partial<UserProfileState>) => {
    setUserProfile((prev) => {
      const nextName = patch.name ?? prev.name;
      const initials = nextName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
      return {
        ...prev,
        ...patch,
        initials: initials || prev.initials,
      };
    });
  };

  const updateAISettings = (patch: Partial<AISettings>) => {
    setAISettings((prev) => ({ ...prev, ...patch }));
  };

  const createCollection = (rawName: string): { ok: boolean; error?: string } => {
    const trimmed = rawName.trim();
    if (trimmed.length < 2) {
      return { ok: false, error: 'Collection name must be at least 2 characters.' };
    }
    if (collections.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      return { ok: false, error: `Collection "${trimmed}" already exists.` };
    }
    setCollections((prev) => [...prev, trimmed]);
    return { ok: true };
  };

  const addDocument = (
    file: File,
    collection: string
  ): { ok: boolean; error?: string } => {
    const fileType = detectFileType(file.name);
    if (!fileType) {
      return {
        ok: false,
        error: `Unsupported file "${file.name}". Please upload PDF, DOCX, or TXT files.`,
      };
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return {
        ok: false,
        error: `File "${file.name}" exceeds the 25 MB limit.`,
      };
    }

    const newDoc: DocumentItem = {
      id: `doc-${Date.now()}`,
      name: file.name,
      fileType,
      sizeLabel: formatBytes(file.size),
      pages: Math.max(1, Math.round(file.size / 40000) || 1),
      collection,
      uploadedAt: 'Just now',
      status: 'Indexed',
      summary: `Uploaded in Phase 1 UI preview (${fileType}, ${formatBytes(
        file.size
      )}). Backend text extraction & Qdrant indexing connect in Phases 3 & 5.`,
      previewExcerpt: `Local preview entry for ${file.name}. When connected to FastAPI + PyMuPDF/python-docx, extracted page passages will appear here.`,
    };

    setDocuments((prev) => [newDoc, ...prev]);
    return { ok: true };
  };

  const deleteDocument = (id: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
  };

  const assignDocumentCollection = (id: string, collection: string) => {
    setDocuments((prev) =>
      prev.map((doc) => (doc.id === id ? { ...doc, collection } : doc))
    );
  };

  const createNewConversation = (collection = 'All Collections'): string => {
    const newId = `conv-${Date.now()}`;
    const newThread: ConversationThread = {
      id: newId,
      title: 'New Knowledge Conversation',
      collection,
      updatedAt: 'Just now',
      citationsCount: 0,
      confidence: 0,
      messages: [],
      followUps: [
        'Summarize data retention requirements',
        'How much does hybrid search improve recall?',
        'What are our onboarding SLA targets?',
      ],
    };
    setConversations((prev) => [newThread, ...prev]);
    setActiveConversationId(newId);
    return newId;
  };

  const askQuestion = (question: string, focusCollection: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      role: 'user',
      content: trimmed,
      timestamp: 'Just now',
    };

    const aiMsg = buildPreviewReply(trimmed, documents, focusCollection);

    setConversations((prev) => {
      const targetExists = prev.some((c) => c.id === activeConversationId);
      if (!targetExists) {
        const created: ConversationThread = {
          id: activeConversationId,
          title: trimmed,
          collection: focusCollection,
          updatedAt: 'Just now',
          citationsCount: aiMsg.citations?.length ?? 0,
          confidence: aiMsg.confidence ?? 0,
          messages: [userMsg, aiMsg],
          followUps: [
            'Compare security policy vs onboarding SLA',
            'Which files mention API rate limits?',
          ],
        };
        return [created, ...prev];
      }

      return prev.map((conv) => {
        if (conv.id !== activeConversationId) return conv;
        const nextMessages = [...conv.messages, userMsg, aiMsg];
        return {
          ...conv,
          title: conv.messages.length === 0 ? trimmed : conv.title,
          collection: focusCollection,
          updatedAt: 'Just now',
          citationsCount: aiMsg.citations?.length ?? conv.citationsCount,
          confidence: aiMsg.confidence ?? conv.confidence,
          messages: nextMessages,
        };
      });
    });
  };

  const setMessageFeedback = (
    conversationId: string,
    messageId: string,
    feedback: 'up' | 'down'
  ) => {
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== conversationId) return conv;
        return {
          ...conv,
          messages: conv.messages.map((m) =>
            m.id === messageId
              ? { ...m, feedback: m.feedback === feedback ? null : feedback }
              : m
          ),
        };
      })
    );
  };

  const generateResearchReport = (
    topic: string,
    documentIds: string[],
    mode: 'synthesis' | 'comparison'
  ): { ok: boolean; report?: ResearchReport; error?: string } => {
    const trimmedTopic = topic.trim();
    if (trimmedTopic.length < 4) {
      return { ok: false, error: 'Please enter a research topic (at least 4 characters).' };
    }
    const selectedDocs = documents.filter((d) => documentIds.includes(d.id));
    if (mode === 'comparison' && selectedDocs.length < 2) {
      return {
        ok: false,
        error: 'Select at least 2 documents to run Document Comparison.',
      };
    }
    if (selectedDocs.length === 0) {
      return { ok: false, error: 'Select at least 1 document for research.' };
    }

    const report: ResearchReport = {
      id: `rep-${Date.now()}`,
      topic: trimmedTopic,
      mode,
      createdAt: 'Just now',
      documentNames: selectedDocs.map((d) => d.name),
      executiveSummary:
        mode === 'comparison'
          ? `Phase 1 UI Preview comparison across ${selectedDocs.length} documents for "${trimmedTopic}". Highlights shared scope and potential policy or SLA differences.`
          : `Phase 1 UI Preview synthesis across ${selectedDocs.length} selected document${
              selectedDocs.length > 1 ? 's' : ''
            } addressing "${trimmedTopic}".`,
      findings: selectedDocs.map((doc) => `${doc.name}: ${doc.summary}`),
      comparisonRows:
        mode === 'comparison'
          ? [
              {
                dimension: 'Primary Focus',
                summary: selectedDocs.map((d) => `${d.name} (${d.collection})`).join(' vs. '),
                conflictFlag: false,
              },
              {
                dimension: 'Coverage Depth',
                summary: selectedDocs
                  .map((d) => `${d.name}: ${d.pages} pages`)
                  .join(' • '),
                conflictFlag: selectedDocs.some((d) => d.status !== 'Indexed'),
              },
            ]
          : undefined,
      sources: selectedDocs.map((doc, idx) => ({
        documentName: doc.name,
        pageNumber: Math.max(1, Math.min(doc.pages, (idx + 1) * 3)),
        note: doc.summary,
      })),
    };

    setResearchReports((prev) => [report, ...prev]);
    return { ok: true, report };
  };

  return (
    <WorkspaceContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        userProfile,
        updateUserProfile,
        aiSettings,
        updateAISettings,
        documents,
        collections,
        createCollection,
        conversations,
        activeConversationId,
        setActiveConversationId,
        addDocument,
        deleteDocument,
        assignDocumentCollection,
        createNewConversation,
        askQuestion,
        setMessageFeedback,
        researchReports,
        generateResearchReport,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return ctx;
}
