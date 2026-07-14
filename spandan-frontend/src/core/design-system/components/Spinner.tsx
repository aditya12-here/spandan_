import type { HTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../foundation/cn';

export interface SpinnerProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Diameter in tailwind units. Defaults to md. */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Visible label announced to screen readers. Defaults to "Loading". */
  label?: string;
}

const sizeMap = {
  xs: 'h-3 w-3',
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
} as const;

/**
 * Spinner — inline async indicator. Always carries a screen-reader label
 * even when visually hidden. Color follows currentColor so it inherits.
 */
export function Spinner({ size = 'md', label = 'Loading', className, ...rest }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn('inline-flex items-center gap-2 text-text-secondary', className)}
      {...rest}
    >
      <Loader2 className={cn('animate-spin text-current', sizeMap[size])} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}