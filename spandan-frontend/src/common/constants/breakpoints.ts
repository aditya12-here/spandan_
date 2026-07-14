/**
 * Breakpoints — single source of truth for responsive breakpoint values.
 *
 * These values are mirrored in:
 *   - `core/design-system/foundation/tokens.ts` (as `breakpoints` object)
 *   - `core/design-system/foundation/tokens.css` (as CSS @theme variables)
 *   - `core/layout/hooks/useResponsiveBreakpoint.ts` (as `BREAKPOINT_WIDTHS`)
 *
 * Any change must be synchronized across all four locations.
 */

/** Named breakpoint identifier. */
export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

/** Minimum width (px) for each named breakpoint. */
export const BREAKPOINTS = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1440,
  '2xl': 1920,
} as const;

/**
 * Tailwind-compatible breakpoint prefix map.
 *
 * Use with `window.matchMedia()` for programmatic breakpoint checks:
 * @example
 *   const mdUp = window.matchMedia(`(min-width: ${BREAKPOINT_MEDIA.sm})`);
 */
export const BREAKPOINT_MEDIA = {
  xs: '(min-width: 0px)',
  sm: '(min-width: 640px)',
  md: '(min-width: 768px)',
  lg: '(min-width: 1024px)',
  xl: '(min-width: 1440px)',
  '2xl': '(min-width: 1920px)',
} as const;

// ========================
// Derived utility
// ========================

/**
 * Determine the active breakpoint from a viewport width.
 */
export function getBreakpoint(width: number): Breakpoint {
  if (width >= BREAKPOINTS['2xl']) return '2xl';
  if (width >= BREAKPOINTS.xl) return 'xl';
  if (width >= BREAKPOINTS.lg) return 'lg';
  if (width >= BREAKPOINTS.md) return 'md';
  if (width >= BREAKPOINTS.sm) return 'sm';
  return 'xs';
}
