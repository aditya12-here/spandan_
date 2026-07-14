import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../foundation/cn';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  /** Shown below the input. Becomes error-styled when `invalid` is true. */
  hint?: string;
  invalid?: boolean;
  /** Optional icon or button rendered inside the input on the left */
  leftAdornment?: ReactNode;
  /** Optional icon or button rendered inside the input on the right */
  rightAdornment?: ReactNode;
  /** Visible width — pick 'sm' for compact forms, 'md' for default, 'lg' for hero inputs */
  inputSize?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 'h-8 text-body-sm px-3',
  md: 'h-10 text-body px-3.5',
  lg: 'h-12 text-body px-4',
} as const;

/**
 * Input — text input with label, hint, validation states, and adornment slots.
 * Always pairs a visible <label> with the input via htmlFor/id (a11y).
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, invalid = false, leftAdornment, rightAdornment, inputSize = 'md', id, className, disabled, required, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = hint ? `${inputId}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label
          htmlFor={inputId}
          className={cn(
            'text-body-sm font-medium text-text-primary',
            disabled && 'text-disabled-text',
          )}
        >
          {label}
          {required && (
            <span className="text-feedback-error ml-0.5" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div
        className={cn(
          'relative flex items-center w-full rounded-md border bg-surface',
          'transition-colors duration-fast ease-standard',
          invalid
            ? 'border-feedback-error focus-within:border-feedback-error focus-within:ring-2 focus-within:ring-feedback-error/20'
            : 'border-border-default focus-within:border-border-focus focus-within:ring-2 focus-within:ring-border-focus/20',
          disabled && 'bg-disabled-bg cursor-not-allowed',
        )}
      >
        {leftAdornment && (
          <span className="flex items-center pl-3 text-text-tertiary" aria-hidden="true">
            {leftAdornment}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          required={required}
          aria-invalid={invalid || undefined}
          aria-describedby={hintId}
          className={cn(
            'flex-1 bg-transparent outline-none text-text-primary placeholder:text-text-tertiary w-full',
            sizeMap[inputSize],
            leftAdornment ? 'pl-2' : '',
            rightAdornment ? 'pr-2' : '',
            'disabled:cursor-not-allowed disabled:text-disabled-text',
            className,
          )}
          {...rest}
        />
        {rightAdornment && (
          <span className="flex items-center pr-3 text-text-tertiary">{rightAdornment}</span>
        )}
      </div>
      {hint && (
        <p
          id={hintId}
          className={cn(
            'text-caption',
            invalid ? 'text-feedback-error' : 'text-text-secondary',
          )}
        >
          {hint}
        </p>
      )}
    </div>
  );
});