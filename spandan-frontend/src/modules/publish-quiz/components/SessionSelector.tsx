import { Loader2, AlertCircle, Inbox, Radio, Circle } from 'lucide-react';
import type { SessionDTO } from '@/modules/teacher/api/sessionsService';

interface SessionSelectorProps {
  sessions: SessionDTO[];
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function SessionSelector({
  sessions,
  isLoading,
  isError,
  error,
  refetch,
  selectedId,
  onSelect,
}: SessionSelectorProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16" role="status">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Loading sessions...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center" role="alert">
        <AlertCircle className="w-10 h-10 text-destructive mb-3" />
        <p className="text-destructive font-medium">Failed to load sessions</p>
        <p className="text-sm text-muted-foreground mb-4">{error?.message ?? 'An unexpected error occurred.'}</p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90"
        >
          Try again
        </button>
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center" role="status">
        <Inbox className="w-10 h-10 text-muted-foreground mb-3" />
        <p className="font-medium">No active sessions</p>
        <p className="text-sm text-muted-foreground">
          Create a session in Sessions before publishing questions.
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-muted-foreground mb-4">
        Select a session to publish questions to. Only live and scheduled sessions are shown.
      </p>
      <ul className="space-y-3" role="radiogroup" aria-label="Available sessions">
        {sessions.map((session) => {
          const isSelected = selectedId === session.id;
          return (
            <li key={session.id}>
              <button
                onClick={() => onSelect(session.id)}
                className={`w-full flex items-start gap-3 p-4 rounded-md border text-left transition-colors ${
                  isSelected
                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                    : 'border-input hover:bg-muted/50'
                }`}
                role="radio"
                aria-checked={isSelected}
              >
                {isSelected ? (
                  <Radio className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium">{session.title}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-muted-foreground">
                    <span>
                      Status:{' '}
                      <span
                        className={
                          session.status === 'live' ? 'text-green-600 font-medium' : 'text-amber-600 font-medium'
                        }
                      >
                        {session.status}
                      </span>
                    </span>
                    <span>Questions: {session.questionCount}</span>
                    <span>
                      Starts: {new Date(session.startsAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
