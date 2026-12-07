import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSearch,
  GitCompare,
  Sparkles,
} from 'lucide-react';
import { Badge, Card } from '../components/ui/Primitives';
import { useWorkspace } from '../context/WorkspaceContext';
import type { ResearchReport } from '../types/cogniva';

function buildMarkdownReport(report: ResearchReport): string {
  return [
    `# ${report.topic}`,
    `Mode: ${report.mode === 'comparison' ? 'Document Comparison' : 'Synthesis'}`,
    '',
    '## Executive Summary',
    report.executiveSummary,
    '',
    '## Key Findings',
    ...report.findings.map((f) => `- ${f}`),
    '',
    '## Sources',
    ...report.sources.map((s) => `- ${s.documentName} (Page ${s.pageNumber}): ${s.note}`),
  ].join('\n');
}

export const ResearchPage: React.FC = () => {
  const { documents, researchReports, generateResearchReport } = useWorkspace();

  const [topic, setTopic] = useState('');
  const [mode, setMode] = useState<'synthesis' | 'comparison'>('comparison');
  const [selectedIds, setSelectedIds] = useState<string[]>(
    documents.slice(0, 2).map((d) => d.id)
  );
  const [activeReportId, setActiveReportId] = useState<string>(
    researchReports[0]?.id ?? ''
  );
  const [error, setError] = useState<string | null>(null);

  const activeReport =
    researchReports.find((r) => r.id === activeReportId) ?? researchReports[0];

  const toggleDoc = (docId: string) => {
    setSelectedIds((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = generateResearchReport(topic, selectedIds, mode);
    if (!res.ok) {
      setError(res.error ?? 'Unable to generate report.');
      return;
    }
    setError(null);
    if (res.report) {
      setActiveReportId(res.report.id);
    }
    setTopic('');
  };

  const handleExportMarkdown = (report: ResearchReport) => {
    const md = buildMarkdownReport(report);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${report.topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-cogniva-text">
                New Research &amp; Comparison Run
              </h2>
              <p className="text-xs text-cogniva-muted">
                Compare 2+ documents or synthesize findings into an exportable report.
              </p>
            </div>
            <div className="flex rounded-xl border border-cogniva-border bg-cogniva-cardAlt p-0.5">
              <button
                type="button"
                onClick={() => setMode('comparison')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  mode === 'comparison'
                    ? 'bg-cogniva-primary text-white'
                    : 'text-cogniva-muted hover:text-cogniva-text'
                }`}
              >
                <GitCompare className="h-3.5 w-3.5" />
                Comparison
              </button>
              <button
                type="button"
                onClick={() => setMode('synthesis')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  mode === 'synthesis'
                    ? 'bg-cogniva-primary text-white'
                    : 'text-cogniva-muted hover:text-cogniva-text'
                }`}
              >
                <FileSearch className="h-3.5 w-3.5" />
                Synthesis
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter research topic..."
              className="flex-1 rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-4 py-2.5 text-sm text-cogniva-text placeholder:text-cogniva-subtle focus:border-cogniva-primary focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-cogniva-primary px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-cogniva-primaryHover"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Generate Report
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-cogniva-subtle">
              Documents ({selectedIds.length}):
            </span>
            {documents.map((doc) => {
              const checked = selectedIds.includes(doc.id);
              return (
                <label
                  key={doc.id}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs transition ${
                    checked
                      ? 'border-cogniva-primary bg-cogniva-primary/10 text-cogniva-primary dark:bg-cogniva-primary/20 dark:text-cogniva-text'
                      : 'border-cogniva-border bg-cogniva-cardAlt text-cogniva-muted'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleDoc(doc.id)}
                    className="h-3.5 w-3.5 rounded text-cogniva-primary"
                  />
                  <span className="max-w-[180px] truncate">{doc.name}</span>
                </label>
              );
            })}
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400">
              {error}
            </p>
          )}
        </form>
      </Card>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="h-fit p-5">
          <h3 className="text-sm font-semibold text-cogniva-text">Report History</h3>
          <div className="mt-3 divide-y divide-cogniva-border">
            {researchReports.map((rep) => (
              <button
                key={rep.id}
                type="button"
                onClick={() => setActiveReportId(rep.id)}
                className="w-full py-3 text-left transition first:pt-1 last:pb-0 hover:opacity-85"
              >
                <Badge tone={rep.mode === 'comparison' ? 'primary' : 'success'}>
                  {rep.mode === 'comparison' ? 'Comparison' : 'Synthesis'}
                </Badge>
                <p
                  className={`mt-1.5 text-xs font-semibold ${
                    rep.id === activeReport?.id
                      ? 'text-cogniva-primary dark:text-cogniva-secondary'
                      : 'text-cogniva-text'
                  }`}
                >
                  {rep.topic}
                </p>
                <p className="mt-0.5 text-[11px] text-cogniva-subtle">{rep.createdAt}</p>
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-6 xl:col-span-2">
          {activeReport && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-cogniva-border pb-4">
                <div>
                  <Badge tone={activeReport.mode === 'comparison' ? 'primary' : 'success'}>
                    {activeReport.mode === 'comparison'
                      ? 'Document Comparison'
                      : 'Research Synthesis'}
                  </Badge>
                  <h2 className="mt-2 text-base font-semibold text-cogniva-text">
                    {activeReport.topic}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => handleExportMarkdown(activeReport)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-3.5 py-2 text-xs font-medium text-cogniva-text hover:bg-cogniva-bg"
                >
                  <Download className="h-3.5 w-3.5 text-cogniva-primary dark:text-cogniva-secondary" />
                  Export Markdown
                </button>
              </div>

              <p className="text-sm leading-relaxed text-cogniva-text">
                {activeReport.executiveSummary}
              </p>

              {activeReport.comparisonRows && activeReport.comparisonRows.length > 0 && (
                <div className="divide-y divide-cogniva-border rounded-xl border border-cogniva-border bg-cogniva-cardAlt">
                  {activeReport.comparisonRows.map((row) => (
                    <div
                      key={row.dimension}
                      className="flex flex-col justify-between gap-2 px-4 py-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-xs font-semibold text-cogniva-text">
                          {row.dimension}
                        </p>
                        <p className="mt-0.5 text-xs text-cogniva-muted">{row.summary}</p>
                      </div>
                      <Badge tone={row.conflictFlag ? 'warning' : 'success'}>
                        {row.conflictFlag ? (
                          <>
                            <AlertTriangle className="h-3 w-3" />
                            Difference
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-3 w-3" />
                            Aligned
                          </>
                        )}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}

              <ul className="space-y-1.5 text-xs text-cogniva-muted">
                {activeReport.findings.map((finding) => (
                  <li key={finding} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cogniva-primary dark:bg-cogniva-secondary" />
                    <span>{finding}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
