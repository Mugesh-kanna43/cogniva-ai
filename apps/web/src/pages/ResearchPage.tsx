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
  const lines = [
    `# ${report.topic}`,
    `Mode: ${report.mode === 'comparison' ? 'Document Comparison' : 'Multi-Document Synthesis'}`,
    `Created: ${report.createdAt}`,
    '',
    '## Executive Summary',
    report.executiveSummary,
    '',
    '## Key Findings',
    ...report.findings.map((f) => `- ${f}`),
    '',
    '## Sources',
    ...report.sources.map((s) => `- ${s.documentName} (Page ${s.pageNumber}): ${s.note}`),
  ];
  return lines.join('\n');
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
  const [exportNotice, setExportNotice] = useState<string | null>(null);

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
    setExportNotice(`Exported "${report.topic}" as Markdown.`);
    setTimeout(() => setExportNotice(null), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Research Builder Card */}
      <Card className="p-5 sm:p-6">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-cogniva-text">
                New Research &amp; Comparison Run
              </h2>
              <p className="text-xs text-cogniva-muted">
                Select documents and generate a structured synthesis or side-by-side comparison.
              </p>
            </div>
            <div className="flex rounded-xl border border-cogniva-border bg-cogniva-bg/70 p-1">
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
                Document Comparison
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
                Research Synthesis
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter research topic (e.g., Compare security policy vs. onboarding SLA)..."
              className="flex-1 rounded-xl border border-cogniva-border bg-cogniva-bg/70 px-4 py-2.5 text-sm text-cogniva-text placeholder:text-cogniva-subtle focus:border-cogniva-primary focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-cogniva-primary px-5 py-2.5 text-xs font-semibold text-white shadow-glow transition hover:bg-cogniva-primaryHover"
            >
              <Sparkles className="h-4 w-4" />
              Generate Report
            </button>
          </div>

          {/* Document Multi-Select */}
          <div>
            <p className="mb-2 text-xs font-medium text-cogniva-muted">
              Select source documents ({selectedIds.length} selected):
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {documents.map((doc) => {
                const checked = selectedIds.includes(doc.id);
                return (
                  <label
                    key={doc.id}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs transition ${
                      checked
                        ? 'border-cogniva-primary/60 bg-cogniva-primary/10 text-cogniva-text'
                        : 'border-cogniva-border bg-cogniva-cardAlt/50 text-cogniva-muted hover:text-cogniva-text'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleDoc(doc.id)}
                        className="h-4 w-4 rounded border-cogniva-border bg-cogniva-bg text-cogniva-primary focus:ring-cogniva-primary"
                      />
                      <span className="truncate font-medium">{doc.name}</span>
                    </span>
                    <Badge tone="neutral">{doc.fileType}</Badge>
                  </label>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-cogniva-error/40 bg-cogniva-error/10 px-3 py-2 text-xs text-cogniva-error">
              {error}
            </p>
          )}
        </form>
      </Card>

      {/* Report History + Active Report Detail */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-cogniva-text">Research History</h3>
          <p className="mt-0.5 text-xs text-cogniva-muted">
            {researchReports.length} saved report{researchReports.length === 1 ? '' : 's'}
          </p>

          <div className="mt-4 space-y-2.5">
            {researchReports.map((rep) => (
              <button
                key={rep.id}
                type="button"
                onClick={() => setActiveReportId(rep.id)}
                className={`w-full rounded-xl border p-3.5 text-left transition ${
                  rep.id === activeReport?.id
                    ? 'border-cogniva-primary bg-cogniva-primary/10'
                    : 'border-cogniva-border bg-cogniva-cardAlt/50 hover:border-cogniva-secondary/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={rep.mode === 'comparison' ? 'primary' : 'success'}>
                    {rep.mode === 'comparison' ? 'Comparison' : 'Synthesis'}
                  </Badge>
                  <span className="text-[11px] text-cogniva-subtle">{rep.createdAt}</span>
                </div>
                <p className="mt-2 text-sm font-medium text-cogniva-text">{rep.topic}</p>
                <p className="mt-1 text-xs text-cogniva-muted">
                  {rep.documentNames.length} documents cited
                </p>
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-5 sm:p-6 xl:col-span-2">
          {activeReport ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-cogniva-border pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={activeReport.mode === 'comparison' ? 'primary' : 'success'}>
                      {activeReport.mode === 'comparison'
                        ? 'Document Comparison'
                        : 'Multi-Document Synthesis'}
                    </Badge>
                    <span className="text-xs text-cogniva-subtle">
                      {activeReport.createdAt}
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-semibold text-cogniva-text">
                    {activeReport.topic}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => handleExportMarkdown(activeReport)}
                  className="inline-flex items-center gap-2 rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-3.5 py-2 text-xs font-medium text-cogniva-text hover:border-cogniva-secondary/40"
                >
                  <Download className="h-3.5 w-3.5 text-cogniva-secondary" />
                  Export Markdown
                </button>
              </div>

              {exportNotice && (
                <p className="rounded-xl border border-cogniva-success/40 bg-cogniva-success/10 px-3 py-2 text-xs text-cogniva-success">
                  {exportNotice}
                </p>
              )}

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-cogniva-secondary">
                  Executive Summary
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-cogniva-text">
                  {activeReport.executiveSummary}
                </p>
              </div>

              {activeReport.comparisonRows && activeReport.comparisonRows.length > 0 && (
                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-cogniva-secondary">
                    Comparison Matrix
                  </h3>
                  <div className="space-y-2">
                    {activeReport.comparisonRows.map((row) => (
                      <div
                        key={row.dimension}
                        className="flex flex-col justify-between gap-2 rounded-xl border border-cogniva-border bg-cogniva-cardAlt/60 p-3.5 sm:flex-row sm:items-center"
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
                              Review Difference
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
                </div>
              )}

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-cogniva-secondary">
                  Key Findings
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-cogniva-muted">
                  {activeReport.findings.map((finding) => (
                    <li key={finding} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cogniva-secondary" />
                      <span>{finding}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-cogniva-muted">
                  Cited Sources
                </h3>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {activeReport.sources.map((src) => (
                    <div
                      key={`${src.documentName}-${src.pageNumber}`}
                      className="rounded-xl border border-cogniva-border bg-cogniva-bg/60 p-3 text-xs"
                    >
                      <p className="font-semibold text-cogniva-text">{src.documentName}</p>
                      <p className="mt-0.5 text-cogniva-secondary">Page {src.pageNumber}</p>
                      <p className="mt-1 text-cogniva-muted">{src.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-cogniva-muted">No research reports generated yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
};
