// Public API for the Foundation layer.

export { cn } from './cn';
export { ThemeProvider, useTheme } from './ThemeProvider';
export { useReducedMotion } from './useReducedMotion';
export { containers, containerClass } from './container';
export { typography } from './typography';
export type { TypographyVariant } from './typography';
export {
  colors,
  space,
  radius,
  stroke,
  duration,
  ease,
  zIndex,
  breakpoints,
  focus,
  opacity,
  density,
} from './tokens';
export type { ThemeMode, ResolvedTheme } from './tokens';
export { STORAGE_KEY } from './tokens';