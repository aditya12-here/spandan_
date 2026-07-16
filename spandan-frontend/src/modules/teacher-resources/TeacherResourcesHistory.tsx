import { History } from 'lucide-react';
import { SessionSelector } from './components/SessionSelector';
import { HistoryList } from './components/HistoryList';
import { useResourceSession } from './hooks/useResourceSession';
import { useResourceHistory } from './api/queries';

export function TeacherResourcesHistory() {
  const { sessions, selectedSessionId, selectSession, isLoading: sessionLoading } =
    useResourceSession();
  const { data: entries, isLoading: historyLoading, error, refetch } =
    useResourceHistory(selectedSessionId ?? '');

  const showLoading = sessionLoading || historyLoading;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <History className="h-6 w-6 text-primary" aria-hidden="true" />
        <div>
          <h1 className="text-2xl font-semibold">Resource History</h1>
          <p className="text-sm text-text-secondary">
            Change log for all resource modifications across sessions.
          </p>
        </div>
      </div>

      <SessionSelector
        sessions={sessions}
        selectedSessionId={selectedSessionId}
        onSelect={selectSession}
        isLoading={sessionLoading}
        label="Filter by session"
      />

      {!selectedSessionId ? (
        <div className="text-center py-12 text-text-secondary">
          Select a session to view resource history.
        </div>
      ) : (
        <HistoryList
          entries={entries}
          isLoading={showLoading}
          error={error}
          onRetry={() => refetch()}
        />
      )}
    </div>
  );
}

export default TeacherResourcesHistory;
