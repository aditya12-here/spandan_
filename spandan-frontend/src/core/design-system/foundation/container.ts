import { containers } from './tokens';

/**
 * Spandan standard container widths for dashboard content.
 *
 * Used as `className="max-w-container-lg"` (registered via tokens.css `@layer utilities`)
 * or inline via the JS mirror:
 *
 *   <div style={{ maxWidth: containers.lg }}>…</div>
 */
export { containers };

/**
 * Convenience: max-width class names ready for Tailwind.
 *
 *   <div className={containerClass.lg}>…</div>
 */
export const containerClass = {
  xs: 'max-w-container-xs',
  sm: 'max-w-container-sm',
  md: 'max-w-container-md',
  lg: 'max-w-container-lg',
  xl: 'max-w-container-xl',
  '2xl': 'max-w-container-2xl',
} as const;