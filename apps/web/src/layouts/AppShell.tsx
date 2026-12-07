import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  FileSearch,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { CognivaLogo } from '../components/ui/CognivaLogo';
import { useWorkspace } from '../context/WorkspaceContext';

interface NavItem {
  to: string;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/documents', label: 'Knowledge Base', icon: BookOpen },
  { to: '/chat', label: 'AI Assistant', icon: Sparkles },
  { to: '/collections', label: 'Collections', icon: FolderKanban },
  { to: '/research', label: 'Research', icon: FileSearch },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Knowledge Overview',
  '/documents': 'Knowledge Base',
  '/chat': 'AI Assistant',
  '/collections': 'Collections',
  '/research': 'Research & Compare',
  '/settings': 'Settings',
};

export const AppShell: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const { theme, toggleTheme, userProfile } = useWorkspace();
  const location = useLocation();
  const navigate = useNavigate();

  const pageTitle = PAGE_TITLES[location.pathname] ?? 'Cogniva AI';

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/documents', { state: { search: globalQuery } });
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-cogniva-sidebar px-3.5 py-5">
      <div>
        <div className="flex items-center justify-between px-2">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-left focus:outline-none"
            title="Cogniva AI Home"
          >
            <CognivaLogo />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-cogniva-muted hover:bg-cogniva-cardAlt lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-7 space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                  isActive
                    ? 'bg-cogniva-primary/10 text-cogniva-primary dark:bg-cogniva-primary/20 dark:text-cogniva-text'
                    : 'text-cogniva-muted hover:bg-cogniva-cardAlt hover:text-cogniva-text'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-cogniva-primary dark:text-cogniva-secondary' : 'text-cogniva-subtle'
                    }`}
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Reference Image 1 Style: Clean AI Copilot Box + Minimal User Row */}
      <div className="space-y-3 pt-4">
        <div className="rounded-2xl border border-cogniva-border bg-gradient-to-br from-cogniva-primary/10 to-cogniva-card p-4 dark:from-cogniva-primary/15 dark:to-cogniva-card">
          <div className="flex items-center gap-2 text-xs font-semibold text-cogniva-text">
            <Sparkles className="h-3.5 w-3.5 text-cogniva-primary dark:text-cogniva-secondary" />
            AI Copilot
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-cogniva-muted">
            Ask, analyze, and retrieve answers with document citations.
          </p>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              navigate('/chat');
            }}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-cogniva-border bg-cogniva-card px-3 py-1.5 text-xs font-medium text-cogniva-primary transition hover:border-cogniva-primary/40 dark:text-cogniva-secondary"
          >
            Open Copilot
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-cogniva-border px-1 pt-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cogniva-primary/15 text-xs font-semibold text-cogniva-primary dark:text-cogniva-secondary">
              {userProfile.initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-cogniva-text">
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
            className="rounded-lg p-1.5 text-cogniva-subtle hover:bg-cogniva-cardAlt hover:text-cogniva-text"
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
      <aside className="hidden w-60 shrink-0 border-r border-cogniva-border lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-64 border-r border-cogniva-border">
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Reference Image 1 Clean Top Header */}
        <header className="sticky top-0 z-30 border-b border-cogniva-border bg-cogniva-card/90 px-4 py-3 backdrop-blur-md sm:px-8">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-cogniva-border bg-cogniva-card p-2 text-cogniva-muted hover:text-cogniva-text lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>
              <h1 className="text-base font-semibold tracking-tight text-cogniva-text">
                {pageTitle}
              </h1>
            </div>

            <form onSubmit={handleGlobalSearch} className="hidden max-w-sm flex-1 md:block">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cogniva-subtle" />
                <input
                  type="text"
                  value={globalQuery}
                  onChange={(e) => setGlobalQuery(e.target.value)}
                  placeholder="Search documents or collections..."
                  className="w-full rounded-xl border border-cogniva-border bg-cogniva-cardAlt py-1.5 pl-9 pr-3 text-xs text-cogniva-text placeholder:text-cogniva-subtle focus:border-cogniva-primary focus:outline-none"
                />
              </div>
            </form>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle color theme"
                title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-cogniva-border bg-cogniva-card text-cogniva-muted transition hover:bg-cogniva-cardAlt hover:text-cogniva-text"
              >
                {theme === 'light' ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate('/documents')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cogniva-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-cogniva-primaryHover"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Document
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
