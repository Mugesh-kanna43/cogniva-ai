import React from 'react';

interface CognivaLogoProps {
  compact?: boolean;
}

export const CognivaLogo: React.FC<CognivaLogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cogniva-primary to-indigo-600 shadow-glow">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3l2.2 5.3L19.5 10.5l-5.3 2.2L12 18l-2.2-5.3L4.5 10.5l5.3-2.2L12 3z" />
          <circle cx="19" cy="5" r="1" fill="currentColor" />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold tracking-tight text-cogniva-text">
            Cogniva AI
          </div>
          <div className="truncate text-[11px] text-cogniva-muted">
            Knowledge Intelligence
          </div>
        </div>
      )}
    </div>
  );
};
