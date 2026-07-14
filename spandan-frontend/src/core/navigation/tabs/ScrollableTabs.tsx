import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/core/design-system/foundation/cn';

export interface ScrollableTabItem {
  id: string;
  label: ReactNode;
  badge?: ReactNode;
}

interface ScrollableTabsProps {
  items: ScrollableTabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  className?: string;
}

let idCounter = 0;

export function ScrollableTabs({
  items,
  value,
  defaultValue,
  onChange,
  className,
}: ScrollableTabsProps) {
  const baseId = useRef(`scrollable-tabs-${++idCounter}`);
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.id);
  const active = value ?? internal;
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [scrollState, setScrollState] = useState({ left: false, right: false });

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const update = () => {
      setScrollState({
        left: el.scrollLeft > 0,
        right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
      });
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      ro.disconnect();
    };
  }, [items.length]);

  const select = (id: string) => {
    setInternal(id);
    onChange?.(id);
  };

  const scrollBy = (delta: number) => {
    scrollerRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const scrollToTab = (id: string) => {
    const el = scrollerRef.current?.querySelector<HTMLButtonElement>(
      `[data-tab-id="${id}"]`,
    );
    if (el && scrollerRef.current) {
      const parent = scrollerRef.current;
      const left = el.offsetLeft - parent.offsetLeft - 16;
      parent.scrollTo({ left, behavior: 'smooth' });
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = items.findIndex((it) => it.id === active);
    if (idx < 0) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = items[Math.min(idx + 1, items.length - 1)];
      select(next.id);
      scrollToTab(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = items[Math.max(idx - 1, 0)];
      select(next.id);
      scrollToTab(next.id);
    } else if (e.key === 'Home') {
      e.preventDefault();
      select(items[0].id);
      scrollToTab(items[0].id);
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = items[items.length - 1];
      select(last.id);
      scrollToTab(last.id);
    }
  };

  return (
    <div className={cn('relative', className)}>
      <div
        ref={scrollerRef}
        role="tablist"
        aria-orientation="horizontal"
        onKeyDown={onKeyDown}
        className="flex items-center gap-1 overflow-x-auto"
      >
        {items.map((it) => {
          const isActive = it.id === active;
          return (
            <button
              key={it.id}
              data-tab-id={it.id}
              type="button"
              role="tab"
              id={`${baseId.current}-tab-${it.id}`}
              aria-selected={isActive}
              aria-controls={`${baseId.current}-panel-${it.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => select(it.id)}
              className={cn(
                'inline-flex items-center gap-2 h-10 px-4 text-body-sm whitespace-nowrap shrink-0',
                'border-b-2 -mb-px transition-colors duration-fast',
                isActive
                  ? 'text-text-primary font-medium border-brand-primary'
                  : 'text-text-secondary border-transparent hover:text-text-primary',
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

      {scrollState.left ? (
        <button
          type="button"
          onClick={() => scrollBy(-120)}
          aria-label="Scroll tabs left"
          className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-8 inline-flex items-center justify-center rounded-md bg-surface border border-border-subtle text-text-secondary hover:bg-subtle hover:text-text-primary shadow-sm"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}

      {scrollState.right ? (
        <button
          type="button"
          onClick={() => scrollBy(120)}
          aria-label="Scroll tabs right"
          className="absolute right-0 top-1/2 -translate-y-1/2 h-8 w-8 inline-flex items-center justify-center rounded-md bg-surface border border-border-subtle text-text-secondary hover:bg-subtle hover:text-text-primary shadow-sm"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}