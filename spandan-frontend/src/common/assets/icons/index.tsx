/**
 * Branded icons — application-specific glyphs not present in lucide-react.
 *
 * v1 ships three placeholder React components. These are intentionally
 * lightweight inline SVGs so they tree-shake per-consumer. Real branded
 * glyphs replace these in v2.
 */

import type { SVGProps } from 'react';

import type { ThemeVariant } from '../types';

type BrandedIconBase = Omit<SVGProps<SVGSVGElement>, 'ref'> & {
  /** Optional explicit theme; defaults to inherited `currentColor`. */
  theme?: ThemeVariant;
  /** Optional override for `aria-label`; defaults to a generic label. */
  ariaLabel?: string;
};

/**
 * Resolve a fill color from theme. CSS variables allow the icon to follow
 * the active theme; the high-contrast theme uses raw black to ensure
 * visibility under `forced-colors: active`.
 */
function resolveFill(theme: ThemeVariant | undefined): string {
  if (theme === 'dark') return 'var(--color-text-primary-dark, #F1F5F9)';
  if (theme === 'hc') return '#000000';
  return 'var(--color-text-primary, #0F172A)';
}

/**
 * RoleBadge — small glyph indicating a user's role (student / teacher / admin).
 */
export function RoleBadge({
  theme,
  ariaLabel,
  className,
  fill,
  ...rest
}: BrandedIconBase) {
  return (
    <svg
      role="img"
      aria-label={ariaLabel ?? 'Role badge'}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      {...rest}
    >
      <title>{ariaLabel ?? 'Role badge'}</title>
      <circle cx="12" cy="9" r="4" fill={fill ?? resolveFill(theme)} />
      <path
        d="M4 20 C4 16 8 14 12 14 C16 14 20 16 20 20 L20 22 L4 22 Z"
        fill={fill ?? resolveFill(theme)}
      />
    </svg>
  );
}

/**
 * Streak — flame / progress glyph used in streaks / consistency visuals.
 */
export function Streak({
  theme,
  ariaLabel,
  className,
  fill,
  ...rest
}: BrandedIconBase) {
  return (
    <svg
      role="img"
      aria-label={ariaLabel ?? 'Streak'}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      {...rest}
    >
      <title>{ariaLabel ?? 'Streak'}</title>
      <path
        d="M12 2 C13 6 17 7 17 12 C17 16 14 19 12 19 C10 19 7 16 7 12 C7 9 9 8 9 5 C11 6 12 4 12 2 Z"
        fill={fill ?? '#F97316'}
      />
    </svg>
  );
}

/**
 * LiveSessionIcon — pulsing glyph indicating a live session is in progress.
 * The visual "pulse" is via CSS animation; consumers wire it via `className`.
 */
export function LiveSessionIcon({
  theme,
  ariaLabel,
  className,
  fill,
  ...rest
}: BrandedIconBase) {
  return (
    <svg
      role="img"
      aria-label={ariaLabel ?? 'Live session'}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      {...rest}
    >
      <title>{ariaLabel ?? 'Live session'}</title>
      <circle cx="12" cy="12" r="6" fill={fill ?? '#EF4444'} />
      <circle
        cx="12"
        cy="12"
        r="10"
        fill="none"
        stroke={fill ?? '#EF4444'}
        strokeWidth="2"
        opacity="0.5"
      />
    </svg>
  );
}

/**
 * Map of branded icon names to component references. Useful for
 * programmatic icon resolution.
 */
export const BRANDED_ICON_NAMES = ['RoleBadge', 'Streak', 'LiveSessionIcon'] as const;
export type BrandedIconName = typeof BRANDED_ICON_NAMES[number];

export function getBrandedIcon(name: BrandedIconName) {
  switch (name) {
    case 'RoleBadge':
      return RoleBadge;
    case 'Streak':
      return Streak;
    case 'LiveSessionIcon':
      return LiveSessionIcon;
    default:
      return undefined;
  }
}