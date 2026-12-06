import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  BookOpen,
  ChevronDown,
  FileSearch,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Settings,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { CognivaLogo } from '../components/ui/CognivaLogo';
import { Badge } from '../components/ui/Primitives';
import { useWorkspace } from '../context/WorkspaceContext';
import { PREVIEW_WORKSPACES } from '../data/previewData';

interface NavItem {
  to: string;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/chat', label: 'Ask AI', icon: Sparkles },
  { to: '/documents', label: 'Document Library', icon: BookOpen },
  { to: '/research', label: 'Research Workspace', icon: FileSearch },
  { to: '/collections', label: 'Collections', icon: FolderKanban },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': {
    title: 'Knowledge Command Center',
    subtitle: 'Overview of your indexed documents, AI conversations, and system readiness.',
  },
  '/chat': {
    title: 'Ask AI',
    subtitle: 'Get grounded answers with page-level citations from your uploaded documents.',
  },
  '/documents': {
    title: 'Document Library',
    subtitle: 'Upload, inspect, filter, and organize PDF, DOCX, and TXT files.',
  },
  '/research': {
    title: 'Research Workspace',
    subtitle: 'Compare multiple documents and generate structured research reports.',
  },
  '/collections': {
    title: 'Collections',
    subtitle: 'Group related knowledge into scoped collections for targeted retrieval.',
  },
  '/analytics': {
    title: 'Analytics',
    subtitle: 'Monitor query trends, retrieval latency, and processing metrics.',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Manage workspace preferences, profile, and local AI model settings.',
  },
};

export const AppShell: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [workspaceId, setWorkspaceId] = useState(PREVIEW_WORKSPACES[0].id);
  const { userProfile, documents } = useWorkspace();
  const location = useLocation();
  const navigate = useNavigate();

  const meta = PAGE_META[location.pathname] ?? {
    title: 'Cogniva AI',
    subtitle: 'Enterprise AI Knowledge & Research Intelligence Platform',
  };

  const activeWorkspace =
    PREVIEW_WORKSPACES.find((w) => w.id === workspaceId) ?? PREVIEW_WORKSPACES[0];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-cogniva-sidebar px-3.5 py-4">
      <div>
        <div className="flex items-center justify-between px-1.5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-left focus:outline-none"
            title="Back to Landing Page"
          >
            <CognivaLogo />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-cogniva-muted hover:bg-cogniva-cardAlt hover:text-cogniva-text lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Workspace Switcher */}
        <div className="mt-5">
          <label htmlFor="workspace-select" className="sr-only">
            Active workspace
          </label>
          <div className="relative">
            <select
              id="workspace-select"
              value={workspaceId}
              onChange={(e) => setWorkspaceId(e.target.value)}
              className="w-full appearance-none rounded-xl border border-cogniva-border bg-cogniva-card px-3 py-2.5 pr-8 text-xs font-medium text-cogniva-text transition hover:border-cogniva-secondary/40 focus:border-cogniva-primary focus:outline-none"
            >
              {PREVIEW_WORKSPACES.map((ws) => (
                <option key={ws.id} value={ws.id}>
                  {ws.name} ({ws.docs} docs)
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cogniva-muted" />
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="mt-5 space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'border border-cogniva-primary/35 bg-cogniva-primary/15 text-cogniva-text shadow-sm'
                    : 'border border-transparent text-cogniva-muted hover:bg-cogniva-cardAlt/70 hover:text-cogniva-text'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0 text-cogniva-secondary" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom Usage & Profile Stack */}
      <div className="space-y-3 pt-4">
        <div className="rounded-2xl border border-cogniva-border bg-cogniva-card p-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cogniva-secondary">
              <MessageSquareText className="h-3.5 w-3.5" />
              UI Preview Mode
            </span>
            <Badge tone="primary">Phase 1</Badge>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-cogniva-muted">
            <span>{activeWorkspace.name}</span>
            <span>{documents.length} / 100 docs</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-cogniva-cardAlt">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cogniva-primary to-cogniva-secondary"
              style={{ width: `${Math.min(100, Math.max(4, documents.length))}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-cogniva-subtle">
            Local preview data — API connects in Phase 8.
          </p>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-cogniva-border bg-cogniva-card p-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cogniva-primary/20 text-xs font-semibold text-cogniva-secondary">
              {userProfile.initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-cogniva-text">
                {userProfile.name}
              </p>
              <p className="truncate text-[11px] text-cogniva-muted">
                {userProfile.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="rounded-lg p-1.5 text-cogniva-muted hover:bg-cogniva-cardAlt hover:text-cogniva-text"
            title="Sign out / Switch account"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cogniva-bg text-cogniva-text">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-cogniva-border lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-72 border-r border-cogniva-border">
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-cogniva-border bg-cogniva-bg/90 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-cogniva-border bg-cogniva-card p-2 text-cogniva-muted hover:text-cogniva-text lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-semibold tracking-tight text-cogniva-text sm:text-xl">
                  {meta.title}
                </h1>
                <p className="hidden truncate text-xs text-cogniva-muted sm:block">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/documents')}
                className="hidden items-center gap-2 rounded-xl border border-cogniva-border bg-cogniva-card px-3 py-2 text-xs font-medium text-cogniva-text transition hover:border-cogniva-secondary/40 hover:bg-cogniva-cardAlt sm:inline-flex"
              >
                <Upload className="h-3.5 w-3.5 text-cogniva-secondary" />
                Upload Doc
              </button>
              <button
                type="button"
                onClick={() => navigate('/chat')}
                className="inline-flex items-center gap-2 rounded-xl bg-cogniva-primary px-3.5 py-2 text-xs font-semibold text-white shadow-glow transition hover:bg-cogniva-primaryHover"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask AI
              </button>
              <button
                type="button"
                onClick={() => navigate('/settings')}
                className="hidden rounded-xl border border-cogniva-border bg-cogniva-card p-2 text-cogniva-muted hover:text-cogniva-text md:inline-flex"
                aria-label="Help and documentation"
              >
                <HelpCircle className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="relative rounded-xl border border-cogniva-border bg-cogniva-card p-2 text-cogniva-muted hover:text-cogniva-text"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-cogniva-primary" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
