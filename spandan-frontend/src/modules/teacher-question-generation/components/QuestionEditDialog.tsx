import { useState } from 'react';
import { Button } from '@/core/design-system/components/Button';
import { Modal } from '@/core/design-system/components/Modal';
import type { GeneratedQuestionDTO, LocalDraft } from '../api/types';

interface QuestionEditDialogProps {
  question: GeneratedQuestionDTO | null;
  open: boolean;
  onClose: () => void;
  onSave: (draft: LocalDraft) => void;
}

export function QuestionEditDialog({
  question,
  open,
  onClose,
  onSave,
}: QuestionEditDialogProps) {
  const [questionText, setQuestionText] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('');

  const handleOpenChange = () => {
    if (open && question) {
      setQuestionText(question.questionText);
      setCorrectAnswer(question.correctAnswer);
    }
    onClose();
  };

  const handleSave = () => {
    if (!question) return;
    onSave({
      questionId: question.id,
      questionText,
      options: question.options,
      correctAnswer,
      difficulty: question.difficulty,
    });
    onClose();
  };

  if (!question) return null;

  return (
    <Modal
      open={open}
      onClose={handleOpenChange}
      title="Edit Question"
      description={`Editing question #${question.questionSequence}`}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Draft</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label
            htmlFor="edit-question-text"
            className="block text-sm font-medium text-text-primary"
          >
            Question Text
          </label>
          <textarea
            id="edit-question-text"
            rows={4}
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            className="mt-1 block w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
          />
        </div>
        <div>
          <label
            htmlFor="edit-correct-answer"
            className="block text-sm font-medium text-text-primary"
          >
            Correct Answer
          </label>
          <input
            id="edit-correct-answer"
            type="text"
            value={correctAnswer}
            onChange={(e) => setCorrectAnswer(e.target.value)}
            className="mt-1 block w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
          />
        </div>
      </div>
    </Modal>
  );
}
