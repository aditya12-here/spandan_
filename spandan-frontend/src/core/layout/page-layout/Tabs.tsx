import { useId, useState, type ReactNode } from 'react';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * Tabs — page-level tab primitive.
 *
 * Lighter than the navigation-system `Tabs` (which is route-bound).
 * This one is fully controlled with no router dependency — for use
 * inside pages that switch between sibling views.
 */
interface TabItem {
  id: string;
  label: ReactNode;
  badge?: ReactNode;
}

interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** Renders the active panel. Caller controls content. */
  variant?: 'pill' | 'underline';
  className?: string;
}

export function Tabs({
  items,
  value,
  defaultValue,
  onChange,
  variant = 'underline',
  className,
}: TabsProps) {
  const baseId = useId();
  const [internal, setInternal] = useState<string | undefined>(defaultValue ?? items[0]?.id);
  const active = value ?? internal;

  const select = (id: string) => {
    setInternal(id);
    onChange?.(id);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = items.findIndex((it) => it.id === active);
    if (idx < 0) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      select(items[(idx + 1) % items.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      select(items[(idx - 1 + items.length) % items.length].id);
    } else if (e.key === 'Home') {
      e.preventDefault();
      select(items[0].id);
    } else if (e.key === 'End') {
      e.preventDefault();
      select(items[items.length - 1].id);
    }
  };

  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      onKeyDown={onKeyDown}
      className={cn(
        variant === 'pill'
          ? 'inline-flex items-center gap-1 p-1 bg-subtle rounded-md border border-border-subtle'
          : 'flex items-center gap-1 border-b border-border-subtle',
        className,
      )}
    >
      {items.map((it) => {
        const isActive = it.id === active;
        return (
          <button
            key={it.id}
            type="button"
            role="tab"
            id={`${baseId}-tab-${it.id}`}
            aria-selected={isActive}
            aria-controls={`${baseId}-panel-${it.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => select(it.id)}
            className={cn(
              'inline-flex items-center gap-2 h-9 px-3 text-body-sm transition-colors duration-fast',
              variant === 'pill'
                ? cn(
                    'rounded',
                    isActive
                      ? 'bg-surface text-text-primary font-medium shadow-sm'
                      : 'text-text-secondary hover:text-text-primary',
                  )
                : cn(
                    'border-b-2 -mb-px',
                    isActive
                      ? 'text-text-primary font-medium border-brand-primary'
                      : 'text-text-secondary border-transparent hover:text-text-primary',
                  ),
            )}
          >
            <span>{it.label}</span>
            {it.badge ? (
              <span className="text-caption px-1.5 py-0.5 rounded-full bg-subtle text-text-secondary">
                {it.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/**
 * TabPanel — the content area for a Tabs primitive.
 *
 * Caller renders one per item; only the active panel's children render.
 */
interface TabPanelProps {
  tabId: string;
  tabsId: string;
  active: string;
  children: ReactNode;
  className?: string;
}

export function TabPanel({ tabId, tabsId, active, children, className }: TabPanelProps) {
  if (tabId !== active) return null;
  return (
    <div
      role="tabpanel"
      id={`${tabsId}-panel-${tabId}`}
      aria-labelledby={`${tabsId}-tab-${tabId}`}
      className={cn('pt-4', className)}
    >
      {children}
    </div>
  );
}