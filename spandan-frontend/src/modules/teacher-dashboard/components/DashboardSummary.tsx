import { Calendar, PlayCircle, Clock } from 'lucide-react';
import { useSessionsList } from '@/modules/teacher/api';
import { parseIsoDate, isToday } from '@/core/utils/date';
import { StatCard } from './StatCard';

export function DashboardSummary() {
  const { data, isLoading, isError, error, refetch } = useSessionsList({});

  const sessions = data?.items ?? [];
  const errMsg = isError ? error instanceof Error ? error.message : 'Failed to load sessions' : null;

  const liveCount = sessions.filter((s) => s.status === 'live').length;
  const scheduledCount = sessions.filter((s) => s.status === 'scheduled').length;
  const todayCount = sessions.filter((s) => {
    if (s.status === 'live') return true;
    if (s.status === 'ended') {
      const d = parseIsoDate(s.startsAt);
      return d ? isToday(d) : false;
    }
    return false;
  }).length;

  return (
    <section aria-label="Dashboard summary">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Active Sessions"
          value={liveCount}
          icon={<PlayCircle size={18} />}
          loading={isLoading}
          error={errMsg}
          onRetry={refetch}
        />
        <StatCard
          label="Upcoming Sessions"
          value={scheduledCount}
          icon={<Calendar size={18} />}
          loading={isLoading}
          error={errMsg}
          onRetry={refetch}
        />
        <StatCard
          label="Today's Sessions"
          value={todayCount}
          icon={<Clock size={18} />}
          loading={isLoading}
          error={errMsg}
          onRetry={refetch}
        />
      </div>
    </section>
  );
}
