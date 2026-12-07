import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => (
  <div
    className={`rounded-2xl border border-white/[0.07] bg-cogniva-card/90 backdrop-blur-sm ${className}`}
  >
    {children}
  </div>
);

type BadgeTone = 'primary' | 'success' | 'warning' | 'error' | 'neutral';

const TONE_CLASSES: Record<BadgeTone, string> = {
  primary: 'border-cogniva-primary/25 bg-cogniva-primary/10 text-cogniva-secondary',
  success: 'border-cogniva-success/25 bg-cogniva-success/10 text-cogniva-success',
  warning: 'border-cogniva-warning/25 bg-cogniva-warning/10 text-cogniva-warning',
  error: 'border-cogniva-error/25 bg-cogniva-error/10 text-cogniva-error',
  neutral: 'border-white/[0.08] bg-white/[0.04] text-cogniva-muted',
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
  primary: 'bg-cogniva-primary/12 text-cogniva-secondary',
  success: 'bg-cogniva-success/12 text-cogniva-success',
  secondary: 'bg-indigo-500/12 text-indigo-300',
  warning: 'bg-cogniva-warning/12 text-cogniva-warning',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  hint,
  icon: Icon,
  accent = 'primary',
}) => (
  <Card className="p-5 transition-colors hover:border-white/[0.14]">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-medium text-cogniva-muted">{label}</p>
        <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-cogniva-text">
          {value}
        </p>
        <p className="mt-1.5 text-xs text-cogniva-subtle">{hint}</p>
      </div>
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${ICON_ACCENT[accent]}`}
      >
        <Icon className="h-4 w-4" />
      </div>
    </div>
  </Card>
);
