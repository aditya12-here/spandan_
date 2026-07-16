import { useState } from 'react';
import { Button, Card, CardBody, CardHeader, CardTitle, Input, Select, Skeleton, InlineEmptyState, ErrorBanner } from '@/core/design-system/components';
import { useInterventionResources, useCreateResourceMutation, useDeleteResourceMutation } from '../api/queries';
import type { CreateResourceRequest } from '../api/types';

const RESOURCE_TYPE_OPTIONS = [
  { value: 'link', label: 'Link' },
  { value: 'pdf', label: 'PDF' },
  { value: 'video', label: 'Video' },
  { value: 'document', label: 'Document' },
  { value: 'image', label: 'Image' },
  { value: 'other', label: 'Other' },
];

interface ResourcesTabProps {
  sessionId: string | null;
}

function ResourcesTab({ sessionId }: ResourcesTabProps) {
  const resourcesQuery = useInterventionResources(sessionId);
  const createResource = useCreateResourceMutation();
  const deleteResource = useDeleteResourceMutation();

  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [type, setType] = useState<CreateResourceRequest['type']>('link');
  const [description, setDescription] = useState('');

  function resetForm() {
    setTitle('');
    setUrl('');
    setType('link');
    setDescription('');
    setIsAdding(false);
  }

  function handleSubmit() {
    if (!sessionId || !title.trim() || !url.trim()) return;
    createResource.mutate(
      {
        sessionId,
        data: {
          title: title.trim(),
          url: url.trim(),
          type,
          description: description.trim() || undefined,
        },
      },
      { onSuccess: resetForm },
    );
  }

  if (resourcesQuery.isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  if (resourcesQuery.error) {
    return (
      <ErrorBanner
        title="Failed to load resources"
        retry={<Button variant="outline" size="sm" onClick={() => resourcesQuery.refetch()}>Retry</Button>}
      />
    );
  }

  const resources = resourcesQuery.data ?? [];

  return (
    <div className="space-y-4">
      {!isAdding && (
        <Button onClick={() => setIsAdding(true)}>Add Resource</Button>
      )}

      {isAdding && (
        <Card>
          <CardHeader>
            <CardTitle>New Resource</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3">
            <Input
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Input
              placeholder="URL"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <Select
              value={type}
              onChange={(e) => setType(e.target.value as CreateResourceRequest['type'])}
              options={RESOURCE_TYPE_OPTIONS}
              label="Type"
            />
            <Input
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="flex gap-2">
              <Button onClick={handleSubmit} disabled={!title.trim() || !url.trim()}>
                Save
              </Button>
              <Button variant="ghost" onClick={resetForm}>
                Cancel
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {resources.length === 0 && !isAdding && (
        <InlineEmptyState title="No resources yet" description="Add resources to support student learning." />
      )}

      {resources.map((resource) => (
        <Card key={resource.id}>
          <CardHeader>
            <CardTitle>{resource.title}</CardTitle>
          </CardHeader>
          <CardBody>
            {resource.description && (
              <p className="text-sm text-gray-600 mb-2">{resource.description}</p>
            )}
            <p className="text-xs text-gray-400 mb-2">Type: {resource.type}</p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => window.open(resource.url, '_blank', 'noopener')}
              >
                Open
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => deleteResource.mutate({ resourceId: resource.id })}
              >
                Delete
              </Button>
            </div>
          </CardBody>
        </Card>
      ))}
    </div>
  );
}

export { ResourcesTab };
