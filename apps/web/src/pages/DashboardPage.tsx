import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  FolderKanban,
  MessageSquareText,
  ShieldCheck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
} from 'recharts';
import { Badge, Card, StatCard } from '../components/ui/Primitives';
import { useWorkspace } from '../context/WorkspaceContext';
import { PREVIEW_ACTIVITY } from '../data/previewData';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { documents, collections, conversations, setActiveConversationId } = useWorkspace();

  const indexedCount = documents.filter((d) => d.status === 'Indexed').length;
  const healthPct =
    documents.length > 0 ? Math.round((indexedCount / documents.length) * 100) : 100;
  const totalQuestions = conversations.reduce(
    (sum, c) => sum + c.messages.filter((m) => m.role === 'user').length,
    0
  );

  return (
    <div className="space-y-6">
      {/* Page Intro */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-cogniva-text">
            Knowledge Command Center
          </h2>
          <p className="text-xs text-cogniva-muted">
            Organize documents, monitor indexing health, and query your knowledge base.
          </p>
        </div>
      </div>

      {/* 4 Clean KPI Cards (Reference Image 1 Style) */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Workspace metrics">
        <StatCard
          label="Total Documents"
          value={documents.length}
          hint="PDF, DOCX & TXT files"
          icon={BookOpen}
          accent="primary"
        />
        <StatCard
          label="Active Collections"
          value={collections.length}
          hint="Organized folders"
          icon={FolderKanban}
          accent="secondary"
        />
        <StatCard
          label="Questions Asked"
          value={totalQuestions}
          hint="Grounded AI threads"
          icon={MessageSquareText}
          accent="warning"
        />
        <StatCard
          label="AI System Health"
          value={`${healthPct}%`}
          hint={`${indexedCount} of ${documents.length} indexed`}
          icon={ShieldCheck}
          accent="success"
        />
      </section>

      {/* Main Content Grid: Clean Document Table + Health & Activity Rail */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Recent Documents Table */}
        <Card className="overflow-hidden xl:col-span-2">
          <div className="flex items-center justify-between border-b border-cogniva-border px-5 py-4">
            <h3 className="text-sm font-semibold text-cogniva-text">
              Recent Knowledge Files
            </h3>
            <button
              type="button"
              onClick={() => navigate('/documents')}
              className="inline-flex items-center gap-1 text-xs font-medium text-cogniva-primary hover:underline dark:text-cogniva-secondary"
            >
              Open Knowledge Base
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-cogniva-border bg-cogniva-cardAlt text-[11px] font-medium text-cogniva-subtle">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Collection</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Size</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cogniva-border">
                {documents.slice(0, 6).map((doc) => (
                  <tr
                    key={doc.id}
                    onClick={() => navigate('/documents')}
                    className="cursor-pointer transition hover:bg-cogniva-cardAlt/80"
                  >
                    <td className="px-5 py-3.5 font-medium text-cogniva-text">
                      <span className="line-clamp-1">{doc.name}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-md bg-cogniva-cardAlt px-2 py-0.5 font-mono text-[10px] font-semibold text-cogniva-muted">
                        {doc.fileType}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-cogniva-muted">{doc.collection}</td>
                    <td className="px-4 py-3.5">
                      <Badge tone={doc.status === 'Indexed' ? 'success' : 'warning'}>
                        {doc.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-cogniva-muted">
                      {doc.sizeLabel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Right Rail: Activity Sparkline + Recent Conversations */}
        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-cogniva-text">Query Activity</h3>
                <p className="mt-0.5 text-xs text-cogniva-muted">Last 7 days</p>
              </div>
              <Badge tone="success">Active</Badge>
            </div>
            <div className="mt-4 h-24 w-full">
              <ResponsiveContainer width="100%" height={96} minWidth={180}>
                <AreaChart data={PREVIEW_ACTIVITY}>
                  <defs>
                    <linearGradient id="dashSpark" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="queries"
                    stroke="#4F46E5"
                    strokeWidth={2}
                    fill="url(#dashSpark)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-cogniva-text">Recent AI Threads</h3>
              <button
                type="button"
                onClick={() => navigate('/chat')}
                className="text-xs font-medium text-cogniva-primary hover:underline dark:text-cogniva-secondary"
              >
                Ask AI
              </button>
            </div>
            <div className="divide-y divide-cogniva-border">
              {conversations.slice(0, 3).map((conv) => (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => {
                    setActiveConversationId(conv.id);
                    navigate('/chat');
                  }}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left transition first:pt-1 last:pb-0 hover:opacity-80"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-cogniva-text">
                      {conv.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-cogniva-subtle">
                      {conv.collection} &bull; {conv.citationsCount} sources
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-cogniva-success">
                    {conv.confidence}%
                  </span>
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
