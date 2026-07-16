import { useState, useMemo } from 'react';
import { useSessionsList } from '@/modules/teacher/api';
import { usePublishMutation } from './api/queries';
import { useInterventionSession } from './hooks/useInterventionSession';
import { SessionSelector } from './components/SessionSelector';
import { InterventionTabs } from './components/InterventionTabs';
import { NotesTab } from './components/NotesTab';
import { DiscussionsTab } from './components/DiscussionsTab';
import { ResourcesTab } from './components/ResourcesTab';
import { RepeatTab } from './components/RepeatTab';
import { PublishBar } from './components/PublishBar';
import { AcknowledgementsPanel } from './components/AcknowledgementsPanel';
import { EffectivenessPanel } from './components/EffectivenessPanel';
import { InterventionEmptyState } from './components/InterventionEmptyState';

function TeacherInterventions() {
  const { sessionId, setSessionId } = useInterventionSession();
  const [activeTab, setActiveTab] = useState('notes');

  const endedSessionsQuery = useSessionsList({
    page: 1,
    pageSize: 100,
    sortBy: 'createdAt',
    sortDir: 'desc',
    filter: { status: 'ended' },
  });

  const endedSessions = useMemo(
    () => endedSessionsQuery.data?.items ?? [],
    [endedSessionsQuery.data],
  );

  const publishMutation = usePublishMutation();

  function handlePublish() {
    if (!sessionId) return;
    publishMutation.mutate({
      sessionId,
      data: { sections: ['notes', 'discussions', 'resources', 'repeat'] },
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Interventions</h1>
        <p className="text-sm text-gray-500 mt-1">
          Create, manage, and publish learning interventions for your sessions.
        </p>
      </div>

      <SessionSelector
        sessions={endedSessions}
        isLoading={endedSessionsQuery.isLoading}
        error={endedSessionsQuery.error}
        value={sessionId}
        onChange={setSessionId}
      />

      {sessionId ? (
        <>
          <InterventionTabs
            activeTab={activeTab}
            onTabChange={setActiveTab}
            notesContent={<NotesTab sessionId={sessionId} />}
            discussionsContent={<DiscussionsTab sessionId={sessionId} />}
            resourcesContent={<ResourcesTab sessionId={sessionId} />}
            repeatContent={<RepeatTab sessionId={sessionId} />}
          />

          <PublishBar
            sessionId={sessionId}
            isPublished={false}
            isPublishing={publishMutation.isPending}
            onPublish={handlePublish}
            hasContent={true}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <AcknowledgementsPanel sessionId={sessionId} />
            <EffectivenessPanel sessionId={sessionId} />
          </div>
        </>
      ) : (
        <InterventionEmptyState />
      )}
    </div>
  );
}

export { TeacherInterventions };
