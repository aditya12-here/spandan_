import type { ReactNode } from 'react';
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from '@/core/design-system/components/Card';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * SelectableCard — looks like a Card, behaves like a radio/checkbox.
 *
 * Wraps a Card with selectable semantics. Use in selection workflows
 * (course picker, quiz picker, section picker).
 *
 * Selection:
 *   - `selection="single"` → `role="radio"` (one-of)
 *   - `selection="multi"`  → `role="checkbox"` (multi-of)
 *
 * Keyboard:
 *   - Enter or Space toggles selection
 *   - Disabled cards are not focusable
 *
 * Accessibility:
 *   - Proper role + aria-checked
 *   - Selected state announced
 */
export interface SelectableCardProps {
  title: string;
  description?: string;
  selection?: 'single' | 'multi';
  selected: boolean;
  onSelect: (next: boolean) => void;
  disabled?: boolean;
  children?: ReactNode;
  className?: string;
}

export function SelectableCard({
  title,
  description,
  selection = 'multi',
  selected,
  onSelect,
  disabled,
  children,
  className,
}: SelectableCardProps) {
  const role = selection === 'single' ? 'radio' : 'checkbox';
  const handleClick = () => {
    if (disabled) return;
    onSelect(!selected);
  };
  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div
      role={role}
      aria-checked={selected}
      aria-disabled={disabled ? true : undefined}
      tabIndex={disabled ? -1 : 0}
      onClick={handleClick}
      onKeyDown={handleKey}
      className={cn(
        'cursor-pointer select-none',
        disabled && 'cursor-not-allowed opacity-60',
      )}
    >
      <Card
        interactive
        className={cn(
          selected ? 'ring-2 ring-brand-primary border-brand-primary' : '',
          className,
        )}
      >
        <CardHeader>
          <div>
            <CardTitle>{title}</CardTitle>
            {description ? <CardDescription>{description}</CardDescription> : null}
          </div>
          <span
            aria-hidden="true"
            className={cn(
              'h-5 w-5 border flex items-center justify-center shrink-0',
              selection === 'single' ? 'rounded-full' : 'rounded-md',
              selected
                ? 'bg-brand-primary border-brand-primary text-text-inverse'
                : 'border-border-default',
            )}
          >
            {selected ? (
              <svg
                viewBox="0 0 16 16"
                width="12"
                height="12"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="3 8 7 12 13 4" />
              </svg>
            ) : null}
          </span>
        </CardHeader>
        {children ? <CardBody>{children}</CardBody> : null}
      </Card>
    </div>
  );
}