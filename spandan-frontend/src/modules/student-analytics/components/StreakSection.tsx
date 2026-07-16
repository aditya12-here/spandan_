import { Flame, Award } from 'lucide-react';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { InlineEmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { SkeletonGrid } from './SkeletonGrid';
import { formatCount } from '../utils/formatters';
import type { StreakHistoryEntry } from '../types';

interface StreakSectionProps {
  currentStreak: number;
  bestStreak: number | null;
  streakHistory: StreakHistoryEntry[] | null;
  isLoading: boolean;
  error: Error | null;
  onRetry?: () => void;
}

function StreakTimeline({ entries }: { entries: StreakHistoryEntry[] }) {
  if (entries.length === 0) return null;

  const maxStreak = Math.max(...entries.map((e) => e.streak));

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Streak History</p>
      <div className="flex items-end gap-1.5 h-24">
        {entries.map((entry) => {
          const heightPct = maxStreak > 0 ? (entry.streak / maxStreak) * 100 : 0;
          return (
            <div
              key={entry.sessionId}
              className="flex-1 flex flex-col items-center gap-1"
              title={`${entry.streak} correct on ${entry.date}`}
            >
              <span className="text-[10px] text-gray-400 font-medium">{entry.streak}</span>
              <div
                className="w-full bg-indigo-500 rounded-t"
                style={{ height: `${Math.max(4, heightPct)}%` }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function StreakSection({
  currentStreak,
  bestStreak,
  streakHistory,
  isLoading,
  error,
  onRetry,
}: StreakSectionProps) {
  if (isLoading) return <SkeletonGrid count={2} />;

  if (error) {
    return <ErrorBanner title="Failed to load streak data" retry={onRetry ? <button onClick={onRetry} className="text-sm underline">Retry</button> : undefined} />;
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <h3 className="text-sm font-semibold text-gray-700">Correct Streaks</h3>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-3 p-3 bg-indigo-50 rounded-lg">
          <Flame className="w-8 h-8 text-indigo-500" />
          <div>
            <p className="text-lg font-bold text-gray-900">{formatCount(currentStreak)}</p>
            <p className="text-xs text-gray-500">Current streak</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg">
          <Award className="w-8 h-8 text-amber-500" />
          <div>
            <p className="text-lg font-bold text-gray-900">
              {bestStreak !== null ? formatCount(bestStreak) : '—'}
            </p>
            <p className="text-xs text-gray-500">Best streak</p>
          </div>
        </div>
      </div>

      {streakHistory && streakHistory.length > 0 ? (
        <StreakTimeline entries={streakHistory} />
      ) : (
        <InlineEmptyState
          title="No streak history"
          description="Streak data will appear as you participate in sessions"
        />
      )}
    </div>
  );
}
