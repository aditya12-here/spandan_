/**
 * Illustrations — empty-state, onboarding, error, and success visuals.
 *
 * v1 ships lightweight React SVG components. They use `currentColor` and
 * CSS variables from the design system where possible, so consumers can
 * theme them via the global theme tokens.
 */

import type { SVGProps } from 'react';

import type { ThemeVariant } from '../types';

type IllustrationBase = Omit<SVGProps<SVGSVGElement>, 'ref'> & {
  theme?: ThemeVariant;
  ariaLabel?: string;
  decorative?: boolean;
};

/**
 * Per-theme palette. Most colors reference design-system tokens via
 * CSS variables (the `var(...)` syntax) so the live theme wins. The
 * high-contrast variant uses raw hex to ensure visibility under
 * `forced-colors: active`.
 */
const PALETTE = {
  light: {
    bg: 'var(--color-surface, #F1F5F9)',
    stroke: 'var(--color-border-default, #94A3B8)',
    accent: 'var(--color-brand-primary, #3B82F6)',
    muted: 'var(--color-border-subtle, #CBD5E1)',
  },
  dark: {
    bg: 'var(--color-surface-dark, #1E293B)',
    stroke: 'var(--color-border-default-dark, #475569)',
    accent: 'var(--color-brand-primary-dark, #60A5FA)',
    muted: 'var(--color-border-subtle-dark, #334155)',
  },
  hc: {
    bg: '#FFFFFF',
    stroke: '#000000',
    accent: '#0000FF',
    muted: '#666666',
  },
} as const;

function pickPalette(theme: ThemeVariant | undefined) {
  if (theme === 'dark') return PALETTE.dark;
  if (theme === 'hc') return PALETTE.hc;
  return PALETTE.light;
}

/**
 * EmptyStateIllustration — used by `<EmptyState>` to signal "no data".
 */
export function EmptyStateIllustration({
  theme,
  ariaLabel = 'No content to show',
  decorative = true,
  className,
  ...rest
}: IllustrationBase) {
  const palette = pickPalette(theme);
  return (
    <svg
      role={decorative ? 'presentation' : 'img'}
      aria-label={decorative ? undefined : ariaLabel}
      aria-hidden={decorative || undefined}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 140"
      width="200"
      height="140"
      {...rest}
    >
      <rect x="20" y="20" width="160" height="100" rx="8" fill={palette.bg} />
      <rect x="36" y="40" width="80" height="8" rx="4" fill={palette.muted} />
      <rect x="36" y="56" width="120" height="6" rx="3" fill={palette.muted} />
      <rect x="36" y="68" width="100" height="6" rx="3" fill={palette.muted} />
      <circle cx="100" cy="100" r="14" fill={palette.accent} opacity="0.2" />
    </svg>
  );
}

/**
 * OnboardingIllustration — used by auth flow and first-run screens.
 */
export function OnboardingIllustration({
  theme,
  ariaLabel = 'Welcome to Spandan',
  decorative = false,
  className,
  ...rest
}: IllustrationBase) {
  const palette = pickPalette(theme);
  return (
    <svg
      role={decorative ? 'presentation' : 'img'}
      aria-label={decorative ? undefined : ariaLabel}
      aria-hidden={decorative || undefined}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 240 160"
      width="240"
      height="160"
      {...rest}
    >
      <rect x="20" y="30" width="200" height="110" rx="12" fill={palette.bg} />
      <circle cx="60" cy="80" r="18" fill={palette.accent} />
      <rect x="90" y="60" width="100" height="8" rx="4" fill={palette.muted} />
      <rect x="90" y="76" width="80" height="6" rx="3" fill={palette.muted} />
      <rect x="40" y="116" width="160" height="14" rx="7" fill={palette.accent} />
    </svg>
  );
}

/**
 * ErrorIllustration — used in error banners and 500 pages.
 */
export function ErrorIllustration({
  theme,
  ariaLabel = 'An error occurred',
  decorative = false,
  className,
  ...rest
}: IllustrationBase) {
  const palette = pickPalette(theme);
  return (
    <svg
      role={decorative ? 'presentation' : 'img'}
      aria-label={decorative ? undefined : ariaLabel}
      aria-hidden={decorative || undefined}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 140"
      width="200"
      height="140"
      {...rest}
    >
      <circle cx="100" cy="70" r="50" fill={palette.bg} stroke={palette.accent} strokeWidth="2" />
      <path
        d="M85 55 L115 85 M115 55 L85 85"
        stroke={palette.accent}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/**
 * SuccessIllustration — used after successful actions (login, submit).
 */
export function SuccessIllustration({
  theme,
  ariaLabel = 'Success',
  decorative = false,
  className,
  ...rest
}: IllustrationBase) {
  const palette = pickPalette(theme);
  return (
    <svg
      role={decorative ? 'presentation' : 'img'}
      aria-label={decorative ? undefined : ariaLabel}
      aria-hidden={decorative || undefined}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 140"
      width="200"
      height="140"
      {...rest}
    >
      <circle cx="100" cy="70" r="50" fill={palette.bg} stroke="#10B981" strokeWidth="2" />
      <path
        d="M78 72 L94 86 L122 58"
        stroke="#10B981"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export const ILLUSTRATION_NAMES = [
  'EmptyState',
  'Onboarding',
  'Error',
  'Success',
] as const;
export type IllustrationName = typeof ILLUSTRATION_NAMES[number];

export type IllustrationProps = IllustrationBase;