import React, { useMemo } from 'react';
import { Activity, Clock, FileCheck2, Gauge } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Card, StatCard } from '../components/ui/Primitives';
import { useWorkspace } from '../context/WorkspaceContext';
import { PREVIEW_ACTIVITY } from '../data/previewData';

export const AnalyticsPage: React.FC = () => {
  const { documents, collections, conversations } = useWorkspace();

  const fileTypeBreakdown = useMemo(() => {
    const counts = { PDF: 0, DOCX: 0, TXT: 0 };
    documents.forEach((doc) => {
      counts[doc.fileType] += 1;
    });
    return [
      { type: 'PDF', count: counts.PDF },
      { type: 'DOCX', count: counts.DOCX },
      { type: 'TXT', count: counts.TXT },
    ];
  }, [documents]);

  const topCollections = useMemo(
    () =>
      collections
        .map((col) => ({
          name: col,
          docs: documents.filter((d) => d.collection === col).length,
          chats: conversations.filter((c) => c.collection === col).length,
        }))
        .sort((a, b) => b.docs - a.docs),
    [collections, documents, conversations]
  );

  const indexedCount = documents.filter((d) => d.status === 'Indexed').length;
  const indexingSuccessRate =
    documents.length > 0 ? Math.round((indexedCount / documents.length) * 100) : 100;

  return (
    <div className="space-y-8">
      {/* Metrics Row */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Avg AI Latency"
          value="1.37s"
          hint="Target < 2.0s on 4GB VRAM"
          icon={Clock}
          accent="primary"
        />
        <StatCard
          label="Retrieval Top-5 Recall"
          value="89%"
          hint="Hybrid semantic + BM25 goal"
          icon={Gauge}
          accent="success"
        />
        <StatCard
          label="Indexed Readiness"
          value={`${indexingSuccessRate}%`}
          hint={`${indexedCount} of ${documents.length} documents`}
          icon={FileCheck2}
          accent="secondary"
        />
        <StatCard
          label="Active Threads"
          value={conversations.length}
          hint="Citation-tracked sessions"
          icon={Activity}
          accent="warning"
        />
      </section>

      {/* Charts Grid */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-cogniva-text">
                AI Response Latency (ms)
              </h2>
              <p className="mt-0.5 text-xs text-cogniva-muted">
                7-day retrieval &amp; generation benchmark preview
              </p>
            </div>
            <Badge tone="neutral">Preview</Badge>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height={240} minWidth={240}>
              <LineChart data={PREVIEW_ACTIVITY} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" stroke="#73708A" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#73708A" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '12px',
                    color: 'var(--text-primary)',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="avgLatencyMs"
                  stroke="#A78BFA"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#8955E9' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-cogniva-text">
              Documents by File Format
            </h2>
            <p className="mt-0.5 text-xs text-cogniva-muted">
              Current workspace breakdown across PDF, DOCX, and TXT
            </p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height={240} minWidth={240}>
              <BarChart data={fileTypeBreakdown} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="type" stroke="#73708A" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#73708A" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '12px',
                    color: 'var(--text-primary)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#8955E9" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </section>

      {/* Clean Collection Activity Table */}
      <Card className="p-6">
        <h2 className="text-sm font-semibold text-cogniva-text">
          Collection Activity Breakdown
        </h2>
        <div className="mt-4 divide-y divide-cogniva-border">
          {topCollections.map((col) => (
            <div
              key={col.name}
              className="flex items-center justify-between py-3 text-sm first:pt-1 last:pb-0"
            >
              <span className="font-medium text-cogniva-text">{col.name}</span>
              <div className="flex items-center gap-6 text-xs text-cogniva-muted">
                <span>{col.docs} docs</span>
                <span>{col.chats} threads</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
