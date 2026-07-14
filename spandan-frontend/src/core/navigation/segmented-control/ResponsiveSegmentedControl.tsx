import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/core/design-system/foundation/cn';

export interface ResponsiveSegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
}

export interface ResponsiveSegmentedControlProps<T extends string> {
  value: T;
  onChange: (next: T) => void;
  options: ResponsiveSegmentedOption<T>[];
  label?: string;
  'aria-label'?: string;
  collapseBelow?: 'sm' | 'md' | 'lg';
  className?: string;
}

const breakpoints = {
  sm: 'max-sm:hidden',
  md: 'max-md:hidden',
  lg: 'max-lg:hidden',
};

export function ResponsiveSegmentedControl<T extends string>({
  value,
  onChange,
  options,
  label,
  'aria-label': ariaLabel,
  collapseBelow = 'md',
  className,
}: ResponsiveSegmentedControlProps<T>) {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  if (isMobile) {
    return (
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        aria-label={ariaLabel ?? label}
        className={cn(
          'h-9 px-3 rounded-md border border-border-default bg-surface text-body-sm text-text-primary',
          'focus:outline-none focus:ring-2 focus:ring-border-focus',
          className,
        )}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {typeof opt.label === 'string' ? opt.label : opt.value}
          </option>
        ))}
      </select>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel ?? label}
      className={cn(
        'inline-flex items-center gap-1 p-1 rounded-md bg-subtle border border-border-subtle',
        breakpoints[collapseBelow],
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

export function useSegmentedOptions<T extends string>(
  initial: T,
  _options: ResponsiveSegmentedOption<T>[],
): [T, (next: T) => void] {
  const [value, setValue] = useState<T>(initial);
  return [value, setValue];
}