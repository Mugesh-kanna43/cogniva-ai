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
    <div className="space-y-6">
      {/* Preview Notice */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-cogniva-border bg-cogniva-card px-4 py-3 text-xs text-cogniva-muted">
        <span>
          Showing live workspace counts combined with Phase 1 benchmark preview telemetry.
        </span>
        <Badge tone="primary">Phase 1 Preview Telemetry</Badge>
      </div>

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
          hint={`${indexedCount} of ${documents.length} workspace docs`}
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
        <Card className="p-5">
          <h2 className="text-base font-semibold text-cogniva-text">
            AI Response Latency (ms)
          </h2>
          <p className="mt-0.5 text-xs text-cogniva-muted">
            7-day retrieval + generation latency preview
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height={256} minWidth={240}>
              <LineChart data={PREVIEW_ACTIVITY} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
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
                <Line
                  type="monotone"
                  dataKey="avgLatencyMs"
                  stroke="#A78BFA"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#8955E9' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-cogniva-text">
            Documents by File Format
          </h2>
          <p className="mt-0.5 text-xs text-cogniva-muted">
            Current distribution across PDF, DOCX, and TXT
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height={256} minWidth={240}>
              <BarChart data={fileTypeBreakdown} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#25243A" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="type" stroke="#73708A" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#73708A" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#141421',
                    borderColor: '#25243A',
                    borderRadius: '12px',
                    color: '#F5F3FF',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#8955E9" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </section>

      {/* Most-Used Collections */}
      <Card className="p-5">
        <h2 className="text-base font-semibold text-cogniva-text">
          Collection Activity Breakdown
        </h2>
        <p className="mt-0.5 text-xs text-cogniva-muted">
          Documents and AI threads per collection
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {topCollections.map((col) => (
            <div
              key={col.name}
              className="rounded-xl border border-cogniva-border bg-cogniva-cardAlt/60 p-4"
            >
              <p className="truncate text-sm font-semibold text-cogniva-text">{col.name}</p>
              <div className="mt-2 flex items-center justify-between text-xs text-cogniva-muted">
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
