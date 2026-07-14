/**
 * Spandan Foundation Tokens — TypeScript mirror of the CSS @theme block.
 *
 * Use this when you need token values in JS (e.g. inline styles, charting libs,
 * canvas, conditional logic). Never hardcode hex values — read from here.
 *
 * The CSS file at `./tokens.css` is the source of truth. This file is a typed
 * mirror and must be updated together with it.
 */

import { BREAKPOINTS } from '@/common/constants/breakpoints';
import { STORAGE_KEY_THEME_LEGACY } from '@/common/constants/storageKeys';

export const colors = {
  brand: {
    primary: 'var(--color-brand-primary)',
    primaryHover: 'var(--color-brand-primary-hover)',
    secondary: 'var(--color-brand-secondary)',
    secondaryHover: 'var(--color-brand-secondary-hover)',
  },
  bg: {
    canvas: 'var(--color-canvas)',
    surface: 'var(--color-surface)',
    elevated: 'var(--color-elevated)',
    subtle: 'var(--color-subtle)',
    overlay: 'var(--color-overlay)',
  },
  text: {
    primary: 'var(--color-text-primary)',
    secondary: 'var(--color-text-secondary)',
    tertiary: 'var(--color-text-tertiary)',
    inverse: 'var(--color-text-inverse)',
    brand: 'var(--color-text-brand)',
  },
  border: {
    subtle: 'var(--color-border-subtle)',
    default: 'var(--color-border-default)',
    strong: 'var(--color-border-strong)',
    focus: 'var(--color-border-focus)',
  },
  feedback: {
    success: 'var(--color-feedback-success)',
    successBg: 'var(--color-feedback-success-bg)',
    warning: 'var(--color-feedback-warning)',
    warningBg: 'var(--color-feedback-warning-bg)',
    error: 'var(--color-feedback-error)',
    errorBg: 'var(--color-feedback-error-bg)',
    info: 'var(--color-feedback-info)',
    infoBg: 'var(--color-feedback-info-bg)',
  },
  disabled: {
    bg: 'var(--color-disabled-bg)',
    text: 'var(--color-disabled-text)',
    border: 'var(--color-disabled-border)',
  },
  /** Realtime semantic colors — distinct from generic feedback. */
  realtime: {
    connected: 'var(--color-rt-connected)',
    connectedBg: 'var(--color-rt-connected-bg)',
    reconnecting: 'var(--color-rt-reconnecting)',
    reconnectingBg: 'var(--color-rt-reconnecting-bg)',
    offline: 'var(--color-rt-offline)',
    offlineBg: 'var(--color-rt-offline-bg)',
    error: 'var(--color-rt-error)',
    errorBg: 'var(--color-rt-error-bg)',
    syncing: 'var(--color-rt-syncing)',
    syncingBg: 'var(--color-rt-syncing-bg)',
  },
  /** Analytics semantic palette — engagement, accuracy, performance, mastery. */
  analytics: {
    engagement: 'var(--color-analytics-engagement)',
    engagementBg: 'var(--color-analytics-engagement-bg)',
    accuracy: 'var(--color-analytics-accuracy)',
    accuracyBg: 'var(--color-analytics-accuracy-bg)',
    performance: 'var(--color-analytics-performance)',
    performanceBg: 'var(--color-analytics-performance-bg)',
    mastery: 'var(--color-analytics-mastery)',
    masteryBg: 'var(--color-analytics-mastery-bg)',
    attention: 'var(--color-analytics-attention)',
    attentionBg: 'var(--color-analytics-attention-bg)',
  },
  /** Educational domain colors — review, generation, discussion, intervention, etc. */
  educational: {
    review: 'var(--color-edu-review)',
    reviewBg: 'var(--color-edu-review-bg)',
    generation: 'var(--color-edu-generation)',
    generationBg: 'var(--color-edu-generation-bg)',
    discussion: 'var(--color-edu-discussion)',
    discussionBg: 'var(--color-edu-discussion-bg)',
    intervention: 'var(--color-edu-intervention)',
    interventionBg: 'var(--color-edu-intervention-bg)',
    section: 'var(--color-edu-section)',
    sectionBg: 'var(--color-edu-section-bg)',
    transcript: 'var(--color-edu-transcript)',
    transcriptBg: 'var(--color-edu-transcript-bg)',
    learning: 'var(--color-edu-learning)',
    learningBg: 'var(--color-edu-learning-bg)',
    evaluation: 'var(--color-edu-evaluation)',
    evaluationBg: 'var(--color-edu-evaluation-bg)',
  },
  chart: [
    'var(--color-chart-1)',
    'var(--color-chart-2)',
    'var(--color-chart-3)',
    'var(--color-chart-4)',
    'var(--color-chart-5)',
    'var(--color-chart-6)',
    'var(--color-chart-7)',
    'var(--color-chart-8)',
  ] as const,
} as const;

export const space = {
  0: 'var(--space-0)',
  1: 'var(--space-1)',
  2: 'var(--space-2)',
  3: 'var(--space-3)',
  4: 'var(--space-4)',
  5: 'var(--space-5)',
  6: 'var(--space-6)',
  7: 'var(--space-7)',
  8: 'var(--space-8)',
  9: 'var(--space-9)',
  10: 'var(--space-10)',
  11: 'var(--space-11)',
  12: 'var(--space-12)',
  13: 'var(--space-13)',
  14: 'var(--space-14)',
} as const;

export const radius = {
  sm: 'var(--radius-sm)',
  md: 'var(--radius-md)',
  lg: 'var(--radius-lg)',
  xl: 'var(--radius-xl)',
  full: 'var(--radius-full)',
} as const;

export const stroke = {
  hairline: 'var(--stroke-hairline)',
  default: 'var(--stroke-default)',
  heavy: 'var(--stroke-heavy)',
} as const;

/** Container widths for dashboard sections and feed layouts. */
export const containers = {
  xs: 'var(--container-xs)',
  sm: 'var(--container-sm)',
  md: 'var(--container-md)',
  lg: 'var(--container-lg)',
  xl: 'var(--container-xl)',
  '2xl': 'var(--container-2xl)',
} as const;

export const duration = {
  instant: 'var(--duration-instant)',
  fast: 'var(--duration-fast)',
  base: 'var(--duration-base)',
  slow: 'var(--duration-slow)',
  slower: 'var(--duration-slower)',
} as const;

export const ease = {
  standard: 'var(--ease-standard)',
  emphasized: 'var(--ease-emphasized)',
  exit: 'var(--ease-exit)',
  spring: 'var(--ease-spring)',
} as const;

export const zIndex = {
  base: 'var(--z-base)',
  dropdown: 'var(--z-dropdown)',
  sticky: 'var(--z-sticky)',
  overlay: 'var(--z-overlay)',
  modal: 'var(--z-modal)',
  popover: 'var(--z-popover)',
  toast: 'var(--z-toast)',
  tooltip: 'var(--z-tooltip)',
} as const;

export const breakpoints = BREAKPOINTS;

export const focus = {
  ringWidth: 'var(--focus-ring-width)',
  ringOffset: 'var(--focus-ring-offset)',
  ringColor: 'var(--focus-ring-color)',
} as const;

export const opacity = {
  disabled: 'var(--opacity-disabled)',
  muted: 'var(--opacity-muted)',
  backdrop: 'var(--opacity-backdrop)',
} as const;

export const density = {
  compact: 'var(--density-compact)',
  comfortable: 'var(--density-comfortable)',
  spacious: 'var(--density-spacious)',
} as const;

export type ThemeMode = 'light' | 'dark' | 'system' | 'hc';
export type ResolvedTheme = 'light' | 'dark' | 'hc';

export const STORAGE_KEY = STORAGE_KEY_THEME_LEGACY;