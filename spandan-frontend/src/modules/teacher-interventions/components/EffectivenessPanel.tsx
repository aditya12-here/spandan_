import { Skeleton, ErrorBanner, Button } from '@/core/design-system/components';
import { useEffectiveness as useInterventionEffectiveness } from '../api/queries';

interface EffectivenessPanelProps {
  sessionId: string | null;
}

function EffectivenessPanel({ sessionId }: EffectivenessPanelProps) {
  const effectQuery = useInterventionEffectiveness(sessionId);

  if (!sessionId) return null;

  if (effectQuery.isLoading) {
    return (
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Effectiveness</h3>
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  if (effectQuery.error) {
    return (
      <ErrorBanner
        title="Failed to load effectiveness metrics"
        retry={<Button variant="outline" size="sm" onClick={() => effectQuery.refetch()}>Retry</Button>}
      />
    );
  }

  const metrics = effectQuery.data;

  if (!metrics) {
    return (
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Effectiveness</h3>
        <p className="text-sm text-gray-500">
          No effectiveness data available yet.
        </p>
      </div>
    );
  }

  const { metrics: m } = metrics;

  const acknowledgementRatePercent = m.acknowledgementRate * 100;
  const barColor =
    acknowledgementRatePercent >= 70
      ? 'bg-green-500'
      : acknowledgementRatePercent >= 40
        ? 'bg-amber-500'
        : 'bg-red-500';

  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold">Effectiveness</h3>
      <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 space-y-3">
        <div>
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-gray-500">Acknowledgement Rate</span>
            <span className="font-medium">{acknowledgementRatePercent.toFixed(1)}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-gray-100">
            <div
              className={`h-2 rounded-full ${barColor} transition-all`}
              style={{ width: `${Math.min(acknowledgementRatePercent, 100)}%` }}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Students Reached</span>
            <p className="font-medium">{m.studentReached}</p>
          </div>
          {m.accuracyImprovement != null && (
            <div>
              <span className="text-gray-500">Accuracy Improvement</span>
              <p className="font-medium">+{m.accuracyImprovement}pp</p>
            </div>
          )}
          {m.participationChange != null && (
            <div>
              <span className="text-gray-500">Participation Change</span>
              <p className="font-medium">+{m.participationChange}pp</p>
            </div>
          )}
          {m.repeatSessionAttendance != null && (
            <div>
              <span className="text-gray-500">Repeat Attendance</span>
              <p className="font-medium">{m.repeatSessionAttendance}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export { EffectivenessPanel };
