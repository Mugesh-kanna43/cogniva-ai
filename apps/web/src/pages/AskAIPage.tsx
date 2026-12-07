import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Check,
  Copy,
  FileText,
  MessageSquarePlus,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  UploadCloud,
} from 'lucide-react';
import { Badge, Card } from '../components/ui/Primitives';
import { useWorkspace } from '../context/WorkspaceContext';

export const AskAIPage: React.FC = () => {
  const {
    documents,
    collections,
    conversations,
    activeConversationId,
    setActiveConversationId,
    createNewConversation,
    addDocument,
    askQuestion,
    setMessageFeedback,
  } = useWorkspace();

  const location = useLocation();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const locationState = location.state as {
    initialPrompt?: string;
    focusCollection?: string;
  } | null;

  const [promptInput, setPromptInput] = useState('');
  const [focusCollection, setFocusCollection] = useState(
    locationState?.focusCollection ?? 'All Collections'
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);

  useEffect(() => {
    if (locationState?.initialPrompt) {
      setPromptInput(locationState.initialPrompt);
    }
    if (locationState?.focusCollection) {
      setFocusCollection(locationState.focusCollection);
    }
  }, [locationState?.initialPrompt, locationState?.focusCollection]);

  const activeConversation = useMemo(
    () =>
      conversations.find((c) => c.id === activeConversationId) ?? conversations[0],
    [conversations, activeConversationId]
  );

  const scopedDocs = useMemo(
    () =>
      focusCollection === 'All Collections'
        ? documents
        : documents.filter((d) => d.collection === focusCollection),
    [documents, focusCollection]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;
    askQuestion(promptInput, focusCollection);
    setPromptInput('');
  };

  const handleQuickUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const targetCollection =
      focusCollection === 'All Collections' ? collections[0] : focusCollection;
    const res = addDocument(files[0], targetCollection);
    setUploadMsg(res.ok ? `Added ${files[0].name}` : res.error ?? 'Upload failed');
    setTimeout(() => setUploadMsg(null), 2500);
  };

  const handleCopy = async (messageId: string, text: string, points?: string[]) => {
    const fullText = points?.length ? `${text}\n\n• ${points.join('\n• ')}` : text;
    try {
      await navigator.clipboard?.writeText(fullText);
    } catch {
      // Clipboard unavailable in test/HTTP context
    }
    setCopiedId(messageId);
    setTimeout(() => setCopiedId((prev) => (prev === messageId ? null : prev)), 1800);
  };

  return (
    /* Reference Image 2 Inspired: Clean Split Knowledge Context + AI Assistant */
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left Pane: Upload & Active Knowledge Context (4 cols) */}
      <Card className="flex h-fit flex-col gap-4 p-5 lg:col-span-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-cogniva-text">Upload Knowledge</h2>
          <select
            aria-label="Focus collection"
            value={focusCollection}
            onChange={(e) => setFocusCollection(e.target.value)}
            className="rounded-lg border border-cogniva-border bg-cogniva-cardAlt px-2.5 py-1 text-xs text-cogniva-text focus:border-cogniva-primary focus:outline-none"
          >
            <option value="All Collections" className="bg-cogniva-card">
              All Collections
            </option>
            {collections.map((col) => (
              <option key={col} value={col} className="bg-cogniva-card">
                {col}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-cogniva-border bg-cogniva-cardAlt/60 px-4 py-6 text-center transition hover:border-cogniva-primary/60"
        >
          <UploadCloud className="h-5 w-5 text-cogniva-muted" />
          <span className="mt-2 text-xs font-medium text-cogniva-text">
            Click to upload document
          </span>
          <span className="mt-0.5 text-[11px] text-cogniva-subtle">
            PDF, DOCX, or TXT (max 25 MB)
          </span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={(e) => {
            handleQuickUpload(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
          aria-label="Upload file for AI chat"
        />

        {uploadMsg && (
          <p className="text-xs font-medium text-cogniva-primary dark:text-cogniva-secondary">
            {uploadMsg}
          </p>
        )}

        <div>
          <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-cogniva-subtle">
            <span>Indexed Files ({scopedDocs.length})</span>
            <span>Status</span>
          </div>
          <div className="divide-y divide-cogniva-border">
            {scopedDocs.slice(0, 6).map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-2 py-2.5 text-xs"
              >
                <span className="flex min-w-0 items-center gap-2 font-medium text-cogniva-text">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-cogniva-primary dark:text-cogniva-secondary" />
                  <span className="truncate">{doc.name}</span>
                </span>
                <Badge tone={doc.status === 'Indexed' ? 'success' : 'warning'}>
                  {doc.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Right Pane: AI Assistant Chat & Inline Citations (8 cols) */}
      <Card className="flex min-h-[560px] flex-col justify-between overflow-hidden lg:col-span-8">
        {/* Assistant Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cogniva-border px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cogniva-primary text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-cogniva-text">AI Assistant</h2>
              <p className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Grounded RAG Ready
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Conversation history"
              value={activeConversation?.id ?? ''}
              onChange={(e) => setActiveConversationId(e.target.value)}
              className="max-w-[200px] truncate rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-3 py-1.5 text-xs text-cogniva-text focus:border-cogniva-primary focus:outline-none"
            >
              {conversations.map((conv) => (
                <option key={conv.id} value={conv.id} className="bg-cogniva-card">
                  {conv.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => createNewConversation(focusCollection)}
              className="inline-flex items-center gap-1 rounded-xl border border-cogniva-border bg-cogniva-card px-3 py-1.5 text-xs font-medium text-cogniva-text hover:bg-cogniva-cardAlt"
            >
              <MessageSquarePlus className="h-3.5 w-3.5 text-cogniva-primary dark:text-cogniva-secondary" />
              New
            </button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {!activeConversation || activeConversation.messages.length === 0 ? (
            <div className="py-14 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-cogniva-primary dark:text-cogniva-secondary" />
              <p className="mt-3 text-sm font-semibold text-cogniva-text">
                Ask anything about your documents
              </p>
              <p className="mt-1 text-xs text-cogniva-muted">
                Every response cites exact filenames and page numbers.
              </p>
            </div>
          ) : (
            activeConversation.messages.map((msg) =>
              msg.role === 'user' ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-lg rounded-2xl bg-slate-900 px-4 py-2.5 text-sm text-white dark:bg-cogniva-primary">
                    {msg.content}
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="space-y-3">
                  <div className="rounded-2xl border border-cogniva-border bg-cogniva-cardAlt p-4 sm:p-5">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-cogniva-text">
                        AI Answer
                      </span>
                      {msg.isGroundedMatch === false ? (
                        <Badge tone="warning">No Grounded Match</Badge>
                      ) : (
                        <Badge tone="success">{msg.confidence ?? 90}% confidence</Badge>
                      )}
                    </div>

                    <p className="text-sm leading-relaxed text-cogniva-text">{msg.content}</p>

                    {msg.keyPoints && msg.keyPoints.length > 0 && (
                      <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-cogniva-muted">
                        {msg.keyPoints.map((point) => (
                          <li key={point} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cogniva-primary dark:bg-cogniva-secondary" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Inline Citations */}
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-4 border-t border-cogniva-border pt-3">
                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-cogniva-subtle">
                          Sources
                        </h3>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {msg.citations.map((cit, idx) => (
                            <span
                              key={cit.id}
                              title={cit.excerpt}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-cogniva-border bg-cogniva-card px-2.5 py-1 text-[11px] text-cogniva-text"
                            >
                              <span className="font-semibold text-cogniva-primary dark:text-cogniva-secondary">
                                [{idx + 1}]
                              </span>
                              {cit.documentName} &bull; Page {cit.pageNumber}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Minimal Action Buttons */}
                    <div className="mt-3 flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.content, msg.keyPoints)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-cogniva-muted hover:bg-cogniva-card hover:text-cogniva-text"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-500" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copy
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          activeConversation &&
                          setMessageFeedback(activeConversation.id, msg.id, 'up')
                        }
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] ${
                          msg.feedback === 'up'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'text-cogniva-muted hover:bg-cogniva-card'
                        }`}
                      >
                        <ThumbsUp className="h-3 w-3" />
                        Helpful
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          activeConversation &&
                          setMessageFeedback(activeConversation.id, msg.id, 'down')
                        }
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] ${
                          msg.feedback === 'down'
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                            : 'text-cogniva-muted hover:bg-cogniva-card'
                        }`}
                      >
                        <ThumbsDown className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            )
          )}
        </div>

        {/* Bottom Prompt Bar (Reference Image 2 Style) */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-cogniva-border bg-cogniva-card p-4"
        >
          <div className="flex items-center gap-2 rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-3 py-2 focus-within:border-cogniva-primary">
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="Ask a question about your uploaded documents..."
              className="flex-1 bg-transparent text-sm text-cogniva-text placeholder:text-cogniva-subtle focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send question"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white transition hover:bg-cogniva-primary dark:bg-cogniva-primary dark:hover:bg-cogniva-primaryHover"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 text-center text-[10px] text-cogniva-subtle">
            Answers are grounded in your documents. Verify citations above.
          </p>
        </form>
      </Card>
    </div>
  );
};
