import { FileText } from 'lucide-react';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import type { TeacherNoteDTO } from '../types';

interface NotesSectionProps {
  notes: TeacherNoteDTO[] | undefined;
  isLoading: boolean;
  error: Error | null;
  onRetry?: () => void;
}

function NoteCard({ note }: { note: TeacherNoteDTO }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-2">
      <h3 className="font-semibold text-gray-900">{note.title}</h3>
      <p className="text-sm text-gray-600 whitespace-pre-wrap">{note.content}</p>
      <p className="text-xs text-gray-400">
        {new Date(note.createdAt).toLocaleDateString()}
      </p>
    </div>
  );
}

export function NotesSection({ notes, isLoading, error, onRetry }: NotesSectionProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Teacher Notes</h2>
        <div className="space-y-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Teacher Notes</h2>
        <ErrorBanner
          title="Failed to load teacher notes"
          retry={onRetry ? <button onClick={onRetry} className="text-sm underline">Retry</button> : undefined}
        />
      </section>
    );
  }

  if (!notes?.length) {
    return (
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Teacher Notes</h2>
        <EmptyState
          icon={<FileText className="w-8 h-8" />}
          title="No teacher notes available"
          description="The teacher has not published any notes for this session yet."
        />
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-gray-900">Teacher Notes</h2>
      <div className="space-y-3">
        {notes.map((note) => (
          <NoteCard key={note.id} note={note} />
        ))}
      </div>
    </section>
  );
}
