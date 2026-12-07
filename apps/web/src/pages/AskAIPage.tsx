import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Check,
  Copy,
  FileText,
  History,
  MessageSquarePlus,
  Paperclip,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { Badge, Card } from '../components/ui/Primitives';
import { useWorkspace } from '../context/WorkspaceContext';

const SUGGESTED_QUESTIONS = [
  'Data retention & remote work rules',
  'Hybrid search vs. dense recall',
  'Customer onboarding SLA targets',
  '/api/v1 gateway rate limits',
];

export const AskAIPage: React.FC = () => {
  const {
    collections,
    conversations,
    activeConversationId,
    setActiveConversationId,
    createNewConversation,
    askQuestion,
    setMessageFeedback,
  } = useWorkspace();

  const location = useLocation();
  const navigate = useNavigate();
  const locationState = location.state as {
    initialPrompt?: string;
    focusCollection?: string;
  } | null;

  const [promptInput, setPromptInput] = useState('');
  const [focusCollection, setFocusCollection] = useState(
    locationState?.focusCollection ?? 'All Collections'
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedCitationId, setSelectedCitationId] = useState<string | null>(null);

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

  const latestAssistantMessage = useMemo(() => {
    if (!activeConversation) return undefined;
    return [...activeConversation.messages]
      .reverse()
      .find((m) => m.role === 'assistant');
  }, [activeConversation]);

  const activeCitations = latestAssistantMessage?.citations ?? [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;
    askQuestion(promptInput, focusCollection);
    setPromptInput('');
    setSelectedCitationId(null);
  };

  const handleSuggestedClick = (q: string) => {
    askQuestion(q, focusCollection);
    setSelectedCitationId(null);
  };

  const handleCopy = async (messageId: string, text: string, points?: string[]) => {
    const fullText = points?.length ? `${text}\n\n• ${points.join('\n• ')}` : text;
    try {
      await navigator.clipboard?.writeText(fullText);
    } catch {
      // Clipboard may be unavailable in non-HTTPS test environments
    }
    setCopiedId(messageId);
    setTimeout(() => setCopiedId((prev) => (prev === messageId ? null : prev)), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Compact Conversation Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-cogniva-subtle" />
          <select
            aria-label="Conversation history"
            value={activeConversation?.id ?? ''}
            onChange={(e) => {
              setActiveConversationId(e.target.value);
              setSelectedCitationId(null);
            }}
            className="max-w-xs truncate rounded-xl border border-white/[0.08] bg-cogniva-card px-3 py-1.5 text-xs font-medium text-cogniva-text focus:border-cogniva-primary focus:outline-none sm:max-w-md"
          >
            {conversations.map((conv) => (
              <option key={conv.id} value={conv.id} className="bg-cogniva-card">
                {conv.title}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            createNewConversation(focusCollection);
            setSelectedCitationId(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-cogniva-card px-3.5 py-1.5 text-xs font-medium text-cogniva-text transition hover:bg-white/[0.05]"
        >
          <MessageSquarePlus className="h-3.5 w-3.5 text-cogniva-secondary" />
          New Chat
        </button>
      </div>

      {/* Clean Prompt Composer */}
      <Card className="p-4 sm:p-5">
        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            rows={2}
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Ask a question about your uploaded documents... (Ctrl+Enter to send)"
            className="w-full resize-none rounded-xl border border-white/[0.08] bg-cogniva-bg/70 px-4 py-3 text-sm text-cogniva-text placeholder:text-cogniva-subtle focus:border-cogniva-primary focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs text-cogniva-muted">
                <Sparkles className="h-3.5 w-3.5 text-cogniva-secondary" />
                <select
                  aria-label="Focus collection"
                  value={focusCollection}
                  onChange={(e) => setFocusCollection(e.target.value)}
                  className="bg-transparent font-medium text-cogniva-text focus:outline-none"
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
                onClick={() => navigate('/documents')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-cogniva-muted transition hover:text-cogniva-text"
              >
                <Paperclip className="h-3.5 w-3.5 text-cogniva-secondary" />
                Attach Docs
              </button>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-cogniva-primary px-5 py-2 text-xs font-semibold text-white transition hover:bg-cogniva-primaryHover"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ask AI
            </button>
          </div>
        </form>
      </Card>

      {/* Main Split: Thread (2 cols) + Unified Sources Panel (1 col) */}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          {!activeConversation || activeConversation.messages.length === 0 ? (
            <Card className="p-8 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-cogniva-secondary" />
              <h2 className="mt-3 text-base font-semibold text-cogniva-text">
                Ask Anything Across Your Documents
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-cogniva-muted">
                Every answer is grounded in your uploaded workspace files with page-level
                citations on the right.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSuggestedClick(q)}
                    className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs text-cogniva-muted transition hover:border-cogniva-primary/40 hover:text-cogniva-text"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </Card>
          ) : (
            activeConversation.messages.map((msg) =>
              msg.role === 'user' ? (
                <div
                  key={msg.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.03] px-5 py-3.5"
                >
                  <span className="text-sm font-medium text-cogniva-text">{msg.content}</span>
                  <span className="shrink-0 text-[11px] text-cogniva-subtle">
                    {msg.timestamp}
                  </span>
                </div>
              ) : (
                <Card key={msg.id} className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cogniva-primary/15 text-cogniva-secondary">
                        <Sparkles className="h-3.5 w-3.5" />
                      </div>
                      <span className="text-sm font-semibold text-cogniva-text">AI Answer</span>
                      <span className="text-xs text-cogniva-subtle">
                        {msg.responseTimeSec !== undefined && `${msg.responseTimeSec}s`}
                      </span>
                    </div>

                    {msg.isGroundedMatch === false ? (
                      <Badge tone="warning">No Grounded Match</Badge>
                    ) : (
                      <Badge tone="success">
                        {msg.confidence ?? 90}% confidence
                      </Badge>
                    )}
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-cogniva-text">{msg.content}</p>

                  {msg.keyPoints && msg.keyPoints.length > 0 && (
                    <div className="mt-5">
                      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-cogniva-secondary">
                        Key points
                      </h3>
                      <ul className="mt-2 space-y-2 text-sm text-cogniva-muted">
                        {msg.keyPoints.map((point) => (
                          <li key={point} className="flex items-start gap-2.5">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cogniva-secondary" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {msg.relatedDocs && msg.relatedDocs.length > 0 && (
                    <div className="mt-5 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-cogniva-subtle">Sources:</span>
                      {msg.relatedDocs.map((docName) => (
                        <button
                          key={docName}
                          type="button"
                          onClick={() => navigate('/documents')}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.04] px-2.5 py-1 text-xs text-cogniva-secondary hover:bg-white/[0.08]"
                        >
                          <BookOpen className="h-3 w-3" />
                          {docName}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Minimal Action Bar */}
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.content, msg.keyPoints)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-cogniva-muted hover:bg-white/[0.05] hover:text-cogniva-text"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-cogniva-success" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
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
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs transition ${
                        msg.feedback === 'up'
                          ? 'bg-cogniva-success/15 text-cogniva-success'
                          : 'text-cogniva-muted hover:bg-white/[0.05] hover:text-cogniva-text'
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      Helpful
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        activeConversation &&
                        setMessageFeedback(activeConversation.id, msg.id, 'down')
                      }
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs transition ${
                        msg.feedback === 'down'
                          ? 'bg-cogniva-error/15 text-cogniva-error'
                          : 'text-cogniva-muted hover:bg-white/[0.05] hover:text-cogniva-text'
                      }`}
                    >
                      <ThumbsDown className="h-3.5 w-3.5" />
                      Not useful
                    </button>
                  </div>
                </Card>
              )
            )
          )}

          {/* Subtle Follow-Up Strip */}
          {activeConversation && activeConversation.followUps.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-cogniva-subtle">Follow-up:</span>
              {activeConversation.followUps.map((fq) => (
                <button
                  key={fq}
                  type="button"
                  onClick={() => handleSuggestedClick(fq)}
                  className="rounded-xl border border-white/[0.07] bg-cogniva-card/70 px-3 py-1.5 text-xs text-cogniva-muted transition hover:border-cogniva-primary/40 hover:text-cogniva-text"
                >
                  {fq}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Unified Right-Hand Sources Panel */}
        <Card className="h-fit overflow-hidden">
          <div className="grid grid-cols-3 divide-x divide-white/[0.06] border-b border-white/[0.06] bg-white/[0.02] text-center">
            <div className="p-3.5">
              <p className="text-[11px] text-cogniva-subtle">Response</p>
              <p className="mt-1 text-base font-semibold tabular-nums text-cogniva-text">
                {latestAssistantMessage?.responseTimeSec ?? 0}s
              </p>
            </div>
            <div className="p-3.5">
              <p className="text-[11px] text-cogniva-subtle">Sources</p>
              <p className="mt-1 text-base font-semibold tabular-nums text-cogniva-text">
                {activeCitations.length}
              </p>
            </div>
            <div className="p-3.5">
              <p className="text-[11px] text-cogniva-subtle">Confidence</p>
              <p className="mt-1 text-base font-semibold tabular-nums text-cogniva-success">
                {latestAssistantMessage?.confidence ?? 0}%
              </p>
            </div>
          </div>

          <div className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-cogniva-text">Sources</h2>
              <span className="text-xs text-cogniva-subtle">
                {activeCitations.length} cited
              </span>
            </div>

            {activeCitations.length === 0 ? (
              <div className="py-8 text-center">
                <FileText className="mx-auto h-6 w-6 text-cogniva-subtle" />
                <p className="mt-2 text-xs text-cogniva-muted">
                  No document passages cited for this reply.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {activeCitations.map((cit, index) => {
                  const isFocused = selectedCitationId === cit.id;
                  return (
                    <button
                      key={cit.id}
                      type="button"
                      onClick={() =>
                        setSelectedCitationId((prev) => (prev === cit.id ? null : cit.id))
                      }
                      className={`w-full py-3.5 text-left transition first:pt-1 last:pb-0 ${
                        isFocused ? 'text-cogniva-text' : 'hover:opacity-90'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/[0.06] text-[11px] font-semibold text-cogniva-secondary">
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-semibold text-cogniva-text">
                              {cit.documentName}
                            </p>
                            <span className="font-mono text-[11px] text-cogniva-success">
                              {Math.round(cit.score * 100)}%
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-cogniva-subtle">
                            {cit.collection} &bull; Page {cit.pageNumber}
                          </p>
                          <p
                            className={`mt-2 text-xs leading-relaxed text-cogniva-muted ${
                              isFocused ? '' : 'line-clamp-2'
                            }`}
                          >
                            &ldquo;{cit.excerpt}&rdquo;
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
