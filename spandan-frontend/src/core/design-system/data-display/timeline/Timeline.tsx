import { useState, type ReactNode } from 'react';
import {
  CheckCircle2,
  Loader2,
  CircleDashed,
  AlertCircle,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * Timeline — chronological list of events with status icons.
 *
 * Per doc §"Timeline" — used for Session Timeline, Question Timeline, Student
 * Journey, Course Timeline, Intervention Timeline, Review Timeline.
 *
 * Pure presentation. Caller passes the events; the component renders them in
 * order. Vertical only (horizontal doesn't fit the "story" use case well).
 *
 * Accessibility: `<ol>` semantics — the list is ordered chronologically.
 * Each item is `<li>` with an icon and text. Buttons inside (for "view detail")
 * are real `<button>`s.
 */

export type TimelineEventStatus = 'completed' | 'current' | 'pending' | 'failed';

export interface TimelineEvent {
  id: string;
  /** When the event happened (or will happen). String — caller formats. */
  timestamp: string;
  title: string;
  description?: string;
  status: TimelineEventStatus;
  /** Optional click handler — when present, the event becomes a button. */
  onClick?: () => void;
  /** Optional meta — e.g. "by Aarav Sharma" rendered right-aligned. */
  meta?: ReactNode;
}

interface TimelineProps {
  events: TimelineEvent[];
  /** Allow long event descriptions to be expanded inline. Default false. */
  collapsible?: boolean;
  /** Initial number of events visible when collapsible. Default 3. */
  initialVisible?: number;
  className?: string;
}

const statusIcon: Record<TimelineEventStatus, LucideIcon> = {
  completed: CheckCircle2,
  current: Loader2,
  pending: CircleDashed,
  failed: AlertCircle,
};

const statusClass: Record<TimelineEventStatus, string> = {
  completed: 'text-feedback-success',
  current: 'text-brand-primary',
  pending: 'text-text-tertiary',
  failed: 'text-feedback-error',
};

export function Timeline({
  events,
  collapsible = false,
  initialVisible = 3,
  className,
}: TimelineProps) {
  const [expanded, setExpanded] = useState(false);
  const visible = collapsible && !expanded ? events.slice(0, initialVisible) : events;
  const hiddenCount = collapsible && !expanded ? events.length - visible.length : 0;

  return (
    <ol
      aria-label="Timeline"
      className={cn('m-0 p-0 list-none flex flex-col', className)}
    >
      {visible.map((event, i) => {
        const Icon = statusIcon[event.status];
        const isLast = i === visible.length - 1 && hiddenCount === 0;
        return (
          <li key={event.id} className="flex gap-3">
            {/* Spine: dot + connecting line */}
            <div className="flex flex-col items-center pt-0.5">
              <span
                className={cn(
                  'inline-flex h-7 w-7 items-center justify-center rounded-full border bg-surface',
                  statusClass[event.status],
                  'border-border-subtle',
                )}
                aria-hidden="true"
              >
                <Icon
                  className={cn(
                    'h-4 w-4',
                    event.status === 'current' && 'animate-spin',
                  )}
                />
              </span>
              {!isLast && (
                <span
                  aria-hidden="true"
                  className="flex-1 w-0.5 bg-border-subtle my-1 min-h-[1rem]"
                />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 pb-5">
              {event.onClick ? (
                <button
                  type="button"
                  onClick={event.onClick}
                  className={cn(
                    'text-left w-full px-3 py-2 rounded-md',
                    'hover:bg-subtle transition-colors duration-fast',
                    'focus-visible:outline-2 focus-visible:outline-border-focus',
                  )}
                >
                  <EventBody event={event} />
                </button>
              ) : (
                <div className="px-3 py-2">
                  <EventBody event={event} />
                </div>
              )}
            </div>
          </li>
        );
      })}

      {hiddenCount > 0 && (
        <li className="ml-10">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className={cn(
              'text-body-sm font-medium text-text-brand hover:underline',
              'focus-visible:outline-2 focus-visible:outline-border-focus',
              'rounded',
            )}
          >
            Show {hiddenCount} more event{hiddenCount === 1 ? '' : 's'}
          </button>
        </li>
      )}
    </ol>
  );
}

function EventBody({ event }: { event: TimelineEvent }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-body-sm font-medium text-text-primary m-0">{event.title}</p>
        {event.description && (
          <p className="text-body-sm text-text-secondary m-0 mt-0.5 line-clamp-2">
            {event.description}
          </p>
        )}
      </div>
      <div className="flex flex-col items-end shrink-0 gap-1">
        <span className="text-caption text-text-secondary tnum">{event.timestamp}</span>
        {event.meta && <span className="text-caption text-text-tertiary">{event.meta}</span>}
      </div>
    </div>
  );
}
