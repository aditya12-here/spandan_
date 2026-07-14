import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../foundation/cn';

export type BadgeVariant =
  | 'neutral'
  | 'brand'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'live';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  /** Optional dot before the label (e.g. for status). When variant is 'live', dot is required and pulses. */
  dot?: boolean;
  children: ReactNode;
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral: 'bg-subtle text-text-secondary',
  brand: 'bg-feedback-info-bg text-feedback-info',
  success: 'bg-feedback-success-bg text-feedback-success',
  warning: 'bg-feedback-warning-bg text-feedback-warning',
  error: 'bg-feedback-error-bg text-feedback-error',
  info: 'bg-feedback-info-bg text-feedback-info',
  live: 'bg-feedback-success-bg text-feedback-success',
};

const dotClasses: Record<BadgeVariant, string> = {
  neutral: 'bg-text-tertiary',
  brand: 'bg-feedback-info',
  success: 'bg-feedback-success',
  warning: 'bg-feedback-warning',
  error: 'bg-feedback-error',
  info: 'bg-feedback-info',
  live: 'bg-feedback-success',
};

/**
 * Badge — short status / count / category label.
 * Pair with icon or label, never color alone (a11y).
 *
 * The 'live' variant auto-renders a pulsing dot — used for the Realtime Connection Badge.
 */
export function Badge({
  variant = 'neutral',
  dot = false,
  className,
  children,
  ...rest
}: BadgeProps) {
  const showDot = dot || variant === 'live';
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full',
        'text-caption font-medium',
        variantClasses[variant],
        className,
      )}
      {...rest}
    >
      {showDot && (
        <span
          aria-hidden="true"
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            dotClasses[variant],
            variant === 'live' && 'animate-pulse',
          )}
        />
      )}
      {children}
    </span>
  );
}