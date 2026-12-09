import React, { createContext, useContext, useEffect, useState } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import {
  getCognivaPalette,
  type CognivaPalette,
  type CognivaThemeMode,
} from '../../../packages/shared/constants/theme';
import {
  MOBILE_PREVIEW_COLLECTIONS,
  MOBILE_PREVIEW_CONVERSATIONS,
  MOBILE_PREVIEW_DOCUMENTS,
  MOBILE_PREVIEW_REPORTS,
  MOBILE_PREVIEW_USER,
} from '../data/mobilePreviewData';
import {
  buildMobilePreviewAnswer,
  buildMobileResearchReport,
  formatFileSize,
  validatePickedDocument,
} from '../services/ragPreviewHelper';
import {
  clearAuthToken,
  getAuthToken,
  getThemePreference,
  saveAuthToken,
  saveThemePreference,
} from '../services/secureStorage';
import type {
  MobileConversation,
  MobileDocumentItem,
  MobileResearchReport,
} from '../types/mobile';

interface MobileWorkspaceContextValue {
  theme: CognivaThemeMode;
  palette: CognivaPalette;
  toggleTheme: () => void;
  setTheme: (next: CognivaThemeMode) => void;
  user: typeof MOBILE_PREVIEW_USER;
  hasSecureToken: boolean;
  signInDemo: (email: string) => Promise<void>;
  signOutDemo: () => Promise<void>;
  documents: MobileDocumentItem[];
  collections: string[];
  uploadProgress: number | null;
  pickAndUploadDocument: (
    targetCollection?: string
  ) => Promise<{ ok: boolean; fileName?: string; error?: string; cancelled?: boolean }>;
  deleteDocument: (id: string) => void;
  assignCollection: (id: string, collection: string) => void;
  conversations: MobileConversation[];
  activeConversationId: string;
  setActiveConversationId: (id: string) => void;
  createNewConversation: () => void;
  askQuestion: (question: string, focusCollection: string) => void;
  setMessageFeedback: (
    conversationId: string,
    messageId: string,
    feedback: 'up' | 'down'
  ) => void;
  reports: MobileResearchReport[];
  generateReport: (
    topic: string,
    documentIds: string[],
    mode: 'comparison' | 'synthesis'
  ) => { ok: boolean; error?: string; report?: MobileResearchReport };
}

const MobileWorkspaceContext = createContext<MobileWorkspaceContextValue | null>(null);

export const MobileWorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [theme, setThemeState] = useState<CognivaThemeMode>('light');
  const [hasSecureToken, setHasSecureToken] = useState<boolean>(false);
  const [documents, setDocuments] = useState<MobileDocumentItem[]>(
    MOBILE_PREVIEW_DOCUMENTS
  );
  const [collections] = useState<string[]>(MOBILE_PREVIEW_COLLECTIONS);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [conversations, setConversations] = useState<MobileConversation[]>(
    MOBILE_PREVIEW_CONVERSATIONS
  );
  const [activeConversationId, setActiveConversationId] = useState<string>(
    MOBILE_PREVIEW_CONVERSATIONS[0].id
  );
  const [reports, setReports] = useState<MobileResearchReport[]>(
    MOBILE_PREVIEW_REPORTS
  );

  useEffect(() => {
    void (async () => {
      const savedTheme = await getThemePreference();
      if (savedTheme) setThemeState(savedTheme);
      const token = await getAuthToken();
      setHasSecureToken(Boolean(token));
    })();
  }, []);

  const setTheme = (next: CognivaThemeMode) => {
    setThemeState(next);
    void saveThemePreference(next);
  };

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
  };

  const signInDemo = async (email: string) => {
    await saveAuthToken(`preview-session-${email}`);
    setHasSecureToken(true);
  };

  const signOutDemo = async () => {
    await clearAuthToken();
    setHasSecureToken(false);
  };

  const pickAndUploadDocument = async (
    targetCollection = collections[0]
  ): Promise<{ ok: boolean; fileName?: string; error?: string; cancelled?: boolean }> => {
    const result = await DocumentPicker.getDocumentAsync({
      type: [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
      ],
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets?.length) {
      return { ok: false, cancelled: true };
    }

    const asset = result.assets[0];
    const validation = validatePickedDocument(asset.name, asset.size);
    if (!validation.ok) {
      return { ok: false, error: validation.error };
    }

    setUploadProgress(45);
    await new Promise((resolve) => setTimeout(resolve, 250));
    setUploadProgress(100);

    const newDoc: MobileDocumentItem = {
      id: `doc-${Date.now()}`,
      name: asset.name,
      fileType: validation.fileType,
      sizeLabel: formatFileSize(asset.size),
      pages: Math.max(1, Math.round((asset.size ?? 40000) / 40000)),
      collection: targetCollection,
      uploadedAt: 'Just now',
      status: 'Indexed',
      summary: `Picked via Expo Document Picker (${validation.fileType}). Backend extraction & Qdrant indexing connect in Phases 3–5.`,
      previewExcerpt: `Preview placeholder for ${asset.name}. Extracted page chunks appear once connected to FastAPI.`,
    };

    setDocuments((prev) => [newDoc, ...prev]);
    setTimeout(() => setUploadProgress(null), 400);
    return { ok: true, fileName: asset.name };
  };

  const deleteDocument = (id: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
  };

  const assignCollection = (id: string, collection: string) => {
    setDocuments((prev) =>
      prev.map((doc) => (doc.id === id ? { ...doc, collection } : doc))
    );
  };

  const createNewConversation = () => {
    const id = `conv-${Date.now()}`;
    const created: MobileConversation = {
      id,
      title: 'New AI Chat',
      collection: 'All',
      updatedAt: 'Just now',
      messages: [],
    };
    setConversations((prev) => [created, ...prev]);
    setActiveConversationId(id);
  };

  const askQuestion = (question: string, focusCollection: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;

    const userMsg = {
      id: `m-${Date.now()}-u`,
      role: 'user' as const,
      content: trimmed,
      timestamp: 'Just now',
    };
    const aiMsg = buildMobilePreviewAnswer(trimmed, documents, focusCollection);

    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== activeConversationId) return conv;
        return {
          ...conv,
          title: conv.messages.length === 0 ? trimmed : conv.title,
          collection: focusCollection,
          updatedAt: 'Just now',
          messages: [...conv.messages, userMsg, aiMsg],
        };
      })
    );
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

  const generateReport = (
    topic: string,
    documentIds: string[],
    mode: 'comparison' | 'synthesis'
  ) => {
    const trimmed = topic.trim();
    if (trimmed.length < 4) {
      return { ok: false, error: 'Enter a topic with at least 4 characters.' };
    }
    const selectedDocs = documents.filter((d) => documentIds.includes(d.id));
    if (mode === 'comparison' && selectedDocs.length < 2) {
      return { ok: false, error: 'Select at least 2 documents to compare.' };
    }
    if (selectedDocs.length === 0) {
      return { ok: false, error: 'Select at least 1 document.' };
    }

    const report = buildMobileResearchReport(trimmed, selectedDocs, mode);
    setReports((prev) => [report, ...prev]);
    return { ok: true, report };
  };

  return (
    <MobileWorkspaceContext.Provider
      value={{
        theme,
        palette: getCognivaPalette(theme),
        toggleTheme,
        setTheme,
        user: MOBILE_PREVIEW_USER,
        hasSecureToken,
        signInDemo,
        signOutDemo,
        documents,
        collections,
        uploadProgress,
        pickAndUploadDocument,
        deleteDocument,
        assignCollection,
        conversations,
        activeConversationId,
        setActiveConversationId,
        createNewConversation,
        askQuestion,
        setMessageFeedback,
        reports,
        generateReport,
      }}
    >
      {children}
    </MobileWorkspaceContext.Provider>
  );
};

export function useMobileWorkspace(): MobileWorkspaceContextValue {
  const ctx = useContext(MobileWorkspaceContext);
  if (!ctx) {
    throw new Error('useMobileWorkspace must be used inside MobileWorkspaceProvider');
  }
  return ctx;
}
