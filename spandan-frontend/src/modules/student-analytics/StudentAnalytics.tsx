import { useState } from 'react';
import { useAnalyticsDetail, useAnalyticsTrends } from './api/queries';
import { useComparisonData } from './hooks/useComparisonData';
import { SummaryHeader } from './components/SummaryHeader';
import { MetricsGrid } from './components/MetricsGrid';
import { TrendChart } from './components/TrendChart';
import { BreakdownChart } from './components/BreakdownChart';
import { StreakSection } from './components/StreakSection';
import { ComparisonSection } from './components/ComparisonSection';
import type { PeriodOption } from './types';

export function StudentAnalytics() {
  const [period, setPeriod] = useState<PeriodOption>('30d');
  const {
    data: detail,
    isLoading: detailLoading,
    error: detailError,
    refetch: refetchDetail,
  } = useAnalyticsDetail();

  const {
    data: trendData,
    isLoading: trendLoading,
    error: trendError,
    refetch: refetchTrends,
  } = useAnalyticsTrends(period);

  const comparisonData = useComparisonData(detail);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <SummaryHeader period={period} onPeriodChange={setPeriod} />

      <MetricsGrid
        accuracy={detail?.accuracy ?? 0}
        participation={detail?.participation ?? 0}
        avgResponseTimeMs={detail?.averageResponseTimeMs ?? 0}
        streak={detail?.streak ?? 0}
        isLoading={detailLoading}
        error={detailError}
        onRetry={() => refetchDetail()}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendChart
          data={trendData}
          isLoading={trendLoading}
          error={trendError}
          onRetry={() => refetchTrends()}
        />
        <BreakdownChart
          quickCorrectPercent={detail?.quickCorrectPercent ?? null}
          lateCorrectPercent={detail?.lateCorrectPercent ?? null}
          quickIncorrectPercent={detail?.quickIncorrectPercent ?? null}
          lateIncorrectPercent={detail?.lateIncorrectPercent ?? null}
          isLoading={detailLoading}
          error={detailError}
          onRetry={() => refetchDetail()}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StreakSection
          currentStreak={detail?.streak ?? 0}
          bestStreak={detail?.bestStreak ?? null}
          streakHistory={detail?.streakHistory ?? null}
          isLoading={detailLoading}
          error={detailError}
          onRetry={() => refetchDetail()}
        />
        <ComparisonSection
          data={comparisonData}
          isLoading={detailLoading}
          error={detailError}
          onRetry={() => refetchDetail()}
        />
      </div>
    </div>
  );
}
