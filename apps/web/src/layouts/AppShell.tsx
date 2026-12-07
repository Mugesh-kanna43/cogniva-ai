import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  ChevronDown,
  FileSearch,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { CognivaLogo } from '../components/ui/CognivaLogo';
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
    subtitle: 'Workspace overview, activity, and system readiness.',
  },
  '/chat': {
    title: 'Ask AI',
    subtitle: 'Grounded answers with page-level source citations.',
  },
  '/documents': {
    title: 'Document Library',
    subtitle: 'Upload, inspect, and organize your knowledge base.',
  },
  '/research': {
    title: 'Research Workspace',
    subtitle: 'Compare documents and synthesize structured reports.',
  },
  '/collections': {
    title: 'Collections',
    subtitle: 'Organize documents into scoped retrieval spaces.',
  },
  '/analytics': {
    title: 'Analytics',
    subtitle: 'Latency, format distribution, and collection activity.',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Profile, local model sizing, and interface preferences.',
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
    <div className="flex h-full flex-col justify-between bg-cogniva-sidebar px-3.5 py-5">
      <div>
        <div className="flex items-center justify-between px-2">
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
            className="rounded-lg p-1.5 text-cogniva-muted hover:bg-white/[0.05] hover:text-cogniva-text lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Workspace Switcher */}
        <div className="mt-6 px-1">
          <label htmlFor="workspace-select" className="sr-only">
            Active workspace
          </label>
          <div className="relative">
            <select
              id="workspace-select"
              value={workspaceId}
              onChange={(e) => setWorkspaceId(e.target.value)}
              className="w-full appearance-none rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 pr-8 text-xs font-medium text-cogniva-text transition hover:border-white/[0.15] focus:border-cogniva-primary focus:outline-none"
            >
              {PREVIEW_WORKSPACES.map((ws) => (
                <option key={ws.id} value={ws.id} className="bg-cogniva-card">
                  {ws.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cogniva-muted" />
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="mt-6 space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition ${
                  isActive
                    ? 'bg-cogniva-primary/15 text-cogniva-text'
                    : 'text-cogniva-muted hover:bg-white/[0.04] hover:text-cogniva-text'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-cogniva-secondary' : 'text-cogniva-subtle'
                    }`}
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Minimal Bottom Footer */}
      <div className="space-y-4 border-t border-white/[0.06] pt-4">
        <div className="px-2">
          <div className="flex items-center justify-between text-[11px] text-cogniva-muted">
            <span className="truncate">{activeWorkspace.name}</span>
            <span className="tabular-nums text-cogniva-subtle">
              {documents.length} / 100 docs
            </span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cogniva-primary to-cogniva-secondary"
              style={{ width: `${Math.min(100, Math.max(4, documents.length))}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-cogniva-subtle">Phase 1 UI Preview</p>
        </div>

        <div className="flex items-center justify-between rounded-xl px-2 py-1.5 transition hover:bg-white/[0.03]">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cogniva-primary/20 text-xs font-semibold text-cogniva-secondary">
              {userProfile.initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-cogniva-text">
                {userProfile.name}
              </p>
              <p className="truncate text-[11px] text-cogniva-subtle">
                {userProfile.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="rounded-lg p-1.5 text-cogniva-subtle hover:bg-white/[0.05] hover:text-cogniva-text"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cogniva-bg text-cogniva-text">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-white/[0.06] lg:block">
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
          <div className="relative z-10 h-full w-64 border-r border-white/[0.08]">
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-cogniva-bg/85 px-4 py-3.5 backdrop-blur-md sm:px-8">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-white/[0.08] bg-cogniva-card p-2 text-cogniva-muted hover:text-cogniva-text lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-base font-semibold tracking-tight text-cogniva-text sm:text-lg">
                  {meta.title}
                </h1>
                <p className="hidden truncate text-xs text-cogniva-muted sm:block">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            {location.pathname !== '/chat' && (
              <button
                type="button"
                onClick={() => navigate('/chat')}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-cogniva-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-cogniva-primaryHover"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask AI
              </button>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
