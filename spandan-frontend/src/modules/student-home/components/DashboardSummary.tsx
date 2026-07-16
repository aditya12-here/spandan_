import { useStudentMetrics } from '@/modules/student/api';
import { Target, Zap, TrendingUp } from 'lucide-react';
import { StatCard } from './StatCard';

export function DashboardSummary() {
  const { data, isLoading, isError, error, refetch } = useStudentMetrics();

  const metrics = data;
  const errMsg = isError ? error instanceof Error ? error.message : 'Failed to load metrics' : null;

  return (
    <section aria-label="Dashboard summary">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Accuracy"
          value={metrics ? `${Math.round(metrics.accuracy * 100)}%` : '—'}
          icon={<Target size={18} />}
          loading={isLoading}
          error={errMsg}
          onRetry={refetch}
        />
        <StatCard
          label="Participation"
          value={metrics ? `${Math.round(metrics.participation * 100)}%` : '—'}
          icon={<TrendingUp size={18} />}
          loading={isLoading}
          error={errMsg}
          onRetry={refetch}
        />
        <StatCard
          label="Correct Streak"
          value={metrics ? `${metrics.streak} correct` : '—'}
          icon={<Zap size={18} />}
          loading={isLoading}
          error={errMsg}
          onRetry={refetch}
        />
      </div>
    </section>
  );
}
