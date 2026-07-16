import type { SessionDTO } from '@/modules/teacher/api/sessionsService';
import type { QuestionLibraryItem } from '../types';

interface PublicationPreviewProps {
  session: SessionDTO | null | undefined;
  questions: QuestionLibraryItem[];
  order: string[];
}

export function PublicationPreview({ session, questions, order }: PublicationPreviewProps) {
  const orderedQuestions = order
    .map((id) => questions.find((q) => q.id === id))
    .filter((q): q is QuestionLibraryItem => q !== undefined);

  return (
    <div className="space-y-6">
      {session && (
        <div className="p-4 rounded-md border bg-card">
          <h3 className="text-sm font-medium text-muted-foreground mb-1">Target Session</h3>
          <p className="font-medium">{session.title}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-muted-foreground">
            <span>
              Status: <span className={session.status === 'live' ? 'text-green-600' : 'text-amber-600'}>{session.status}</span>
            </span>
            <span>Starts: {new Date(session.startsAt).toLocaleDateString()}</span>
            <span>Current questions: {session.questionCount}</span>
          </div>
        </div>
      )}

      <div>
        <h3 className="text-sm font-medium text-muted-foreground mb-3">
          Questions to publish ({orderedQuestions.length})
        </h3>
        {orderedQuestions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No questions to publish.</p>
        ) : (
          <ol className="space-y-2" aria-label="Questions to publish">
            {orderedQuestions.map((question, index) => (
              <li key={question.id} className="flex items-start gap-3 p-3 rounded-md border bg-card">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-medium shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{question.questionText}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {question.questionType} &middot; Correct: {question.correctAnswer}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
