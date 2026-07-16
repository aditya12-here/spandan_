import { useState } from 'react';
import { Button, Card, CardBody, CardHeader, CardTitle, Input, Skeleton, InlineEmptyState, ErrorBanner } from '@/core/design-system/components';
import { useInterventionDiscussions, useCreateDiscussionMutation, useUpdateDiscussionMutation, useDeleteDiscussionMutation } from '../api/queries';
import type { DiscussionDTO } from '../api/types';

interface DiscussionsTabProps {
  sessionId: string | null;
}

function DiscussionsTab({ sessionId }: DiscussionsTabProps) {
  const discussionsQuery = useInterventionDiscussions(sessionId);
  const createDiscussion = useCreateDiscussionMutation();
  const updateDiscussion = useUpdateDiscussionMutation();
  const deleteDiscussion = useDeleteDiscussionMutation();

  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  function resetForm() {
    setTitle('');
    setBody('');
    setIsCreating(false);
    setEditingId(null);
  }

  function startEdit(discussion: DiscussionDTO) {
    setEditingId(discussion.id);
    setTitle(discussion.title);
    setBody(discussion.body);
    setIsCreating(false);
  }

  function handleSubmit() {
    if (!sessionId || !title.trim() || !body.trim()) return;
    if (editingId) {
      updateDiscussion.mutate(
        { discussionId: editingId, data: { title: title.trim(), body: body.trim() } },
        { onSuccess: resetForm },
      );
    } else {
      createDiscussion.mutate(
        { sessionId, data: { title: title.trim(), body: body.trim() } },
        { onSuccess: resetForm },
      );
    }
  }

  if (discussionsQuery.isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (discussionsQuery.error) {
    return (
      <ErrorBanner
        title="Failed to load discussions"
        retry={<Button variant="outline" size="sm" onClick={() => discussionsQuery.refetch()}>Retry</Button>}
      />
    );
  }

  const discussions = discussionsQuery.data ?? [];

  return (
    <div className="space-y-4">
      {!isCreating && !editingId && (
        <Button onClick={() => setIsCreating(true)}>Create Discussion</Button>
      )}

      {(isCreating || editingId) && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? 'Edit Discussion' : 'New Discussion'}</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3">
            <Input
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <textarea
              className="w-full min-h-[100px] rounded-md border border-gray-300 p-2 text-sm"
              placeholder="Body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
            <div className="flex gap-2">
              <Button onClick={handleSubmit} disabled={!title.trim() || !body.trim()}>
                {editingId ? 'Update' : 'Save'}
              </Button>
              <Button variant="ghost" onClick={resetForm}>
                Cancel
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {discussions.length === 0 && !isCreating && !editingId && (
        <InlineEmptyState title="No discussions yet" description="Create a discussion to engage students." />
      )}

      {discussions.map((discussion) => (
        <Card key={discussion.id}>
          <CardHeader>
            <CardTitle>{discussion.title}</CardTitle>
          </CardHeader>
          <CardBody>
            <p className="text-sm whitespace-pre-wrap">{discussion.body}</p>
            {editingId !== discussion.id && (
              <div className="flex gap-2 mt-3">
                <Button size="sm" variant="outline" onClick={() => startEdit(discussion)}>
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => deleteDiscussion.mutate({ discussionId: discussion.id })}
                >
                  Delete
                </Button>
              </div>
            )}
          </CardBody>
        </Card>
      ))}
    </div>
  );
}

export { DiscussionsTab };
