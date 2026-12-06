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
  primary: 'border-cogniva-primary/30 bg-cogniva-primary/15 text-cogniva-secondary',
  success: 'border-cogniva-success/30 bg-cogniva-success/15 text-cogniva-success',
  warning: 'border-cogniva-warning/30 bg-cogniva-warning/15 text-cogniva-warning',
  error: 'border-cogniva-error/30 bg-cogniva-error/15 text-cogniva-error',
  neutral: 'border-cogniva-border bg-cogniva-cardAlt text-cogniva-muted',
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
    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONE_CLASSES[tone]} ${className}`}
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
  primary: 'bg-cogniva-primary/15 text-cogniva-secondary border-cogniva-primary/30',
  success: 'bg-cogniva-success/15 text-cogniva-success border-cogniva-success/30',
  secondary: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30',
  warning: 'bg-cogniva-warning/15 text-cogniva-warning border-cogniva-warning/30',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  hint,
  icon: Icon,
  accent = 'primary',
}) => (
  <Card className="p-5 transition-colors hover:border-cogniva-secondary/40">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-cogniva-muted">
          {label}
        </p>
        <p className="mt-2 text-2xl font-semibold tracking-tight text-cogniva-text">
          {value}
        </p>
        <p className="mt-1 text-xs text-cogniva-subtle">{hint}</p>
      </div>
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${ICON_ACCENT[accent]}`}
      >
        <Icon className="h-5 w-5" />
      </div>
    </div>
  </Card>
);
