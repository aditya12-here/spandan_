/**
 * Typography class compositions.
 *
 * Standardized class names for distinct semantic text roles.
 * Use these instead of building class strings in components.
 *
 * Each variant pairs a size token with a weight for consistent rendering.
 */

export const typography = {
  /** Page-level hero number (dashboards). */
  display1: 'text-display-1 font-bold text-text-primary tabular-nums leading-none',
  display2: 'text-display-2 font-bold text-text-primary tabular-nums leading-none',
  display3: 'text-display-3 font-semibold text-text-primary tabular-nums leading-tight',
  h1: 'text-h1 font-semibold text-text-primary leading-tight',
  h2: 'text-h2 font-semibold text-text-primary leading-tight',
  h3: 'text-h3 font-semibold text-text-primary leading-snug',
  h4: 'text-h4 font-semibold text-text-primary leading-snug',
  h5: 'text-h5 font-medium text-text-primary',
  h6: 'text-h6 font-medium text-text-primary',

  /** Body copy. */
  body: 'text-body text-text-primary',
  bodyMuted: 'text-body text-text-secondary',
  bodySm: 'text-body-sm text-text-secondary',
  bodySmPrimary: 'text-body-sm text-text-primary',

  /** Captions and helper text. */
  caption: 'text-caption text-text-tertiary uppercase tracking-wide',
  captionDefault: 'text-caption text-text-secondary',

  /** Form labels — visible labels paired with controls. */
  label: 'text-body-sm font-medium text-text-primary',
  labelMuted: 'text-body-sm font-medium text-text-secondary',

  /** Button text — sized per button-density. */
  buttonLg: 'text-body font-semibold',
  buttonMd: 'text-body-sm font-semibold',
  buttonSm: 'text-caption font-semibold uppercase tracking-wide',

  /** Table cells. */
  tableHeader: 'text-caption font-semibold uppercase tracking-wide text-text-secondary',
  tableCell: 'text-body-sm text-text-primary tabular-nums',
  tableCellMuted: 'text-body-sm text-text-secondary tabular-nums',

  /** Chart labels. */
  chartAxis: 'text-caption text-text-tertiary tabular-nums',
  chartLegend: 'text-body-sm text-text-secondary',

  /** Numeric — uses tabular-nums for stable width. */
  numeric: 'tnum font-semibold text-text-primary',
  numericMuted: 'tnum text-text-secondary',
  numericSm: 'text-body-sm tnum text-text-primary',
  numericLg: 'text-h3 tnum font-bold text-text-primary',

  /** Code / mono. */
  code: 'font-mono text-body-sm text-text-primary bg-subtle px-1.5 py-0.5 rounded',
  codeBlock: 'font-mono text-body-sm text-text-primary bg-subtle p-3 rounded-md block overflow-x-auto',
} as const;

export type TypographyVariant = keyof typeof typography;