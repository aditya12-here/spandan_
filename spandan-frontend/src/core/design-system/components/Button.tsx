import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/core/design-system/foundation/cn';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'text'
  | 'danger'
  | 'success';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner and disables interaction. */
  loading?: boolean;
  /** Strip to icon-square (e.g. close button); aria-label must be set. */
  iconOnly?: boolean;
  /** Visible label. Required for icon-only buttons (a11y). */
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-primary text-text-inverse hover:bg-brand-primary-hover active:bg-brand-primary-hover',
  secondary:
    'bg-brand-secondary text-text-inverse hover:bg-brand-secondary-hover active:bg-brand-secondary-hover',
  outline:
    'bg-transparent text-text-primary border border-border-default hover:bg-subtle active:bg-subtle',
  ghost: 'bg-transparent text-text-primary hover:bg-subtle active:bg-subtle',
  // True text button — no background, no border, just colored text. For tertiary
  // actions where a Button-shape affordance isn't needed (e.g. inline links).
  text: 'bg-transparent text-brand-primary hover:underline active:opacity-80 px-0',
  danger: 'bg-feedback-error text-text-inverse hover:opacity-90 active:opacity-80',
  success: 'bg-feedback-success text-text-inverse hover:opacity-90 active:opacity-80',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-body-sm gap-2',
  md: 'h-10 px-4 text-body-sm gap-2',
  lg: 'h-12 px-5 text-body gap-2.5',
};

const iconOnlySizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 w-8 p-0',
  md: 'h-10 w-10 p-0',
  lg: 'h-12 w-12 p-0',
};

/**
 * Button — the single source of truth for click affordances.
 * Variants map to intent (color). Sizes map to density (size).
 * Icon-only strips horizontal padding and locks the button to a square.
 *
 * All variants inherit Foundation interaction tokens; no custom hover/active styles.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    iconOnly = false,
    disabled,
    className,
    children,
    type = 'button',
    ...rest
  },
  ref,
) {
  const isDisabled = disabled || loading;
  const variantText = variant === 'text' || variant === 'ghost' ? 'text' : 'solid';

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        // base
        'inline-flex items-center justify-center font-medium rounded-md',
        'select-none whitespace-nowrap',
        'transition-[background-color,border-color,opacity] duration-fast ease-standard',
        'disabled:cursor-not-allowed disabled:opacity-50',
        // intent + density
        variantClasses[variant],
        iconOnly ? iconOnlySizeClasses[size] : sizeClasses[size],
        className,
      )}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span
        className={cn(
          loading && 'opacity-0',
          'inline-flex items-center gap-2',
          // When loading, screen readers should still see the children text.
          // aria-hidden flips when the loader replaces the label visually.
        )}
        aria-hidden={loading || undefined}
      >
        {children}
      </span>
      {/* visually hidden but readable to AT even when loading hides label */}
      {loading && <span className="sr-only">{variantText === 'text' ? 'Loading' : 'Loading'}</span>}
    </button>
  );
});