import { useState, useCallback } from 'react';
import { Plus, Library } from 'lucide-react';
import { Button } from '@/core/design-system/components/Button';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { SessionSelector } from './components/SessionSelector';
import { ResourceGrid } from './components/ResourceGrid';
import { ResourceSearchBar } from './components/ResourceSearchBar';
import { ResourceEmptyState } from './components/ResourceEmptyState';
import { CategoryFilter } from './components/CategoryFilter';
import { CreateResourceDialog } from './components/CreateResourceDialog';
import { EditResourceDialog } from './components/EditResourceDialog';
import { DeleteResourceDialog } from './components/DeleteResourceDialog';
import { PublishBar } from './components/PublishBar';
import { useResourceSession } from './hooks/useResourceSession';
import { useResourceFilters } from './hooks/useResourceFilters';
import {
  useResources,
  useResourceCategories,
  usePublishStatus,
  useCreateResourceMutation,
  useUpdateResourceMutation,
  useDeleteResourceMutation,
  usePublishResourceMutation,
  useUnpublishResourceMutation,
  usePublishAllResourcesMutation,
  useUnpublishAllResourcesMutation,
} from './api/queries';
import type { ResourceDTO, CreateResourceRequest, UpdateResourceRequest } from './types';

export function TeacherResources() {
  const { sessions, selectedSessionId, selectSession, isLoading: sessionLoading } =
    useResourceSession();
  const { search, setSearch, filters, categoryId, setCategoryId } =
    useResourceFilters();

  const { data: resources, isLoading: resourcesLoading, error: resourcesError, refetch } =
    useResources(selectedSessionId ?? '', filters);
  const { data: categories } = useResourceCategories();
  const { data: publishStatus } = usePublishStatus(selectedSessionId ?? '');

  const createMutation = useCreateResourceMutation();
  const updateMutation = useUpdateResourceMutation();
  const deleteMutation = useDeleteResourceMutation();
  const publishMutation = usePublishResourceMutation();
  const unpublishMutation = useUnpublishResourceMutation();
  const publishAllMutation = usePublishAllResourcesMutation();
  const unpublishAllMutation = useUnpublishAllResourcesMutation();

  const [createOpen, setCreateOpen] = useState(false);
  const [editResource, setEditResource] = useState<ResourceDTO | null>(null);
  const [deleteResource, setDeleteResource] = useState<ResourceDTO | null>(null);

  const getCategoryName = useCallback(
    (categoryId?: string) => categories?.find((c) => c.id === categoryId)?.name,
    [categories],
  );

  const handleCreate = async (data: CreateResourceRequest) => {
    if (!selectedSessionId) return;
    await createMutation.mutateAsync({ sessionId: selectedSessionId, data });
  };

  const handleUpdate = async (resourceId: string, data: UpdateResourceRequest) => {
    await updateMutation.mutateAsync({ resourceId, data });
  };

  const handleDelete = async (resource: ResourceDTO) => {
    await deleteMutation.mutateAsync(resource.id);
    setDeleteResource(null);
  };

  const handleTogglePublish = async (resource: ResourceDTO) => {
    if (resource.publishStatus === 'published') {
      await unpublishMutation.mutateAsync(resource.id);
    } else {
      await publishMutation.mutateAsync(resource.id);
    }
  };

  const handlePublishAll = async () => {
    if (!selectedSessionId) return;
    await publishAllMutation.mutateAsync(selectedSessionId);
  };

  const handleUnpublishAll = async () => {
    if (!selectedSessionId) return;
    await unpublishAllMutation.mutateAsync(selectedSessionId);
  };

  const showLoading = sessionLoading || resourcesLoading;
  const showError = resourcesError && !showLoading;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Library className="h-6 w-6 text-primary" aria-hidden="true" />
          <div>
            <h1 className="text-2xl font-semibold">Resources</h1>
            <p className="text-sm text-text-secondary">
              Manage shared materials and reference docs for your sessions.
            </p>
          </div>
        </div>
        <Button
          variant="primary"
          onClick={() => setCreateOpen(true)}
          disabled={!selectedSessionId}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Resource
        </Button>
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        <SessionSelector
          sessions={sessions}
          selectedSessionId={selectedSessionId}
          onSelect={selectSession}
          isLoading={sessionLoading}
          label="Resource session"
        />
      </div>

      {publishStatus && (
        <PublishBar
          sessionId={selectedSessionId!}
          total={publishStatus.total}
          published={publishStatus.published}
          draft={publishStatus.draft}
          onPublishAll={handlePublishAll}
          onUnpublishAll={handleUnpublishAll}
        />
      )}

      {selectedSessionId && categories && categories.length > 0 && (
        <CategoryFilter
          categories={categories}
          selectedCategoryId={categoryId}
          onSelect={setCategoryId}
        />
      )}

      {selectedSessionId && (
        <ResourceSearchBar value={search} onChange={setSearch} />
      )}

      {showError && (
        <ErrorBanner
          title="Failed to load resources"
          retry={<Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>}
        />
      )}

      {showLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      )}

      {!showLoading && !showError && !selectedSessionId && (
        <ResourceEmptyState hasSession={false} />
      )}

      {!showLoading && !showError && selectedSessionId && resources && resources.length === 0 && (
        <ResourceEmptyState
          hasSession={true}
          hasSearch={!!filters.search}
          hasCategory={!!filters.categoryId}
          hasResources={resources.length > 0}
        />
      )}

      {!showLoading && !showError && resources && resources.length > 0 && (
        <ResourceGrid
          resources={resources}
          getCategoryName={getCategoryName}
          onEdit={setEditResource}
          onDelete={setDeleteResource}
          onTogglePublish={handleTogglePublish}
        />
      )}

      <CreateResourceDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreate}
        categories={categories}
      />

      <EditResourceDialog
        open={!!editResource}
        onOpenChange={(open) => { if (!open) setEditResource(null); }}
        resource={editResource}
        onSubmit={handleUpdate}
        categories={categories}
      />

      <DeleteResourceDialog
        open={!!deleteResource}
        onOpenChange={(open) => { if (!open) setDeleteResource(null); }}
        resource={deleteResource}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default TeacherResources;
