import type { ReactNode } from 'react';
import {
  AlertTriangle,
  AlertCircle,
  WifiOff,
  ShieldAlert,
  LockKeyhole,
  Radio,
  CircleX,
  X,
} from 'lucide-react';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * ErrorBanner — inline banner for non-blocking errors.
 *
 * Use for in-page errors (failed to load list, permission denied on a specific
 * action). For errors that block the entire page, use a Skeleton-then-ErrorState
 * pattern. For errors that should interrupt the user, use a Dialog or Toast.
 *
 * Accessibility: `role="alert"` + `aria-live="assertive"` so screen readers
 * announce the error. The "assertive" politeness is correct for errors per
 * Foundation's "realtime updates" guidance.
 */

export type ErrorBannerVariant =
  | 'network'
  | 'server'
  | 'permission'
  | 'auth'
  | 'realtime'
  | 'generic';

interface ErrorBannerProps {
  variant?: ErrorBannerVariant;
  /** Title — short, imperative. */
  title: string;
  /** Body — one sentence, what went wrong. */
  description?: string;
  /** Optional retry action — typically a Button. */
  retry?: ReactNode;
  /** Dismiss handler — when provided, shows the close button. */
  onDismiss?: () => void;
  className?: string;
}

const variantConfig: Record<
  ErrorBannerVariant,
  { Icon: typeof AlertCircle; className: string }
> = {
  network: { Icon: WifiOff, className: 'border-border-default bg-subtle text-text-primary' },
  server: {
    Icon: AlertCircle,
    className: 'border-feedback-error/30 bg-feedback-error-bg text-feedback-error',
  },
  permission: {
    Icon: ShieldAlert,
    className: 'border-feedback-warning/30 bg-feedback-warning-bg text-feedback-warning',
  },
  auth: {
    Icon: LockKeyhole,
    className: 'border-feedback-warning/30 bg-feedback-warning-bg text-feedback-warning',
  },
  realtime: {
    Icon: Radio,
    className: 'border-feedback-warning/30 bg-feedback-warning-bg text-feedback-warning',
  },
  generic: {
    Icon: AlertTriangle,
    className: 'border-feedback-error/30 bg-feedback-error-bg text-feedback-error',
  },
};

export function ErrorBanner({
  variant = 'generic',
  title,
  description,
  retry,
  onDismiss,
  className,
}: ErrorBannerProps) {
  const cfg = variantConfig[variant];
  const Icon = cfg.Icon;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        'flex items-start gap-3 p-4 border rounded-md',
        cfg.className,
        className,
      )}
    >
      <Icon className="h-5 w-5 mt-0.5 shrink-0" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <p className="text-body-sm font-medium m-0">{title}</p>
        {description && (
          <p className="text-body-sm m-0 mt-1 opacity-90">{description}</p>
        )}
        {retry && <div className="mt-3">{retry}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className={cn(
            'h-7 w-7 rounded inline-flex items-center justify-center shrink-0',
            'hover:bg-canvas/50 transition-colors duration-fast',
            'focus-visible:outline-2 focus-visible:outline-border-focus',
          )}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

/**
 * Inline variant — single-line, no card chrome. For use inside dense data
 * tables, list rows, or table cells.
 */
export function InlineError({ message, className }: { message: string; className?: string }) {
  return (
    <span
      role="alert"
      className={cn(
        'inline-flex items-center gap-1.5 text-caption text-feedback-error',
        className,
      )}
    >
      <CircleX className="h-3.5 w-3.5" aria-hidden="true" />
      {message}
    </span>
  );
}