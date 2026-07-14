/**
 * Variant styles for Data Display Components.
 *
 * Centralized so changes to visual language (e.g. spacing, color treatments)
 * are made in one place. All Tailwind classes reference Foundation tokens via
 * the @theme mapping in tokens.css — no hardcoded colors.
 */

export const cardSizeClasses = {
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-5',
  xl: 'p-6',
} as const;

export const cardVariantClasses = {
  default: 'bg-surface border border-border-subtle',
  elevated: 'bg-elevated border border-border-subtle shadow-sm',
  subtle: 'bg-subtle border border-transparent',
  outlined: 'bg-transparent border border-border-default',
} as const;

export const trendColorClasses = {
  up: 'text-feedback-success',
  down: 'text-feedback-error',
  flat: 'text-text-tertiary',
} as const;

export const trendBgClasses = {
  up: 'bg-feedback-success-bg',
  down: 'bg-feedback-error-bg',
  flat: 'bg-subtle',
} as const;

export const stateClasses = {
  loading: 'cursor-wait',
  empty: 'opacity-70',
  error: 'border border-feedback-error',
  disabled: 'opacity-50 pointer-events-none',
  selected: 'ring-2 ring-brand-primary',
} as const;

export type DataDisplayState =
  | 'default'
  | 'hover'
  | 'focus'
  | 'loading'
  | 'empty'
  | 'success'
  | 'warning'
  | 'error'
  | 'disabled'
  | 'selected';