import type { UseFormRegister } from 'react-hook-form';
import type { QuestionType } from '@/modules/teacher-question-generation/api/types';
import type { QuestionEditorFormValues } from '../types';

const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: 'MCQ', label: 'Multiple Choice' },
  { value: 'TRUE_FALSE', label: 'True / False' },
  { value: 'SHORT_ANSWER', label: 'Short Answer' },
];

interface QuestionTypeSelectorProps {
  register: UseFormRegister<QuestionEditorFormValues>;
  disabled?: boolean;
}

export function QuestionTypeSelector({ register, disabled }: QuestionTypeSelectorProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="questionType" className="text-body-sm font-medium text-text-primary">
        Question Type
      </label>
      <select
        id="questionType"
        {...register('questionType')}
        disabled={disabled}
        className="h-10 px-3.5 rounded-md border border-border-default bg-surface text-text-primary text-body outline-none focus:border-border-focus focus:ring-2 focus:ring-border-focus/20 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {QUESTION_TYPES.map((qt) => (
          <option key={qt.value} value={qt.value}>
            {qt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
