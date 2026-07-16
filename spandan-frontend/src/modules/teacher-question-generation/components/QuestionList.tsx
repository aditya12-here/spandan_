import { EmptyState } from '@/core/design-system/components';
import type { GeneratedQuestionDTO, LocalDraft } from '../api/types';
import { QuestionPreviewCard } from './QuestionPreviewCard';

interface QuestionListProps {
  questions: GeneratedQuestionDTO[];
  drafts: Record<string, LocalDraft>;
  onEdit: (question: GeneratedQuestionDTO) => void;
}

export function QuestionList({
  questions,
  drafts,
  onEdit,
}: QuestionListProps) {
  if (questions.length === 0) {
    return (
      <EmptyState
        title="No questions generated"
        description="Submit a session to generate questions."
      />
    );
  }

  return (
    <div className="space-y-4">
      {questions.map((q) => (
        <QuestionPreviewCard
          key={q.id}
          question={q}
          draft={drafts[q.id]}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
}
