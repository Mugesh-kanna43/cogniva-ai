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
      {/* Compact Research Composer */}
      <Card className="p-5 sm:p-6">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-cogniva-text">
                New Research &amp; Comparison Run
              </h2>
              <p className="mt-0.5 text-xs text-cogniva-muted">
                Choose documents and compare policies or synthesize a structured report.
              </p>
            </div>
            <div className="flex rounded-xl border border-white/[0.08] bg-cogniva-bg/70 p-0.5">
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
              placeholder="Enter research topic (e.g., Compare security policy vs. onboarding SLA)..."
              className="flex-1 rounded-xl border border-white/[0.08] bg-cogniva-bg/70 px-4 py-2.5 text-sm text-cogniva-text placeholder:text-cogniva-subtle focus:border-cogniva-primary focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-cogniva-primary px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-cogniva-primaryHover"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Generate Report
            </button>
          </div>

          {/* Clean Document Pill Selector */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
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
                      ? 'border-cogniva-primary/50 bg-cogniva-primary/15 text-cogniva-text'
                      : 'border-white/[0.07] bg-white/[0.02] text-cogniva-muted hover:text-cogniva-text'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleDoc(doc.id)}
                    className="h-3.5 w-3.5 rounded border-white/20 bg-cogniva-bg text-cogniva-primary"
                  />
                  <span className="max-w-[200px] truncate">{doc.name}</span>
                </label>
              );
            })}
          </div>

          {error && (
            <p className="rounded-xl border border-cogniva-error/35 bg-cogniva-error/10 px-3 py-2 text-xs text-cogniva-error">
              {error}
            </p>
          )}
        </form>
      </Card>

      {/* Report History + Active Report */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="h-fit p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-cogniva-text">Report History</h3>
            <span className="text-xs text-cogniva-subtle">{researchReports.length}</span>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {researchReports.map((rep) => {
              const isSelected = rep.id === activeReport?.id;
              return (
                <button
                  key={rep.id}
                  type="button"
                  onClick={() => setActiveReportId(rep.id)}
                  className={`w-full py-3.5 text-left transition first:pt-1 last:pb-0 ${
                    isSelected ? 'text-cogniva-text' : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={rep.mode === 'comparison' ? 'primary' : 'success'}>
                      {rep.mode === 'comparison' ? 'Comparison' : 'Synthesis'}
                    </Badge>
                    <span className="text-[11px] text-cogniva-subtle">{rep.createdAt}</span>
                  </div>
                  <p
                    className={`mt-2 text-sm font-medium ${
                      isSelected ? 'text-cogniva-secondary' : 'text-cogniva-text'
                    }`}
                  >
                    {rep.topic}
                  </p>
                  <p className="mt-0.5 text-xs text-cogniva-subtle">
                    {rep.documentNames.length} documents
                  </p>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="p-6 xl:col-span-2">
          {activeReport ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] pb-4">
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
                  <h2 className="mt-2.5 text-lg font-semibold text-cogniva-text">
                    {activeReport.topic}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => handleExportMarkdown(activeReport)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-cogniva-text hover:bg-white/[0.07]"
                >
                  <Download className="h-3.5 w-3.5 text-cogniva-secondary" />
                  Export Markdown
                </button>
              </div>

              {exportNotice && (
                <p className="rounded-xl border border-cogniva-success/35 bg-cogniva-success/10 px-3 py-2 text-xs text-cogniva-success">
                  {exportNotice}
                </p>
              )}

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-cogniva-secondary">
                  Executive Summary
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-cogniva-text">
                  {activeReport.executiveSummary}
                </p>
              </div>

              {activeReport.comparisonRows && activeReport.comparisonRows.length > 0 && (
                <div>
                  <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-cogniva-secondary">
                    Comparison Matrix
                  </h3>
                  <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.06] bg-cogniva-bg/40">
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
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-cogniva-secondary">
                  Key Findings
                </h3>
                <ul className="mt-2 space-y-2 text-sm text-cogniva-muted">
                  {activeReport.findings.map((finding) => (
                    <li key={finding} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cogniva-secondary" />
                      <span>{finding}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-white/[0.06] pt-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-cogniva-subtle">
                  Cited Sources
                </h3>
                <div className="mt-2.5 divide-y divide-white/[0.06]">
                  {activeReport.sources.map((src) => (
                    <div
                      key={`${src.documentName}-${src.pageNumber}`}
                      className="flex flex-col justify-between gap-1 py-2.5 text-xs sm:flex-row sm:items-center"
                    >
                      <span className="font-medium text-cogniva-text">
                        {src.documentName}{' '}
                        <span className="text-cogniva-secondary">&bull; Page {src.pageNumber}</span>
                      </span>
                      <span className="text-cogniva-muted">{src.note}</span>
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
