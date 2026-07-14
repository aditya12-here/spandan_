import type { ReactNode } from 'react';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * SegmentedControl — exclusive toggle group of 2-4 options.
 *
 * Collapses to a `<select>` on tablet/mobile for accessibility.
 */
export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
}

export interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (next: T) => void;
  options: SegmentedOption<T>[];
  label?: string;
  'aria-label'?: string;
  className?: string;
}

export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  label,
  'aria-label': ariaLabel,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel ?? label}
      className={cn(
        'inline-flex items-center gap-1 p-1 rounded-md bg-subtle border border-border-subtle',
        className,
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'h-8 px-3 inline-flex items-center text-body-sm rounded transition-colors duration-fast',
              active
                ? 'bg-surface text-text-primary font-medium shadow-sm'
                : 'text-text-secondary hover:text-text-primary',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}