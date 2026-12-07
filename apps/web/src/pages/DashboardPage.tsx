import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  FileText,
  FolderKanban,
  MessageSquareText,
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
  'Remote work & data retention rules',
  'Hybrid search vs. cross-encoder latency',
  'Customer onboarding SLA targets',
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
    <div className="space-y-8">
      {/* Sleek Command Search Bar */}
      <Card className="p-4 sm:p-5">
        <form onSubmit={handleQuickAsk} className="space-y-3">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Sparkles className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cogniva-secondary" />
              <input
                type="text"
                value={quickQuestion}
                onChange={(e) => setQuickQuestion(e.target.value)}
                placeholder="Ask a question across your knowledge base..."
                className="w-full rounded-xl border border-white/[0.08] bg-cogniva-bg/70 py-2.5 pl-10 pr-4 text-sm text-cogniva-text placeholder:text-cogniva-subtle focus:border-cogniva-primary focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/documents')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-cogniva-text transition hover:bg-white/[0.06]"
              >
                <Upload className="h-3.5 w-3.5 text-cogniva-secondary" />
                Upload
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-cogniva-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-cogniva-primaryHover"
              >
                Ask AI
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-cogniva-subtle">
            <span>Try:</span>
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => navigate('/chat', { state: { initialPrompt: prompt } })}
                className="rounded-lg px-2 py-1 text-cogniva-muted transition hover:bg-white/[0.05] hover:text-cogniva-text"
              >
                {prompt}
              </button>
            ))}
          </div>
        </form>
      </Card>

      {/* Clean KPI Grid */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Workspace metrics">
        <StatCard
          label="Total Documents"
          value={documents.length}
          hint="PDF, DOCX & TXT"
          icon={BookOpen}
          accent="primary"
        />
        <StatCard
          label="Questions Asked"
          value={conversations.reduce(
            (sum, c) => sum + c.messages.filter((m) => m.role === 'user').length,
            0
          )}
          hint="Citation-backed queries"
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
        <Card className="p-6 lg:col-span-2">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-cogniva-text">
                Document &amp; Query Activity
              </h2>
              <p className="mt-0.5 text-xs text-cogniva-muted">
                7-day workspace preview
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-cogniva-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-cogniva-primary" />
                Questions
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-cogniva-success" />
                Uploads
              </span>
            </div>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height={240} minWidth={240}>
              <AreaChart data={PREVIEW_ACTIVITY} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="queriesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8955E9" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#8955E9" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="uploadsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#42C995" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#42C995" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" stroke="#73708A" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#73708A" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#141421',
                    borderColor: 'rgba(255,255,255,0.1)',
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

        {/* Clean Hairline System Health */}
        <Card className="p-6">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-cogniva-text">AI System Health</h2>
            <p className="mt-0.5 text-xs text-cogniva-muted">
              Current stack readiness
            </p>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {SYSTEM_HEALTH_COMPONENTS.map((comp) => (
              <div key={comp.name} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-cogniva-text">{comp.name}</p>
                  <p className="mt-0.5 truncate text-[11px] text-cogniva-subtle">{comp.detail}</p>
                </div>
                <Badge tone={comp.status === 'Ready' ? 'success' : 'neutral'}>
                  {comp.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Clean Hairline Lists: Recent Documents & Recent Conversations */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-cogniva-text">Recent Documents</h2>
            <button
              type="button"
              onClick={() => navigate('/documents')}
              className="inline-flex items-center gap-1 text-xs font-medium text-cogniva-secondary hover:underline"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {documents.slice(0, 4).map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] font-medium text-cogniva-secondary">
                      {doc.fileType}
                    </span>
                    <p className="truncate text-sm font-medium text-cogniva-text">{doc.name}</p>
                  </div>
                  <p className="mt-0.5 text-xs text-cogniva-subtle">
                    {doc.collection} &bull; {doc.pages} pages &bull; {doc.uploadedAt}
                  </p>
                </div>
                <Badge tone={doc.status === 'Indexed' ? 'success' : 'warning'}>
                  {doc.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-cogniva-text">Recent Conversations</h2>
            <button
              type="button"
              onClick={() => navigate('/chat')}
              className="inline-flex items-center gap-1 text-xs font-medium text-cogniva-secondary hover:underline"
            >
              Open Ask AI <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {conversations.slice(0, 4).map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => {
                  setActiveConversationId(conv.id);
                  navigate('/chat');
                }}
                className="flex w-full items-center justify-between gap-3 py-3 text-left transition first:pt-1 last:pb-0 hover:text-cogniva-secondary"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-cogniva-text">{conv.title}</p>
                  <p className="mt-0.5 text-xs text-cogniva-subtle">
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
