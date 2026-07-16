import { useState, useMemo } from 'react';
import { useAuthStore } from '@/core/state/stores/authStore';
import { LeaderboardList } from '@/core/design-system/data-display/leaderboard/Leaderboard';
import type { LeaderboardEntry } from '@/core/design-system/data-display/leaderboard/Leaderboard';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { useLeaderboard } from './api/queries';
import { LeaderboardSummary } from './components/LeaderboardSummary';
import { LeaderboardFilters } from './components/LeaderboardFilters';
import type { LeaderboardFilterParams } from './types';

export function StudentLeaderboard() {
  const userId = useAuthStore((s) => s.user?.userId);
  const [filters, setFilters] = useState<LeaderboardFilterParams>({ limit: 100 });

  const { data, isLoading, error, refetch } = useLeaderboard(filters);

  const currentUserRank = useMemo(() => {
    if (!data?.items || !userId) return null;
    const entry = data.items.find((e) => e.studentId === userId);
    return entry?.rank ?? null;
  }, [data, userId]);

  const currentUserScore = useMemo(() => {
    if (!data?.items || !userId) return null;
    const entry = data.items.find((e) => e.studentId === userId);
    return entry?.score ?? null;
  }, [data, userId]);

  const totalParticipants = data?.items?.length ?? null;

  const leaderboardEntries: LeaderboardEntry[] = useMemo(() => {
    if (!data?.items) return [];
    return data.items.map((entry) => ({
      id: entry.studentId,
      name: entry.displayName,
      score: entry.score,
      correct: entry.correctCount,
      previousRank: (entry as { previousRank?: number }).previousRank,
    }));
  }, [data]);

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 px-4">
      <div className="space-y-1">
        <h1 className="text-xl font-bold text-gray-900">Leaderboard</h1>
        <p className="text-sm text-gray-500">See how you rank against your peers</p>
      </div>

      <LeaderboardSummary
        rank={currentUserRank}
        score={currentUserScore}
        totalParticipants={totalParticipants}
        isLoading={isLoading}
        error={error}
        onRetry={() => refetch()}
      />

      <LeaderboardFilters params={filters} onParamsChange={setFilters} />

      {error ? (
        <ErrorBanner
          title="Failed to load leaderboard"
          retry={<button onClick={() => refetch()} className="text-sm underline">Retry</button>}
        />
      ) : (
        <LeaderboardList
          entries={leaderboardEntries}
          showBreakdown
          initialVisible={25}
          windowSize={50}
        />
      )}
    </div>
  );
}
