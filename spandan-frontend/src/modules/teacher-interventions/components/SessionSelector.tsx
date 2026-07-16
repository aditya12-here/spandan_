import { Select, Skeleton, EmptyState } from '@/core/design-system/components';

interface SessionSelectorProps {
  sessions: { id: string; title: string }[] | undefined;
  isLoading: boolean;
  error: Error | null;
  value: string | null;
  onChange: (sessionId: string | null) => void;
}

function SessionSelector({
  sessions,
  isLoading,
  error,
  value,
  onChange,
}: SessionSelectorProps) {
  if (isLoading) {
    return <Skeleton className="h-10 w-72" />;
  }

  if (error) {
    return (
      <p className="text-sm text-red-500">
        Failed to load sessions. Please try again.
      </p>
    );
  }

  if (!sessions || sessions.length === 0) {
    return (
      <EmptyState
        title="No Ended Sessions"
        description="Select an ended session to manage interventions."
      />
    );
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="session-select" className="text-sm font-medium shrink-0">
        Session:
      </label>
      <Select
        id="session-select"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value || null)}
        options={sessions.map((s) => ({ value: s.id, label: s.title }))}
        placeholder="Select a session..."
      />
    </div>
  );
}

export { SessionSelector };
