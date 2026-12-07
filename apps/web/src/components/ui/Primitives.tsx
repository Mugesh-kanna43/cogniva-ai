import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => (
  <div
    className={`rounded-2xl border border-cogniva-border bg-cogniva-card shadow-card ${className}`}
  >
    {children}
  </div>
);

type BadgeTone = 'primary' | 'success' | 'warning' | 'error' | 'neutral';

const TONE_CLASSES: Record<BadgeTone, string> = {
  primary:
    'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-cogniva-primary/30 dark:bg-cogniva-primary/15 dark:text-cogniva-secondary',
  success:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400',
  warning:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-400',
  error:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400',
  neutral:
    'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-cogniva-muted',
};

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  tone = 'neutral',
  className = '',
}) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${TONE_CLASSES[tone]} ${className}`}
  >
    {children}
  </span>
);

interface StatCardProps {
  label: string;
  value: string | number;
  hint: string;
  icon: LucideIcon;
  accent?: 'primary' | 'success' | 'secondary' | 'warning';
}

const ICON_ACCENT: Record<NonNullable<StatCardProps['accent']>, string> = {
  primary: 'bg-indigo-50 text-indigo-600 dark:bg-cogniva-primary/15 dark:text-cogniva-secondary',
  success: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  secondary: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
  warning: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  hint,
  icon: Icon,
  accent = 'primary',
}) => (
  <Card className="p-5 transition hover:border-cogniva-primary/30">
    <div className="flex items-center gap-2.5">
      <div
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${ICON_ACCENT[accent]}`}
      >
        <Icon className="h-3.5 w-3.5" />
      </div>
      <p className="text-xs font-medium text-cogniva-muted">{label}</p>
    </div>
    <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-cogniva-text">
      {value}
    </p>
    <p className="mt-1 text-xs text-cogniva-subtle">{hint}</p>
  </Card>
);
