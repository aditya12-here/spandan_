import { useState, useMemo } from 'react';
import { useMediaQuery } from '@/core/hooks/responsive/useMediaQuery';
import { PageHeader } from './components/PageHeader';
import { NotesSection } from './components/NotesSection';
import { DiscussionsSection } from './components/DiscussionsSection';
import { ResourcesSection } from './components/ResourcesSection';
import { RepeatSessionCard } from './components/RepeatSessionCard';
import { MobileTabNav } from './components/MobileTabNav';
import {
  useLearningSupportNotes,
  useLearningSupportDiscussions,
  useLearningSupportResources,
  useLearningSupportRepeat,
} from './api/queries';
import type { LearningSupportSection } from './types';

function StudentLearningSupport() {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [activeSection, setActiveSection] = useState<LearningSupportSection>('notes');

  const sessionId = 'current';

  const notesQuery = useLearningSupportNotes(sessionId);
  const discussionsQuery = useLearningSupportDiscussions(sessionId);
  const resourcesQuery = useLearningSupportResources(sessionId);
  const repeatQuery = useLearningSupportRepeat(sessionId);

  const sectionAvailability: Record<LearningSupportSection, boolean> = useMemo(() => ({
    notes: !!notesQuery.data?.length,
    discussions: !!discussionsQuery.data?.length,
    resources: !!resourcesQuery.data?.length,
    repeat: !!repeatQuery.data,
  }), [notesQuery.data, discussionsQuery.data, resourcesQuery.data, repeatQuery.data]);

  const allEmpty = useMemo(() =>
    !notesQuery.data?.length && !discussionsQuery.data?.length && !resourcesQuery.data?.length && !repeatQuery.data,
  [notesQuery.data, discussionsQuery.data, resourcesQuery.data, repeatQuery.data]);

  const allLoading = notesQuery.isLoading && discussionsQuery.isLoading && resourcesQuery.isLoading && repeatQuery.isLoading;

  if (allEmpty && !allLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 py-6 px-4">
        <PageHeader title="Learning Support" subtitle="Helpful resources and interventions." />
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <p className="text-gray-500">No learning support content has been published yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 px-4">
      <PageHeader title="Learning Support" subtitle="Helpful resources and interventions." />

      {isMobile && (
        <MobileTabNav
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          sectionAvailability={sectionAvailability}
        />
      )}

      <div className={isMobile ? undefined : 'space-y-8'}>
        {(!isMobile || activeSection === 'notes') && (
          <div id="section-notes" role="tabpanel" aria-labelledby="tab-notes">
            <NotesSection
              notes={notesQuery.data}
              isLoading={notesQuery.isLoading}
              error={notesQuery.error}
              onRetry={() => notesQuery.refetch()}
            />
          </div>
        )}

        {(!isMobile || activeSection === 'discussions') && (
          <div id="section-discussions" role="tabpanel" aria-labelledby="tab-discussions" className={isMobile ? undefined : 'mt-8'}>
            <DiscussionsSection
              discussions={discussionsQuery.data}
              isLoading={discussionsQuery.isLoading}
              error={discussionsQuery.error}
              onRetry={() => discussionsQuery.refetch()}
            />
          </div>
        )}

        {(!isMobile || activeSection === 'resources') && (
          <div id="section-resources" role="tabpanel" aria-labelledby="tab-resources" className={isMobile ? undefined : 'mt-8'}>
            <ResourcesSection
              resources={resourcesQuery.data}
              isLoading={resourcesQuery.isLoading}
              error={resourcesQuery.error}
              onRetry={() => resourcesQuery.refetch()}
            />
          </div>
        )}

        {(!isMobile || activeSection === 'repeat') && (
          <div id="section-repeat" role="tabpanel" aria-labelledby="tab-repeat" className={isMobile ? undefined : 'mt-8'}>
            <RepeatSessionCard
              data={repeatQuery.data}
              isLoading={repeatQuery.isLoading}
              error={repeatQuery.error}
              onRetry={() => repeatQuery.refetch()}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export { StudentLearningSupport };
export default StudentLearningSupport;
