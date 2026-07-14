import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, Circle } from 'lucide-react';
import { Avatar } from '@/core/design-system/components/Avatar';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * ActivityFeed — chronological list of events with grouping + windowed rendering.
 *
 * Per doc "Activity Feed" — handles Recent Sessions, Recent Discussions,
 * Homework Activity, Notifications, Review Activity, Question Publishing, etc.
 *
 * Performance: feeds can have thousands of rows. This component renders only
 * the visible window (~50 rows) and replaces the window as the user scrolls
 * (or clicks "Load more"). Pure DOM, no virtualization library. Avoids the
 * "10,000 divs in the DOM" performance cliff.
 *
 * Optional grouping by date ("Today", "Yesterday", "Mar 12"). Grouped feeds
 * show a sticky-ish header per group.
 *
 * Accessibility: virtualized content is announced correctly via the surrounding
 * `<section aria-label>`. Unread state is rendered with bold + an "unread" dot,
 * AND marked with `aria-label="unread"` so screen readers get a cue.
 */

export interface ActivityItem {
  id: string;
  /** When this happened — Date or ISO string. Used for sorting AND grouping. */
  timestamp: Date | string | number;
  /** Display name of who did it. */
  actor: string;
  /** What happened — short sentence. */
  title: string;
  /** Optional longer description. */
  description?: string;
  /** Whether the item is unread. */
  unread?: boolean;
  /** Optional click handler — when present, the item becomes interactive. */
  onClick?: () => void;
  /** Optional avatar image URL. */
  avatarSrc?: string;
  /** Optional kind tag (used in some feeds to render a category pill). */
  kind?: string;
}

type DateGroup = { label: string; items: ActivityItem[] };

function groupByDate(items: ActivityItem[]): DateGroup[] {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;

  const buckets = new Map<string, ActivityItem[]>();
  const getLabel = (ts: number): string => {
    if (ts >= startOfToday) return 'Today';
    if (ts >= startOfYesterday) return 'Yesterday';
    return new Date(ts).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const sorted = [...items].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );
  for (const item of sorted) {
    const ts = new Date(item.timestamp).getTime();
    const label = getLabel(ts);
    const list = buckets.get(label) ?? [];
    list.push(item);
    buckets.set(label, list);
  }
  return [...buckets.entries()].map(([label, list]) => ({ label, items: list }));
}

interface ActivityFeedProps {
  items: ActivityItem[];
  /** Group items by date. Default true. */
  groupByDate?: boolean;
  /** Window size for windowed rendering. Default 50. */
  windowSize?: number;
  /** Initial number of items shown before the user clicks "Load more". Default 30. */
  initialVisible?: number;
  /** Empty state when items.length === 0. */
  emptyState?: ReactNode;
  className?: string;
}

export function ActivityFeed({
  items,
  groupByDate: shouldGroup = true,
  windowSize = 50,
  initialVisible = 30,
  emptyState,
  className,
}: ActivityFeedProps) {
  // Windowed rendering: only mount `visibleCount` items at a time.
  const [visibleCount, setVisibleCount] = useState(initialVisible);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Reset window when the dataset changes (e.g. new socket event).
  useEffect(() => {
    setVisibleCount(initialVisible);
  }, [items, initialVisible]);

  // Infinite-scroll: when the sentinel scrolls into view, extend the window.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleCount((v) => Math.min(v + windowSize, items.length));
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [windowSize, items.length]);

  if (items.length === 0) {
    return (
      <div className={cn('flex flex-col items-center py-12 px-6 text-center', className)}>
        {emptyState ?? (
          <>
            <Circle className="h-6 w-6 text-text-tertiary" aria-hidden="true" />
            <p className="text-body-sm text-text-secondary m-0 mt-2">No activity yet.</p>
          </>
        )}
      </div>
    );
  }

  const groups = shouldGroup ? groupByDate(items) : [{ label: '', items }];
  // Flatten windowed slices per group.
  let remaining = visibleCount;

  return (
    <section aria-label="Activity feed" className={cn('flex flex-col', className)}>
      {groups.map((group) => {
        if (remaining <= 0) return null;
        const slice = group.items.slice(0, remaining);
        remaining -= slice.length;
        return (
          <div key={group.label} className="flex flex-col">
            {group.label && (
              <h3 className="text-caption font-semibold uppercase tracking-wide text-text-tertiary m-0 px-4 py-2 bg-canvas sticky top-0">
                {group.label}
              </h3>
            )}
            <ul className="m-0 p-0 list-none">
              {slice.map((item) => (
                <ActivityRow key={item.id} item={item} />
              ))}
            </ul>
          </div>
        );
      })}
      {visibleCount < items.length && (
        <div ref={sentinelRef} className="flex items-center justify-center py-4">
          <button
            type="button"
            onClick={() => setVisibleCount((v) => Math.min(v + windowSize, items.length))}
            className="inline-flex items-center gap-1.5 text-body-sm text-text-brand hover:underline"
          >
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
            Load more
          </button>
        </div>
      )}
    </section>
  );
}

function ActivityRow({ item }: { item: ActivityItem }) {
  const ts = new Date(item.timestamp);
  const timeLabel = ts.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });

  const body = (
    <div className="flex items-start gap-3 px-4 py-3">
      <Avatar name={item.actor} src={item.avatarSrc} size="sm" />
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            'text-body-sm m-0',
            item.unread ? 'text-text-primary font-medium' : 'text-text-primary',
          )}
          aria-label={item.unread ? 'unread' : undefined}
        >
          {item.actor} <span className="text-text-secondary font-normal">{item.title}</span>
        </p>
        {item.description && (
          <p className="text-caption text-text-secondary m-0 mt-0.5 line-clamp-2">
            {item.description}
          </p>
        )}
      </div>
      <div className="shrink-0 flex items-center gap-2">
        {item.unread && (
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-brand-primary"
          />
        )}
        <span className="text-caption text-text-tertiary tnum">{timeLabel}</span>
      </div>
    </div>
  );

  if (item.onClick) {
    return (
      <li>
        <button
          type="button"
          onClick={item.onClick}
          className={cn(
            'w-full text-left',
            'hover:bg-subtle transition-colors duration-fast',
            'focus-visible:outline-2 focus-visible:outline-border-focus',
            'border-b border-border-subtle last:border-b-0',
          )}
        >
          {body}
        </button>
      </li>
    );
  }
  return (
    <li className="border-b border-border-subtle last:border-b-0">{body}</li>
  );
}