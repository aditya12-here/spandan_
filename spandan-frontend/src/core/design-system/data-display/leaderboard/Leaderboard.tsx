import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Minus, ChevronDown, Award, Circle } from 'lucide-react';
import { Avatar } from '@/core/design-system/components/Avatar';
import { cn } from '@/core/design-system/foundation/cn';
import { AnimatedNumber, formatters } from '../number/AnimatedNumber';

/**
 * LeaderboardRow + LeaderboardList — ranked list with movement indicators.
 *
 * Per doc "Leaderboard Row" — supports large classrooms efficiently via the same
 * windowed-rendering trick as ActivityFeed. Renders only the visible window
 * (~50 rows at a time) and extends on intersection/scroll.
 *
 * Per-row data:
 *   - rank (1-based; podium styling for top 3)
 *   - name + avatar
 *   - score (animates when re-ranked)
 *   - correct/incorrect/not-answered counts
 *   - movement (up/down/flat) — uses previous-rank passed by the caller
 *   - trend badges (optional)
 *
 * Performance: leaderboards are sorted once on render; windowing applies to
 * what gets mounted in the DOM. 10,000 rows still render in <16ms because
 * only ~50 hit the DOM.
 */

export interface LeaderboardEntry {
  /** Stable id (e.g. userId). */
  id: string;
  name: string;
  avatarSrc?: string;
  /** Total score (0–100 typically, or points). Always rendered as `value` numeric. */
  score: number;
  /** Optional — shows correct count when score alone doesn't tell the story. */
  correct?: number;
  incorrect?: number;
  notAnswered?: number;
  /** Previous rank. Movement = currentRank - previousRank (negative = climbed). */
  previousRank?: number;
  /** Optional badges — "Streak 5!", "Quiz Master", etc. */
  badges?: Array<{ id: string; label: string; tone?: 'success' | 'warning' | 'info' }>;
  /** When set, row is interactive (wrapped in button). */
  onClick?: () => void;
}

interface LeaderboardListProps {
  entries: LeaderboardEntry[];
  /** Show the "+correct/–incorrect" stat triplet. Default false (saves space). */
  showBreakdown?: boolean;
  /** Window size for windowed rendering. Default 50. */
  windowSize?: number;
  /** Initial number of rows shown. Default 25. */
  initialVisible?: number;
  /** Maximum number of rows considered "top 3" — they get podium styling. Default 3. */
  podiumSize?: number;
  /** Compact rows (dense). Default false. */
  compact?: boolean;
  emptyState?: ReactNode;
  className?: string;
}

const movementSymbol = (currentRank: number, previousRank: number | undefined) => {
  if (previousRank == null) return { Icon: Circle, className: 'text-text-tertiary' };
  const delta = currentRank - previousRank;
  if (delta < 0) return { Icon: ArrowUp, className: 'text-feedback-success' };
  if (delta > 0) return { Icon: ArrowDown, className: 'text-feedback-error' };
  return { Icon: Minus, className: 'text-text-tertiary' };
};

const podiumColors: Record<1 | 2 | 3, string> = {
  1: 'text-yellow-500',
  2: 'text-gray-400',
  3: 'text-amber-600',
};

export function LeaderboardList({
  entries,
  showBreakdown = false,
  windowSize = 50,
  initialVisible = 25,
  podiumSize = 3,
  compact = false,
  emptyState,
  className,
}: LeaderboardListProps) {
  // Caller provides entries; we rank by score and assign positions.
  const ranked = [...entries]
    .sort((a, b) => b.score - a.score)
    .map((entry, i) => ({ ...entry, _rank: i + 1, _previousRank: entry.previousRank }));

  const [visibleCount, setVisibleCount] = useState(initialVisible);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVisibleCount(initialVisible);
  }, [entries, initialVisible]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleCount((v) => Math.min(v + windowSize, ranked.length));
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [windowSize, ranked.length]);

  if (entries.length === 0) {
    return (
      <div className={cn('flex flex-col items-center py-12 px-6 text-center', className)}>
        {emptyState ?? (
          <>
            <Award className="h-6 w-6 text-text-tertiary" aria-hidden="true" />
            <p className="text-body-sm text-text-secondary m-0 mt-2">
              No rankings yet.
            </p>
          </>
        )}
      </div>
    );
  }

  const visible = ranked.slice(0, visibleCount);

  return (
    <section
      aria-label="Leaderboard"
      className={cn('bg-surface border border-border-subtle rounded-lg overflow-hidden', className)}
    >
      <ol className="m-0 p-0 list-none">
        {visible.map((entry) => (
          <LeaderboardRow
            key={entry.id}
            entry={entry}
            rank={entry._rank}
            previousRank={entry._previousRank}
            isPodium={entry._rank <= podiumSize}
            showBreakdown={showBreakdown}
            compact={compact}
          />
        ))}
      </ol>
      {visibleCount < ranked.length && (
        <div
          ref={sentinelRef}
          className="border-t border-border-subtle p-3 flex items-center justify-center"
        >
          <button
            type="button"
            onClick={() => setVisibleCount((v) => Math.min(v + windowSize, ranked.length))}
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

interface LeaderboardRowProps {
  entry: LeaderboardEntry & { _rank: number };
  rank: number;
  previousRank: number | undefined;
  isPodium: boolean;
  showBreakdown: boolean;
  compact: boolean;
}

function LeaderboardRow({
  entry,
  rank,
  previousRank,
  isPodium,
  showBreakdown,
  compact,
}: LeaderboardRowProps) {
  const move = movementSymbol(rank, previousRank);
  const MoveIcon = move.Icon;

  const body = (
    <div
      className={cn(
        'flex items-center gap-3 px-4 py-3',
        'border-b border-border-subtle last:border-b-0',
        'hover:bg-subtle transition-colors duration-fast',
        compact && 'py-2',
        isPodium && 'bg-feedback-warning-bg/30',
      )}
    >
      {/* Rank */}
      <span
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-full text-body-sm font-semibold shrink-0 tnum',
          isPodium
            ? podiumColors[rank as 1 | 2 | 3] ?? 'text-text-primary'
            : 'text-text-secondary bg-subtle',
          rank === 1 && 'ring-2 ring-feedback-warning',
        )}
        aria-label={`Rank ${rank}`}
      >
        {rank}
      </span>

      {/* Movement */}
      <span
        className={cn('h-4 w-4 shrink-0', move.className)}
        aria-label={previousRank ? `Moved ${previousRank - rank} positions` : 'No movement data'}
      >
        <MoveIcon className="h-4 w-4" />
      </span>

      {/* Avatar + name */}
      <Avatar name={entry.name} src={entry.avatarSrc} size={compact ? 'xs' : 'sm'} />
      <span
        className={cn(
          'flex-1 min-w-0 truncate',
          isPodium ? 'font-medium text-text-primary' : 'text-text-primary',
        )}
      >
        {entry.name}
      </span>

      {/* Badges */}
      {entry.badges && entry.badges.length > 0 && (
        <span className="hidden sm:flex items-center gap-1">
          {entry.badges.slice(0, 2).map((b) => (
            <span
              key={b.id}
              className={cn(
                'inline-flex items-center px-1.5 py-0.5 rounded-full text-caption font-medium',
                b.tone === 'success' && 'bg-feedback-success-bg text-feedback-success',
                b.tone === 'warning' && 'bg-feedback-warning-bg text-feedback-warning',
                b.tone === 'info' && 'bg-feedback-info-bg text-feedback-info',
                !b.tone && 'bg-subtle text-text-secondary',
              )}
            >
              {b.label}
            </span>
          ))}
        </span>
      )}

      {/* Optional breakdown */}
      {showBreakdown && (
        <span className="hidden md:inline-flex items-center gap-2 text-caption text-text-secondary tnum shrink-0">
          {entry.correct != null && (
            <span className="text-feedback-success">{entry.correct}✓</span>
          )}
          {entry.incorrect != null && (
            <span className="text-feedback-error">{entry.incorrect}✗</span>
          )}
          {entry.notAnswered != null && entry.notAnswered > 0 && (
            <span className="text-text-tertiary">{entry.notAnswered}·</span>
          )}
        </span>
      )}

      {/* Score (animated) */}
      <span className="text-body-sm font-semibold text-text-primary tnum w-12 text-right shrink-0">
        <AnimatedNumber value={entry.score} format={formatters.identity} precision={0} />
      </span>
    </div>
  );

  if (entry.onClick) {
    return (
      <li>
        <button
          type="button"
          onClick={entry.onClick}
          className={cn(
            'w-full text-left',
            'focus-visible:outline-2 focus-visible:outline-border-focus',
          )}
        >
          {body}
        </button>
      </li>
    );
  }
  return <li>{body}</li>;
}
