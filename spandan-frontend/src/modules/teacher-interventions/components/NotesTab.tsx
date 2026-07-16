import { useState } from 'react';
import { Button, Card, CardBody, CardHeader, CardTitle, Input, Skeleton, InlineEmptyState, ErrorBanner } from '@/core/design-system/components';
import { useInterventionNotes, useCreateNoteMutation, useUpdateNoteMutation, useDeleteNoteMutation } from '../api/queries';
import type { TeacherNoteDTO } from '../api/types';

interface NotesTabProps {
  sessionId: string | null;
}

function NotesTab({ sessionId }: NotesTabProps) {
  const notesQuery = useInterventionNotes(sessionId);
  const createNote = useCreateNoteMutation();
  const updateNote = useUpdateNoteMutation();
  const deleteNote = useDeleteNoteMutation();

  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  function resetForm() {
    setTitle('');
    setContent('');
    setIsCreating(false);
    setEditingId(null);
  }

  function startEdit(note: TeacherNoteDTO) {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setIsCreating(false);
  }

  function handleSubmit() {
    if (!sessionId || !title.trim() || !content.trim()) return;
    if (editingId) {
      updateNote.mutate(
        { noteId: editingId, data: { title: title.trim(), content: content.trim() } },
        { onSuccess: resetForm },
      );
    } else {
      createNote.mutate(
        { sessionId, data: { title: title.trim(), content: content.trim() } },
        { onSuccess: resetForm },
      );
    }
  }

  if (notesQuery.isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (notesQuery.error) {
    return (
      <ErrorBanner
        title="Failed to load notes"
        retry={<Button variant="outline" size="sm" onClick={() => notesQuery.refetch()}>Retry</Button>}
      />
    );
  }

  const notes = notesQuery.data ?? [];

  return (
    <div className="space-y-4">
      {!isCreating && !editingId && (
        <Button onClick={() => setIsCreating(true)}>Create Note</Button>
      )}

      {(isCreating || editingId) && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? 'Edit Note' : 'New Note'}</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3">
            <Input
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <textarea
              className="w-full min-h-[100px] rounded-md border border-gray-300 p-2 text-sm"
              placeholder="Content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            <div className="flex gap-2">
              <Button onClick={handleSubmit} disabled={!title.trim() || !content.trim()}>
                {editingId ? 'Update' : 'Save'}
              </Button>
              <Button variant="ghost" onClick={resetForm}>
                Cancel
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {notes.length === 0 && !isCreating && !editingId && (
        <InlineEmptyState title="No notes yet" description="Create your first note to share with students." />
      )}

      {notes.map((note) => (
        <Card key={note.id}>
          <CardHeader>
            <CardTitle>{note.title}</CardTitle>
          </CardHeader>
          <CardBody>
            <p className="text-sm whitespace-pre-wrap">{note.content}</p>
            {editingId !== note.id && (
              <div className="flex gap-2 mt-3">
                <Button size="sm" variant="outline" onClick={() => startEdit(note)}>
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => deleteNote.mutate({ noteId: note.id })}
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

export { NotesTab };
