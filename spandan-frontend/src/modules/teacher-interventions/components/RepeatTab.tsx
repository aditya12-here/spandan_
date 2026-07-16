import { useState, useEffect } from 'react';
import { Button, Card, CardBody, CardHeader, CardTitle, CardDescription, Input, Skeleton, ErrorBanner } from '@/core/design-system/components';
import { StatusBadge } from '@/core/design-system/data-display/status/StatusBadge';
import { useInterventionRepeat, useCreateRepeatMutation, useUpdateRepeatMutation, useCancelRepeatMutation } from '../api/queries';

interface RepeatTabProps {
  sessionId: string | null;
}

function RepeatTab({ sessionId }: RepeatTabProps) {
  const repeatQuery = useInterventionRepeat(sessionId);
  const createRepeat = useCreateRepeatMutation();
  const updateRepeat = useUpdateRepeatMutation();
  const cancelRepeat = useCancelRepeatMutation();

  const [repeatDate, setRepeatDate] = useState('');
  const [notes, setNotes] = useState('');

  const existing = repeatQuery.data;

  useEffect(() => {
    if (existing) {
      setRepeatDate(existing.repeatDate.split('T')[0]);
      setNotes(existing.notes ?? '');
    }
  }, [existing]);

  function handleSave() {
    if (!sessionId || !repeatDate) return;
    if (existing) {
      updateRepeat.mutate(
        { sessionId, data: { repeatDate, notes: notes.trim() || undefined } },
      );
    } else {
      createRepeat.mutate(
        {
          sessionId,
          data: {
            originalDate: repeatDate,
            repeatDate,
            notes: notes.trim() || undefined,
          },
        },
      );
    }
  }

  function handleCancel() {
    if (!sessionId) return;
    cancelRepeat.mutate({ sessionId });
  }

  if (repeatQuery.isLoading) {
    return <Skeleton className="h-40 w-full" />;
  }

  if (repeatQuery.error) {
    return (
      <ErrorBanner
        title="Failed to load repeat session"
        retry={<Button variant="outline" size="sm" onClick={() => repeatQuery.refetch()}>Retry</Button>}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Repeat Session</CardTitle>
        <CardDescription>
          Schedule a repeat of this session for students who need additional practice.
        </CardDescription>
      </CardHeader>
      <CardBody className="space-y-4">
        {existing && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Status:</span>
            <StatusBadge
              status={existing.status === 'cancelled' ? 'warning' : existing.status}
            />
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="repeat-date" className="text-sm font-medium">
            Repeat Date
          </label>
          <Input
            id="repeat-date"
            type="date"
            value={repeatDate}
            onChange={(e) => setRepeatDate(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="repeat-notes" className="text-sm font-medium">
            Notes (optional)
          </label>
          <textarea
            id="repeat-notes"
            className="w-full min-h-[60px] rounded-md border border-gray-300 p-2 text-sm"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="flex gap-2">
          <Button onClick={handleSave} disabled={!repeatDate}>
            {existing ? 'Update' : 'Schedule'}
          </Button>
          {existing && existing.status === 'scheduled' && (
            <Button variant="danger" onClick={handleCancel}>
              Cancel
            </Button>
          )}
        </div>
      </CardBody>
    </Card>
  );
}

export { RepeatTab };
