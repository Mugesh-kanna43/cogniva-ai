import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Check,
  Clock,
  Copy,
  FileText,
  Layers,
  MessageSquarePlus,
  Paperclip,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { Badge, Card } from '../components/ui/Primitives';
import { useWorkspace } from '../context/WorkspaceContext';

const SUGGESTED_QUESTIONS = [
  'What are our data retention and remote work rules?',
  'How much does hybrid search improve recall?',
  'What are the onboarding SLA targets?',
  'What rate limits apply to /api/v1 endpoints?',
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
      {/* Top Ask AI Composer — Inspired by Desktop Knowledge Search Reference */}
      <Card className="border-cogniva-primary/35 bg-gradient-to-br from-cogniva-card via-cogniva-card to-cogniva-cardAlt p-5">
        <form onSubmit={handleSubmit} className="space-y-3.5">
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
            className="w-full resize-none rounded-xl border border-cogniva-border bg-cogniva-bg/70 px-4 py-3 text-sm text-cogniva-text placeholder:text-cogniva-subtle focus:border-cogniva-primary focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-xl border border-cogniva-border bg-cogniva-bg/60 px-3 py-1.5 text-xs text-cogniva-muted">
                <Sparkles className="h-3.5 w-3.5 text-cogniva-secondary" />
                <span>Focus:</span>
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-cogniva-border bg-cogniva-bg/60 px-3 py-1.5 text-xs font-medium text-cogniva-muted transition hover:border-cogniva-secondary/40 hover:text-cogniva-text"
              >
                <Paperclip className="h-3.5 w-3.5 text-cogniva-secondary" />
                Manage Docs
              </button>

              <button
                type="button"
                onClick={() => {
                  createNewConversation(focusCollection);
                  setSelectedCitationId(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cogniva-border bg-cogniva-bg/60 px-3 py-1.5 text-xs font-medium text-cogniva-muted transition hover:border-cogniva-secondary/40 hover:text-cogniva-text"
              >
                <MessageSquarePlus className="h-3.5 w-3.5 text-cogniva-secondary" />
                New Chat
              </button>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-cogniva-primary px-5 py-2 text-xs font-semibold text-white shadow-glow transition hover:bg-cogniva-primaryHover"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ask AI
            </button>
          </div>
        </form>

        {/* Suggested Questions */}
        <div className="mt-4 border-t border-cogniva-border pt-3.5">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-cogniva-subtle">
            Suggested questions
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSuggestedClick(q)}
                className="rounded-lg border border-cogniva-border bg-cogniva-bg/50 px-3 py-1.5 text-left text-xs text-cogniva-muted transition hover:border-cogniva-secondary/40 hover:text-cogniva-text"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Conversation History Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="shrink-0 text-xs font-medium text-cogniva-muted">History:</span>
        {conversations.map((conv) => (
          <button
            key={conv.id}
            type="button"
            onClick={() => {
              setActiveConversationId(conv.id);
              setSelectedCitationId(null);
            }}
            className={`max-w-[260px] shrink-0 truncate rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              conv.id === activeConversation?.id
                ? 'border-cogniva-primary/50 bg-cogniva-primary/15 text-cogniva-text'
                : 'border-cogniva-border bg-cogniva-card text-cogniva-muted hover:text-cogniva-text'
            }`}
          >
            {conv.title}
          </button>
        ))}
      </div>

      {/* Main Answer Thread + Right-Hand Sources Panel */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Conversation Thread */}
        <div className="space-y-4 xl:col-span-2">
          {!activeConversation || activeConversation.messages.length === 0 ? (
            <Card className="p-8 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-cogniva-secondary" />
              <h2 className="mt-3 text-base font-semibold text-cogniva-text">
                Start a Grounded Knowledge Conversation
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-cogniva-muted">
                Ask a question above or click a suggested prompt. Cogniva AI displays retrieved
                evidence, document names, and page citations alongside every answer.
              </p>
            </Card>
          ) : (
            activeConversation.messages.map((msg) =>
              msg.role === 'user' ? (
                <Card
                  key={msg.id}
                  className="border-cogniva-border bg-cogniva-cardAlt/60 px-5 py-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-cogniva-text">{msg.content}</span>
                    <span className="shrink-0 text-[11px] text-cogniva-subtle">
                      {msg.timestamp}
                    </span>
                  </div>
                </Card>
              ) : (
                <Card key={msg.id} className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cogniva-primary/20 text-cogniva-secondary">
                        <Sparkles className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-cogniva-text">AI Answer</p>
                        <p className="text-[11px] text-cogniva-muted">
                          {msg.timestamp}
                          {msg.responseTimeSec !== undefined && ` • ${msg.responseTimeSec}s`}
                        </p>
                      </div>
                    </div>

                    {msg.isGroundedMatch === false ? (
                      <Badge tone="warning">No Grounded Match</Badge>
                    ) : (
                      <Badge tone="success">
                        High confidence &bull; {msg.confidence ?? 90}%
                      </Badge>
                    )}
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-cogniva-text">{msg.content}</p>

                  {msg.keyPoints && msg.keyPoints.length > 0 && (
                    <div className="mt-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-cogniva-secondary">
                        Key points
                      </h3>
                      <ul className="mt-2 space-y-1.5 text-sm text-cogniva-muted">
                        {msg.keyPoints.map((point) => (
                          <li key={point} className="flex items-start gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cogniva-secondary" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {msg.relatedDocs && msg.relatedDocs.length > 0 && (
                    <div className="mt-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-cogniva-muted">
                        Referenced documents
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {msg.relatedDocs.map((docName) => (
                          <button
                            key={docName}
                            type="button"
                            onClick={() => navigate('/documents')}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-cogniva-border bg-cogniva-bg/60 px-2.5 py-1 text-xs text-cogniva-secondary hover:border-cogniva-secondary/40"
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            {docName}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Bar */}
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-cogniva-border pt-3.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.content, msg.keyPoints)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-cogniva-border bg-cogniva-cardAlt px-2.5 py-1.5 text-xs text-cogniva-muted hover:text-cogniva-text"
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
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                        msg.feedback === 'up'
                          ? 'border-cogniva-success/50 bg-cogniva-success/15 text-cogniva-success'
                          : 'border-cogniva-border bg-cogniva-cardAlt text-cogniva-muted hover:text-cogniva-text'
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      Good answer
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        activeConversation &&
                        setMessageFeedback(activeConversation.id, msg.id, 'down')
                      }
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                        msg.feedback === 'down'
                          ? 'border-cogniva-error/50 bg-cogniva-error/15 text-cogniva-error'
                          : 'border-cogniva-border bg-cogniva-cardAlt text-cogniva-muted hover:text-cogniva-text'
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

          {/* Follow-up Questions */}
          {activeConversation && activeConversation.followUps.length > 0 && (
            <Card className="p-4">
              <p className="mb-2.5 text-xs font-medium text-cogniva-muted">
                Follow-up questions
              </p>
              <div className="flex flex-wrap gap-2">
                {activeConversation.followUps.map((fq) => (
                  <button
                    key={fq}
                    type="button"
                    onClick={() => handleSuggestedClick(fq)}
                    className="rounded-xl border border-cogniva-border bg-cogniva-cardAlt/70 px-3 py-2 text-left text-xs text-cogniva-text transition hover:border-cogniva-secondary/40"
                  >
                    {fq}
                  </button>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Right-Hand Sources & Metrics Panel (Reference Image 3) */}
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2.5">
            <Card className="p-3.5">
              <div className="flex items-center justify-between text-[11px] text-cogniva-muted">
                <span>Response</span>
                <Clock className="h-3.5 w-3.5 text-cogniva-secondary" />
              </div>
              <p className="mt-1.5 text-lg font-semibold text-cogniva-text">
                {latestAssistantMessage?.responseTimeSec ?? 0}s
              </p>
            </Card>

            <Card className="p-3.5">
              <div className="flex items-center justify-between text-[11px] text-cogniva-muted">
                <span>Sources</span>
                <Layers className="h-3.5 w-3.5 text-cogniva-secondary" />
              </div>
              <p className="mt-1.5 text-lg font-semibold text-cogniva-text">
                {activeCitations.length}
              </p>
            </Card>

            <Card className="p-3.5">
              <div className="flex items-center justify-between text-[11px] text-cogniva-muted">
                <span>Confidence</span>
                <ShieldCheck className="h-3.5 w-3.5 text-cogniva-success" />
              </div>
              <p className="mt-1.5 text-lg font-semibold text-cogniva-text">
                {latestAssistantMessage?.confidence ?? 0}%
              </p>
            </Card>
          </div>

          <Card className="p-5">
            <div className="mb-3.5 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-cogniva-text">Sources</h2>
              <Badge tone="neutral">{activeCitations.length} cited</Badge>
            </div>

            {activeCitations.length === 0 ? (
              <div className="rounded-xl border border-cogniva-border bg-cogniva-bg/50 p-5 text-center">
                <FileText className="mx-auto h-6 w-6 text-cogniva-subtle" />
                <p className="mt-2 text-xs text-cogniva-muted">
                  No document passages cited for the current reply.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeCitations.map((cit, index) => {
                  const isFocused = selectedCitationId === cit.id;
                  return (
                    <button
                      key={cit.id}
                      type="button"
                      onClick={() =>
                        setSelectedCitationId((prev) => (prev === cit.id ? null : cit.id))
                      }
                      className={`w-full rounded-xl border p-3.5 text-left transition ${
                        isFocused
                          ? 'border-cogniva-primary bg-cogniva-primary/10'
                          : 'border-cogniva-border bg-cogniva-cardAlt/60 hover:border-cogniva-secondary/40'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-cogniva-bg text-[11px] font-semibold text-cogniva-secondary">
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <p className="truncate text-xs font-semibold text-cogniva-text">
                              {cit.documentName}
                            </p>
                            <span className="font-mono text-[10px] text-cogniva-success">
                              {Math.round(cit.score * 100)}%
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-cogniva-muted">
                            {cit.collection} &bull; Page {cit.pageNumber}
                          </p>
                          <p
                            className={`mt-2 text-xs leading-relaxed text-cogniva-muted ${
                              isFocused ? '' : 'line-clamp-3'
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
          </Card>
        </div>
      </div>
    </div>
  );
};
