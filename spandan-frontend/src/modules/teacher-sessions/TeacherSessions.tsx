import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useSessionsList } from '@/modules/teacher/api';
import { Button } from '@/core/design-system/components/Button';
import { TableSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { DataPagination } from '@/core/design-system/components/Pagination/Pagination';
import { SessionRow } from './components/SessionRow';
import { CreateSessionDialog } from './components/CreateSessionDialog';
import { useSessionActions } from './hooks/useSessionActions';

export function TeacherSessions() {
  const [createOpen, setCreateOpen] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const { data, isLoading, isError, error, refetch } = useSessionsList({ page, pageSize });
  const { startSession, endSession } = useSessionActions();

  if (isError) {
    return (
      <main className="p-6 max-w-5xl mx-auto" role="main" aria-label="Sessions page">
        <ErrorBanner
          variant="server"
          title="Failed to load sessions"
          description={error instanceof Error ? error.message : 'Something went wrong'}
          retry={<Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>}
        />
      </main>
    );
  }

  return (
    <main className="p-6 max-w-5xl mx-auto" role="main" aria-label="Sessions page">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-h2 font-semibold text-text-primary m-0">Sessions</h1>
          <p className="text-body-sm text-text-secondary mt-1 m-0">Manage your classroom sessions</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create Session
        </Button>
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} cols={4} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="No sessions yet"
          description="Create your first session to get started with live polling."
          action={<Button onClick={() => setCreateOpen(true)}>Create your first session</Button>}
          fillHeight
        />
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {data.items.map((session) => (
              <SessionRow
                key={session.id}
                session={session}
                onStart={startSession}
                onEnd={endSession}
              />
            ))}
          </div>

          {data.total > pageSize && (
            <div className="mt-6">
              <DataPagination
                page={page}
                pageSize={pageSize}
                total={data.total}
                onPageChange={setPage}
              />
            </div>
          )}
        </>
      )}

      <CreateSessionDialog open={createOpen} onClose={() => setCreateOpen(false)} />
    </main>
  );
}

export default TeacherSessions;
