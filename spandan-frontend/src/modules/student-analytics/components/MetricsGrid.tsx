import { Target, Zap, Clock, TrendingUp } from 'lucide-react';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { SkeletonGrid } from './SkeletonGrid';
import { formatPercent, formatResponseTime, formatCount } from '../utils/formatters';

interface MetricsGridProps {
  accuracy: number;
  participation: number;
  avgResponseTimeMs: number;
  streak: number;
  isLoading: boolean;
  error: Error | null;
  onRetry?: () => void;
}

function MetricCard({
  icon,
  label,
  value,
  sublabel,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sublabel?: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-2">
      <div className="flex items-center gap-2 text-gray-400">{icon}</div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-600">{label}</p>
      {sublabel && <p className="text-xs text-gray-400">{sublabel}</p>}
    </div>
  );
}

export function MetricsGrid({
  accuracy,
  participation,
  avgResponseTimeMs,
  streak,
  isLoading,
  error,
  onRetry,
}: MetricsGridProps) {
  if (isLoading) return <SkeletonGrid count={4} />;

  if (error) {
    return (
      <ErrorBanner
        title="Failed to load analytics metrics"
        retry={onRetry ? <button onClick={onRetry} className="text-sm underline">Retry</button> : undefined}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <MetricCard
        icon={<Target className="w-5 h-5" />}
        label="Accuracy"
        value={formatPercent(accuracy)}
        sublabel="Overall correctness rate"
      />
      <MetricCard
        icon={<Zap className="w-5 h-5" />}
        label="Participation"
        value={formatPercent(participation)}
        sublabel="Questions engaged"
      />
      <MetricCard
        icon={<Clock className="w-5 h-5" />}
        label="Avg Response Time"
        value={formatResponseTime(avgResponseTimeMs)}
        sublabel="Per question"
      />
      <MetricCard
        icon={<TrendingUp className="w-5 h-5" />}
        label="Correct Streak"
        value={formatCount(streak)}
        sublabel="Current streak"
      />
    </div>
  );
}
