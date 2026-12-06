import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  FileCheck2,
  GitCompare,
  Layers,
  Lock,
  SearchCheck,
  Sparkles,
} from 'lucide-react';
import { CognivaLogo } from '../components/ui/CognivaLogo';
import { Badge, Card } from '../components/ui/Primitives';

const FEATURES = [
  {
    icon: SearchCheck,
    title: 'Grounded RAG Answers',
    description:
      'Retrieve exact passages from PDF, DOCX, and TXT files with page-level citations and zero fabricated claims.',
  },
  {
    icon: GitCompare,
    title: 'Document Comparison',
    description:
      'Compare policies, technical manuals, and research papers side-by-side to uncover differences and conflicts.',
  },
  {
    icon: Layers,
    title: 'Scoped Collections',
    description:
      'Organize documents into dedicated knowledge spaces and run isolated AI conversations per project.',
  },
  {
    icon: Cpu,
    title: 'Local-First AI Engine',
    description:
      'Built for Ollama local models, Sentence Transformers, and Qdrant vector search with zero paid API lock-in.',
  },
  {
    icon: FileCheck2,
    title: 'Research Workflows',
    description:
      'Generate structured multi-document research reports with verifiable source trails and export options.',
  },
  {
    icon: Lock,
    title: 'Private by Architecture',
    description:
      'User-level access controls, untrusted-document prompt guards, and PostgreSQL audit logging.',
  },
];

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'Ingest Documents',
    detail: 'Upload PDF, DOCX, or TXT files with metadata and page tracking.',
  },
  {
    step: '02',
    title: 'Index Meaning',
    detail: 'Clean, chunk, and embed passages into Qdrant alongside PostgreSQL records.',
  },
  {
    step: '03',
    title: 'Hybrid Retrieval',
    detail: 'Combine semantic similarity and keyword matching with reranking.',
  },
  {
    step: '04',
    title: 'Cited Intelligence',
    detail: 'Deliver clear answers backed by source filenames, pages, and excerpts.',
  },
];

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-cogniva-bg text-cogniva-text">
      {/* Subtle Top Glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_top,rgba(137,85,233,0.18),transparent_70%)]" />

      {/* Header */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <CognivaLogo />
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="rounded-xl border border-cogniva-border bg-cogniva-card px-4 py-2 text-sm font-medium text-cogniva-text transition hover:border-cogniva-secondary/40 hover:bg-cogniva-cardAlt"
          >
            Sign In
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-cogniva-primary px-4 py-2 text-sm font-semibold text-white shadow-glow transition hover:bg-cogniva-primaryHover"
          >
            Open Workspace
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8 lg:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <Badge tone="primary" className="mb-5">
            <Sparkles className="h-3.5 w-3.5" />
            Enterprise AI Knowledge & Research Intelligence Platform
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight text-cogniva-text sm:text-5xl lg:text-6xl">
            Transform Documents{' '}
            <span className="bg-gradient-to-r from-cogniva-secondary via-cogniva-primary to-indigo-400 bg-clip-text text-transparent">
              Into Intelligence.
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-cogniva-muted sm:text-lg">
            Cogniva AI helps teams upload large document collections, ask natural-language
            questions, verify AI answers with page-level citations, compare files, and produce
            grounded research reports across Web and Mobile.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-cogniva-primary px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:bg-cogniva-primaryHover"
            >
              Launch Dashboard Preview
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-cogniva-border bg-cogniva-card px-6 py-3 text-sm font-medium text-cogniva-text transition hover:border-cogniva-secondary/40 hover:bg-cogniva-cardAlt"
            >
              Create Account
            </Link>
          </div>
        </div>

        {/* How It Works */}
        <section className="mt-20">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-cogniva-text">
              How Cogniva AI Works
            </h2>
            <p className="mt-2 text-sm text-cogniva-muted">
              A transparent, auditable Retrieval-Augmented Generation pipeline from upload to
              citation.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PIPELINE_STEPS.map((item) => (
              <Card key={item.step} className="p-5">
                <span className="font-mono text-xs font-semibold text-cogniva-secondary">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-base font-semibold text-cogniva-text">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-cogniva-muted">
                  {item.detail}
                </p>
              </Card>
            ))}
          </div>
        </section>

        {/* Feature Grid */}
        <section className="mt-16">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-cogniva-text">
              Built for Real Knowledge Work
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <Card key={title} className="p-6 transition hover:border-cogniva-secondary/40">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cogniva-primary/30 bg-cogniva-primary/15 text-cogniva-secondary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-cogniva-text">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-cogniva-muted">
                  {description}
                </p>
              </Card>
            ))}
          </div>
        </section>

        {/* Technology Overview */}
        <section className="mt-16">
          <Card className="p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-xl font-semibold text-cogniva-text">
                  Unified Open-Source Stack
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-cogniva-muted">
                  React, TypeScript, Tailwind CSS, Expo Mobile, FastAPI, PostgreSQL, Qdrant,
                  Sentence Transformers, and local Ollama inference.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {['React + Vite', 'Expo Mobile', 'FastAPI', 'PostgreSQL', 'Qdrant', 'Ollama'].map(
                  (tech) => (
                    <Badge key={tech} tone="neutral">
                      {tech}
                    </Badge>
                  )
                )}
              </div>
            </div>
          </Card>
        </section>
      </main>
    </div>
  );
};
