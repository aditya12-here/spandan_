/**
 * Logo — application mark and wordmark with theme variants.
 *
 * Components read the active theme from `useThemeStore` and render the
 * correct variant. The ResolvedTheme from the store is `'light' | 'dark'`;
 * `'hc'` (high-contrast) is reserved for the design-system `data-theme="hc"`
 * attribute; when active, the components render the HC palette.
 */

import type { SVGProps } from 'react';
import { useThemeStore } from '@/core/state/stores/themeStore';
import { ASSETS_FALLBACK_APP_NAME } from '../constants';
import type { ThemeVariant } from '../types';

export interface LogoMarkProps extends Omit<SVGProps<SVGSVGElement>, 'ref'> {
  /** Force a specific theme variant; defaults to the active resolved theme. */
  theme?: ThemeVariant;
  /** Optional override for `aria-label`. */
  ariaLabel?: string;
}

/**
 * Map the theme store's `mode` to a `ThemeVariant` for asset selection.
 */
function resolveVariant(mode: string, resolved: string): ThemeVariant {
  if (mode === 'hc') return 'hc';
  if (resolved === 'dark') return 'dark';
  return 'light';
}

/** Mark palette per theme. The light palette mirrors design-system tokens. */
const PALETTE = {
  light: { fg: 'var(--color-canvas-fg, #0F172A)', accent: 'var(--color-brand-primary, #3B82F6)' },
  dark: { fg: 'var(--color-canvas-fg-dark, #F1F5F9)', accent: 'var(--color-brand-primary-dark, #60A5FA)' },
  hc: { fg: '#000000', accent: '#FFFF00' },
} as const;

export function LogoMark({
  theme,
  ariaLabel,
  className,
  ...rest
}: LogoMarkProps) {
  const mode = useThemeStore((s) => s.mode);
  const resolved = useThemeStore((s) => s.resolved);
  const effectiveTheme: ThemeVariant = theme ?? resolveVariant(mode, resolved);
  const palette = PALETTE[effectiveTheme];

  const label = ariaLabel ?? `${ASSETS_FALLBACK_APP_NAME} logo (${effectiveTheme})`;

  return (
    <svg
      role="img"
      aria-label={label}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      {...rest}
    >
      <title>{label}</title>
      <circle cx="32" cy="32" r="30" fill={palette.fg} />
      <path d="M32 14 L46 38 L18 38 Z" fill={palette.accent} />
      <circle cx="32" cy="42" r="6" fill={palette.accent} />
    </svg>
  );
}

export interface LogoWordmarkProps extends Omit<SVGProps<SVGSVGElement>, 'ref'> {
  theme?: ThemeVariant;
  ariaLabel?: string;
}

export function LogoWordmark({
  theme,
  ariaLabel,
  className,
  ...rest
}: LogoWordmarkProps) {
  const mode = useThemeStore((s) => s.mode);
  const resolved = useThemeStore((s) => s.resolved);
  const effectiveTheme: ThemeVariant = theme ?? resolveVariant(mode, resolved);
  const palette = PALETTE[effectiveTheme];

  const label = ariaLabel ?? `${ASSETS_FALLBACK_APP_NAME} wordmark (${effectiveTheme})`;

  return (
    <svg
      role="img"
      aria-label={label}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 64"
      {...rest}
    >
      <title>{label}</title>
      <g>
        <circle cx="32" cy="32" r="30" fill={palette.fg} />
        <path d="M32 14 L46 38 L18 38 Z" fill={palette.accent} />
        <circle cx="32" cy="42" r="6" fill={palette.accent} />
      </g>
      <text
        x="80"
        y="44"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontSize="28"
        fontWeight="700"
        fill={palette.fg}
      >
        {ASSETS_FALLBACK_APP_NAME}
      </text>
    </svg>
  );
}

/** Direct URL accessor for the application favicon (single variant). */
export function getLogoMarkUrl(): string {
  return '/favicon.svg';
}

/** Wordmark URL per theme variant. */
export function getLogoWordmarkUrl(variant: ThemeVariant = 'light'): string {
  return `/assets/images/logo/logo-wordmark-${variant}.svg`;
}
