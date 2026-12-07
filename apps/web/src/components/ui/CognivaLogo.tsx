import React from 'react';

interface CognivaLogoProps {
  compact?: boolean;
}

export const CognivaLogo: React.FC<CognivaLogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cogniva-primary text-white shadow-sm">
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3l2.2 5.3L19.5 10.5l-5.3 2.2L12 18l-2.2-5.3L4.5 10.5l5.3-2.2L12 3z" />
        </svg>
      </div>
      {!compact && (
        <span className="truncate text-sm font-bold tracking-tight text-cogniva-text">
          COGNIVA <span className="font-medium text-cogniva-primary">AI</span>
        </span>
      )}
    </div>
  );
};
