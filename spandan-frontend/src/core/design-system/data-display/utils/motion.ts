/**
 * Animation presets for Data Display Components.
 *
 * Pure CSS — no framer-motion. Uses Foundation tokens (CSS variables) for
 * durations and easings so theme changes propagate automatically.
 *
 * `prefers-reduced-motion: reduce` is handled globally by the Foundation
 * tokens.css (`--duration-instant` collapses to 0ms under reduced motion).
 */

const cssVar = (name: string) => `var(--${name})`;

export const motionPresets = {
  countUp: {
    duration: 600,
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },
  progressFill: {
    duration: 600,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
  realtimeChange: {
    duration: 250,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
  cardHover: {
    duration: 150,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
  timelineExpand: {
    duration: 250,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
  flip: {
    duration: 300,
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },
  slideIn: {
    duration: 300,
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },
  indeterminateSweep: {
    duration: 1500,
    easing: 'linear',
  },
  pulse: {
    duration: 1500,
    easing: 'ease-in-out',
  },
} as const;

export const durationTokens = {
  instant: cssVar('duration-instant'),
  fast: cssVar('duration-fast'),
  base: cssVar('duration-base'),
  slow: cssVar('duration-slow'),
  slower: cssVar('duration-slower'),
} as const;

export const easeTokens = {
  standard: cssVar('ease-standard'),
  emphasized: cssVar('ease-emphasized'),
  exit: cssVar('ease-exit'),
  spring: cssVar('ease-spring'),
} as const;

export type MotionPreset = keyof typeof motionPresets;

/**
 * Build a CSS transition string from a preset.
 * Example:  cssTransition('opacity', 'cardHover')
 *           => "opacity 150ms cubic-bezier(0.4, 0, 0.2, 1)"
 */
export function cssTransition(property: string, preset: MotionPreset): string {
  const p = motionPresets[preset];
  return `${property} ${p.duration}ms ${p.easing}`;
}