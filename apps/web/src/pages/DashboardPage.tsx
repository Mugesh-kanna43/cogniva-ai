import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  FileText,
  FolderKanban,
  MessageSquareText,
  Paperclip,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Card, StatCard } from '../components/ui/Primitives';
import { useWorkspace } from '../context/WorkspaceContext';
import {
  PREVIEW_ACTIVITY,
  SYSTEM_HEALTH_COMPONENTS,
} from '../data/previewData';

const QUICK_PROMPTS = [
  'What is our remote work and data retention policy?',
  'Summarize key benchmarks in RAG Architecture 2026',
  'Compare security requirements vs. onboarding SLA',
];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    documents,
    collections,
    conversations,
    researchReports,
    setActiveConversationId,
  } = useWorkspace();
  const [quickQuestion, setQuickQuestion] = useState('');

  const handleQuickAsk = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/chat', { state: { initialPrompt: quickQuestion.trim() } });
  };

  return (
    <div className="space-y-6">
      {/* Quick Ask Bar — Inspired by Reference Desktop Knowledge Search */}
      <Card className="border-cogniva-primary/30 bg-gradient-to-br from-cogniva-card via-cogniva-card to-cogniva-cardAlt p-5">
        <form onSubmit={handleQuickAsk} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cogniva-secondary">
              <Sparkles className="h-3.5 w-3.5" />
              Quick Knowledge Query
            </span>
            <Badge tone="neutral">Preview Workspace</Badge>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={quickQuestion}
              onChange={(e) => setQuickQuestion(e.target.value)}
              placeholder="Ask a question across your uploaded documents..."
              className="flex-1 rounded-xl border border-cogniva-border bg-cogniva-bg/70 px-4 py-3 text-sm text-cogniva-text placeholder:text-cogniva-subtle focus:border-cogniva-primary focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/documents')}
                className="inline-flex items-center gap-2 rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-4 py-3 text-sm font-medium text-cogniva-text transition hover:border-cogniva-secondary/40"
              >
                <Paperclip className="h-4 w-4 text-cogniva-secondary" />
                Upload
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-cogniva-primary px-5 py-3 text-sm font-semibold text-white shadow-glow transition hover:bg-cogniva-primaryHover"
              >
                <Sparkles className="h-4 w-4" />
                Ask AI
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => navigate('/chat', { state: { initialPrompt: prompt } })}
                className="rounded-lg border border-cogniva-border bg-cogniva-bg/50 px-3 py-1.5 text-left text-xs text-cogniva-muted transition hover:border-cogniva-secondary/40 hover:text-cogniva-text"
              >
                {prompt}
              </button>
            ))}
          </div>
        </form>
      </Card>

      {/* KPI Grid */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Workspace metrics">
        <StatCard
          label="Total Documents"
          value={documents.length}
          hint="PDF, DOCX & TXT indexed"
          icon={BookOpen}
          accent="primary"
        />
        <StatCard
          label="Questions Asked"
          value={conversations.reduce(
            (sum, c) => sum + c.messages.filter((m) => m.role === 'user').length,
            0
          )}
          hint="Grounded with citations"
          icon={MessageSquareText}
          accent="success"
        />
        <StatCard
          label="Active Collections"
          value={collections.length}
          hint="Scoped knowledge spaces"
          icon={FolderKanban}
          accent="secondary"
        />
        <StatCard
          label="Research Reports"
          value={researchReports.length}
          hint="Multi-document synthesis"
          icon={FileText}
          accent="warning"
        />
      </section>

      {/* Activity Chart + System Health */}
      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-cogniva-text">
                Document &amp; Query Activity
              </h2>
              <p className="text-xs text-cogniva-muted">
                7-day preview of workspace questions and uploaded files
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-cogniva-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-cogniva-primary" />
                Questions
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-cogniva-success" />
                Uploads
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height={256} minWidth={240}>
              <AreaChart data={PREVIEW_ACTIVITY} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="queriesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8955E9" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#8955E9" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="uploadsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#42C995" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#42C995" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#25243A" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" stroke="#73708A" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#73708A" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#141421',
                    borderColor: '#25243A',
                    borderRadius: '12px',
                    color: '#F5F3FF',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="queries"
                  stroke="#8955E9"
                  strokeWidth={2}
                  fill="url(#queriesFill)"
                />
                <Area
                  type="monotone"
                  dataKey="uploads"
                  stroke="#42C995"
                  strokeWidth={2}
                  fill="url(#uploadsFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* AI System Health */}
        <Card className="flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-cogniva-text">AI System Health</h2>
              <Activity className="h-4 w-4 text-cogniva-secondary" />
            </div>
            <p className="mt-1 text-xs text-cogniva-muted">
              Honest build status across Phase 1–6 layers
            </p>

            <div className="mt-4 space-y-3">
              {SYSTEM_HEALTH_COMPONENTS.map((comp) => (
                <div
                  key={comp.name}
                  className="flex items-start justify-between gap-3 rounded-xl border border-cogniva-border bg-cogniva-cardAlt/60 p-3"
                >
                  <div>
                    <p className="text-xs font-medium text-cogniva-text">{comp.name}</p>
                    <p className="mt-0.5 text-[11px] text-cogniva-muted">{comp.detail}</p>
                  </div>
                  <Badge tone={comp.status === 'Ready' ? 'success' : 'neutral'}>
                    {comp.status}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => navigate('/documents')}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-cogniva-border bg-cogniva-cardAlt py-2 text-xs font-medium text-cogniva-text hover:border-cogniva-secondary/40"
            >
              <Upload className="h-3.5 w-3.5 text-cogniva-secondary" />
              Quick Upload
            </button>
            <button
              type="button"
              onClick={() => navigate('/chat')}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-cogniva-primary/20 py-2 text-xs font-semibold text-cogniva-secondary hover:bg-cogniva-primary/30"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ask AI
            </button>
          </div>
        </Card>
      </section>

      {/* Recent Documents & Recent Conversations */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Recent Documents */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-cogniva-text">Recent Documents</h2>
              <p className="text-xs text-cogniva-muted">Latest files in this workspace</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/documents')}
              className="inline-flex items-center gap-1 text-xs font-medium text-cogniva-secondary hover:underline"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {documents.slice(0, 4).map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-cogniva-border bg-cogniva-cardAlt/50 px-3.5 py-3 transition hover:border-cogniva-secondary/35"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-cogniva-primary/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cogniva-secondary">
                      {doc.fileType}
                    </span>
                    <p className="truncate text-sm font-medium text-cogniva-text">{doc.name}</p>
                  </div>
                  <p className="mt-1 text-xs text-cogniva-muted">
                    {doc.collection} &bull; {doc.pages} pages &bull; {doc.sizeLabel} &bull;{' '}
                    {doc.uploadedAt}
                  </p>
                </div>
                <Badge tone={doc.status === 'Indexed' ? 'success' : 'warning'}>
                  {doc.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Conversations */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-cogniva-text">Recent Conversations</h2>
              <p className="text-xs text-cogniva-muted">Citation-backed threads</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/chat')}
              className="inline-flex items-center gap-1 text-xs font-medium text-cogniva-secondary hover:underline"
            >
              Open AI Chat <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {conversations.slice(0, 4).map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => {
                  setActiveConversationId(conv.id);
                  navigate('/chat');
                }}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-cogniva-border bg-cogniva-cardAlt/50 px-3.5 py-3 text-left transition hover:border-cogniva-secondary/40"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-cogniva-text">{conv.title}</p>
                  <p className="mt-1 text-xs text-cogniva-muted">
                    {conv.collection} &bull; {conv.citationsCount} sources &bull; {conv.updatedAt}
                  </p>
                </div>
                <Badge tone="success">{conv.confidence}%</Badge>
              </button>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
};
