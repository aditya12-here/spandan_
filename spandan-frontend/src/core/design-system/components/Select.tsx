import { forwardRef, useId, type SelectHTMLAttributes, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../foundation/cn';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string;
  hint?: string;
  invalid?: boolean;
  options: SelectOption[];
  placeholder?: string;
  /** Visible width (see Input for guidance) */
  selectSize?: 'sm' | 'md' | 'lg';
  children?: ReactNode;
}

const sizeMap = {
  sm: 'h-8 text-body-sm pl-3 pr-8',
  md: 'h-10 text-body pl-3.5 pr-9',
  lg: 'h-12 text-body pl-4 pr-10',
} as const;

/**
 * Select — native <select> wrapped with our design tokens. Native is the right call:
 * mobile gets the OS picker for free, keyboard navigation works out of the box, screen
 * readers handle it well. Replace with a custom listbox only if a real requirement appears.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    label,
    hint,
    invalid = false,
    options,
    placeholder,
    selectSize = 'md',
    id,
    className,
    disabled,
    required,
    children,
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const hintId = hint ? `${selectId}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label
          htmlFor={selectId}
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
        <select
          ref={ref}
          id={selectId}
          disabled={disabled}
          required={required}
          aria-invalid={invalid || undefined}
          aria-describedby={hintId}
          className={cn(
            'flex-1 bg-transparent outline-none text-text-primary w-full appearance-none cursor-pointer',
            sizeMap[selectSize],
            'disabled:cursor-not-allowed disabled:text-disabled-text',
            className,
          )}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled hidden>
              {placeholder}
            </option>
          )}
          {children ??
            options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
        </select>
        <ChevronDown
          className="absolute right-3 h-4 w-4 text-text-tertiary pointer-events-none"
          aria-hidden="true"
        />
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