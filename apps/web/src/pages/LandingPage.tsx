import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  FileCheck2,
  GitCompare,
  Lock,
  Moon,
  SearchCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { CognivaLogo } from '../components/ui/CognivaLogo';
import { Badge, Card } from '../components/ui/Primitives';
import { useWorkspace } from '../context/WorkspaceContext';

const FEATURES = [
  {
    icon: SearchCheck,
    title: 'Grounded RAG Answers',
    description:
      'Retrieve exact passages from PDF, DOCX, and TXT files with page-level citations.',
  },
  {
    icon: GitCompare,
    title: 'Document Comparison',
    description:
      'Compare policies, manuals, and contracts side-by-side to spot differences.',
  },
  {
    icon: FileCheck2,
    title: 'Structured Research',
    description:
      'Synthesize multi-document reports and export Markdown summaries.',
  },
  {
    icon: Cpu,
    title: 'Local-First AI',
    description:
      'Built for Ollama local models, Sentence Transformers, and Qdrant vector search.',
  },
  {
    icon: Lock,
    title: 'Private by Design',
    description:
      'User-level document isolation and untrusted-document prompt-injection guards.',
  },
  {
    icon: Sparkles,
    title: 'Light & Dark Workspace',
    description:
      'Clean enterprise interface designed for everyday readability and focus.',
  },
];

export const LandingPage: React.FC = () => {
  const { theme, toggleTheme } = useWorkspace();

  return (
    <div className="min-h-screen bg-cogniva-bg text-cogniva-text">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-8">
        <CognivaLogo />
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-cogniva-border bg-cogniva-card text-cogniva-muted transition hover:text-cogniva-text"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>
          <Link
            to="/login"
            className="rounded-xl border border-cogniva-border bg-cogniva-card px-4 py-2 text-xs font-medium text-cogniva-text transition hover:bg-cogniva-cardAlt"
          >
            Sign In
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl bg-cogniva-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-cogniva-primaryHover"
          >
            Open Workspace
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="primary" className="mb-4">
            Enterprise AI Knowledge &amp; Research Platform
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight text-cogniva-text sm:text-5xl">
            Transform Documents{' '}
            <span className="text-cogniva-primary dark:text-cogniva-secondary">
              Into Intelligence.
            </span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-cogniva-muted">
            Upload your organization&apos;s documents, ask natural-language questions, verify
            every answer with page citations, and compare files in one calm workspace.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-cogniva-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-cogniva-primaryHover"
            >
              Launch Dashboard Preview
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-cogniva-border bg-cogniva-card px-6 py-3 text-sm font-medium text-cogniva-text transition hover:bg-cogniva-cardAlt"
            >
              Create Account
            </Link>
          </div>
        </div>

        <section className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <Card key={title} className="p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cogniva-primary/10 text-cogniva-primary dark:text-cogniva-secondary">
                <Icon className="h-4 w-4" />
              </div>
              <h2 className="mt-4 text-sm font-semibold text-cogniva-text">{title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-cogniva-muted">
                {description}
              </p>
            </Card>
          ))}
        </section>
      </main>
    </div>
  );
};
