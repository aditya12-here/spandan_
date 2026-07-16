import { Skeleton, ErrorBanner, EmptyState, Button } from '@/core/design-system/components';
import { useAcknowledgements as useInterventionAcknowledgements } from '../api/queries';
import type { AcknowledgementOption } from '../api/types';

interface AcknowledgementsPanelProps {
  sessionId: string | null;
}

const ACK_LABELS: Record<AcknowledgementOption, string> = {
  REPEAT_SESSION_REQUIRED: 'Repeat Session Required',
  NOTES_ARE_SUFFICIENT: 'Notes Are Sufficient',
  RESOURCES_ARE_SUFFICIENT: 'Resources Are Sufficient',
  NO_FURTHER_HELP_NEEDED: 'No Further Help Needed',
};

function AcknowledgementsPanel({ sessionId }: AcknowledgementsPanelProps) {
  const ackQuery = useInterventionAcknowledgements(sessionId);

  if (!sessionId) return null;

  if (ackQuery.isLoading) {
    return (
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Student Acknowledgements</h3>
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  if (ackQuery.error) {
    return (
      <ErrorBanner
        title="Failed to load acknowledgements"
        retry={<Button variant="outline" size="sm" onClick={() => ackQuery.refetch()}>Retry</Button>}
      />
    );
  }

  const data = ackQuery.data;

  if (!data || data.acknowledgements.length === 0) {
    return (
      <EmptyState
        title="No Acknowledgements"
        description="Once students acknowledge interventions, their responses will appear here."
      />
    );
  }

  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold">Student Acknowledgements</h3>
      <h4 className="text-sm text-gray-500">{data.totalStudents} total students</h4>
      <div className="space-y-2">
        {data.acknowledgements.map((ack) => (
          <div
            key={ack.option}
            className="rounded-lg border border-gray-200 bg-white px-4 py-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-medium text-sm">{ACK_LABELS[ack.option]}</span>
              <span className="text-xs text-gray-500">{ack.count} ({ack.percentage.toFixed(1)}%)</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export { AcknowledgementsPanel };
