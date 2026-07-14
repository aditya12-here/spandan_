export const DURATION_INSTANT = 0 as const;
export const DURATION_FAST = 100 as const;
export const DURATION_BASE = 150 as const;
export const DURATION_SLOW = 250 as const;
export const DURATION_SLOWER = 400 as const;

export const EASE_STANDARD = 'cubic-bezier(0.4, 0, 0.2, 1)' as const;
export const EASE_EMPHASIZED = 'cubic-bezier(0.16, 1, 0.3, 1)' as const;
export const EASE_EXIT = 'cubic-bezier(0, 0, 0.2, 1)' as const;
export const EASE_SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)' as const;

export const MOTION_PRESETS = {
  countUp: { duration: DURATION_SLOWER, easing: EASE_EMPHASIZED },
  progressFill: { duration: DURATION_SLOWER, easing: EASE_STANDARD },
  realtimeChange: { duration: DURATION_SLOW, easing: EASE_STANDARD },
  cardHover: { duration: DURATION_FAST, easing: EASE_STANDARD },
  timelineExpand: { duration: DURATION_SLOW, easing: EASE_STANDARD },
  flip: { duration: DURATION_BASE, easing: EASE_STANDARD },
  slideIn: { duration: DURATION_BASE, easing: EASE_STANDARD },
  indeterminateSweep: { duration: 1500, easing: EASE_STANDARD },
  pulse: { duration: 1500, easing: EASE_STANDARD },
} as const;
