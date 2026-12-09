/**
 * Shared Cogniva AI design tokens used across Web (Phase 1) and Mobile (Phase 2).
 */
export const COGNIVA_LIGHT_COLORS = {
  background: '#F5F7FB',
  sidebar: '#FFFFFF',
  card: '#FFFFFF',
  secondaryCard: '#F8FAFC',
  border: '#E2E8F0',
  primary: '#4F46E5',
  primaryHover: '#4338CA',
  primarySoft: 'rgba(79, 70, 229, 0.10)',
  secondary: '#4F46E5',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
} as const;

export const COGNIVA_DARK_COLORS = {
  background: '#090914',
  sidebar: '#080812',
  card: '#141421',
  secondaryCard: '#1B1A2B',
  border: '#25243A',
  primary: '#8955E9',
  primaryHover: '#7743D9',
  primarySoft: 'rgba(137, 85, 233, 0.18)',
  secondary: '#A78BFA',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  textPrimary: '#F5F3FF',
  textSecondary: '#A4A1B5',
  textMuted: '#73708A',
} as const;

export const COGNIVA_COLORS = COGNIVA_DARK_COLORS;

export type CognivaThemeMode = 'light' | 'dark';

export interface CognivaPalette {
  background: string;
  sidebar: string;
  card: string;
  secondaryCard: string;
  border: string;
  primary: string;
  primaryHover: string;
  primarySoft: string;
  secondary: string;
  success: string;
  warning: string;
  error: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
}

export function getCognivaPalette(mode: CognivaThemeMode): CognivaPalette {
  return mode === 'dark' ? COGNIVA_DARK_COLORS : COGNIVA_LIGHT_COLORS;
}

export const COGNIVA_BRAND = {
  name: 'Cogniva AI',
  fullName: 'Enterprise AI Knowledge & Research Intelligence Platform',
  tagline: 'Transform Documents Into Intelligence.',
} as const;
