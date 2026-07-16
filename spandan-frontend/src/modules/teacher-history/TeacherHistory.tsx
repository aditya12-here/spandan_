import { useState, useCallback } from 'react';
import { useHistoryFilters } from './hooks/useHistoryFilters';
import { useTimeline } from './hooks/useTimeline';
import { HistoryTabs } from './components/HistoryTabs';
import { FilterBar } from './components/FilterBar';
import { TimelineView } from './components/TimelineView';
import type { TimelineTab } from './types';

function TeacherHistory() {
  const [page, setPage] = useState(1);
  const { filters, setTab, setSearch } = useHistoryFilters();

  const activeTab = filters.tab;

  const { items, isLoading, isError, totalPages } = useTimeline({
    page,
    search: filters.search,
    sessionId: filters.sessionId,
  });

  const handleTabChange = useCallback(
    (tab: TimelineTab) => {
      setTab(tab);
      setPage(1);
    },
    [setTab],
  );

  const handleLoadMore = useCallback(() => {
    if (page < totalPages) {
      setPage((p) => p + 1);
    }
  }, [page, totalPages]);

  const hasMore = page < totalPages;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">History</h1>
        <p className="text-sm text-gray-500 mt-1">
          A timeline of your teaching activity across all sessions.
        </p>
      </div>

      <FilterBar filters={filters} onSearchChange={setSearch} />

      <HistoryTabs activeTab={activeTab} onTabChange={handleTabChange}>
        <div className="space-y-4">
          {activeTab === 'all' && (
            <TimelineView
              items={items}
              isLoading={isLoading}
              isError={isError}
              hasMore={hasMore}
              onLoadMore={handleLoadMore}
            />
          )}

          {activeTab === 'sessions' && (
            <TimelineView
              items={items.filter((i) => i.type === 'session_ended' || i.type === 'session_started')}
              isLoading={isLoading}
              isError={isError}
              hasMore={false}
              onLoadMore={handleLoadMore}
            />
          )}

          {activeTab === 'interventions' && (
            <TimelineView
              items={items.filter((i) => i.type === 'intervention_published' || i.type === 'note_created' || i.type === 'discussion_created' || i.type === 'repeat_scheduled')}
              isLoading={isLoading}
              isError={isError}
              hasMore={false}
              onLoadMore={handleLoadMore}
            />
          )}

          {activeTab === 'resources' && (
            <TimelineView
              items={items.filter((i) => i.type === 'resource_added' || i.type === 'resource_updated')}
              isLoading={isLoading}
              isError={isError}
              hasMore={false}
              onLoadMore={handleLoadMore}
            />
          )}

          {activeTab === 'analytics' && (
            <TimelineView
              items={items.filter((i) => i.type === 'analytics_snapshot')}
              isLoading={isLoading}
              isError={isError}
              hasMore={false}
              onLoadMore={handleLoadMore}
            />
          )}

          {activeTab === 'notifications' && (
            <TimelineView
              items={items.filter((i) => i.type === 'notification_sent')}
              isLoading={isLoading}
              isError={isError}
              hasMore={false}
              onLoadMore={handleLoadMore}
            />
          )}
        </div>
      </HistoryTabs>
    </div>
  );
}

export { TeacherHistory };
