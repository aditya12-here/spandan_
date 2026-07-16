import { Select, type SelectOption } from '@/core/design-system/components/Select';
import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';

interface SessionItem {
  id: string;
  title: string;
}

interface SessionSelectorProps {
  sessions: SessionItem[];
  selectedSessionId?: string;
  onSelect: (sessionId: string) => void;
  isLoading?: boolean;
  label?: string;
}

export function SessionSelector({
  sessions,
  selectedSessionId,
  onSelect,
  isLoading,
  label = 'Session',
}: SessionSelectorProps) {
  if (isLoading) {
    return <Skeleton className="h-10 w-64" />;
  }

  const options: SelectOption[] = sessions.map((session) => ({
    value: session.id,
    label: session.title ?? `Session ${session.id.slice(0, 8)}`,
  }));

  return (
    <Select
      label={label}
      value={selectedSessionId ?? ''}
      onChange={(e) => onSelect(e.target.value)}
      placeholder="Select a session..."
      options={options}
    />
  );
}
