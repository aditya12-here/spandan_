import { useFormContext } from 'react-hook-form';
import { Input } from '@/core/design-system/components/Input';
import type { QuestionEditorFormValues } from '../types';
import { QuestionTypeSelector } from './QuestionTypeSelector';

interface QuestionFormProps {
  isPreview: boolean;
}

export function QuestionForm({ isPreview }: QuestionFormProps) {
  const { register, watch, formState: { errors } } = useFormContext<QuestionEditorFormValues>();
  const questionType = watch('questionType');

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="questionText" className="text-body-sm font-medium text-text-primary">
          Question Statement
        </label>
        <textarea
          id="questionText"
          {...register('questionText')}
          disabled={isPreview}
          rows={3}
          className="h-24 px-3.5 py-2 rounded-md border border-border-default bg-surface text-text-primary text-body outline-none focus:border-border-focus focus:ring-2 focus:ring-border-focus/20 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
        />
        {errors.questionText && (
          <p className="text-caption text-feedback-error">{errors.questionText.message}</p>
        )}
      </div>

      <QuestionTypeSelector
        register={register}
        disabled={isPreview}
      />

      {questionType === 'MCQ' && (
        <div className="space-y-3">
          <p className="text-body-sm font-medium text-text-primary">Options</p>
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="flex items-center gap-3">
              <input
                type="radio"
                value={String.fromCharCode(65 + idx)}
                {...register('correctAnswer')}
                disabled={isPreview}
                className="accent-brand-primary"
              />
              <div className="flex-1">
                <Input
                  placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                  {...register(`options.${idx}` as const)}
                  disabled={isPreview}
                  invalid={!!errors.options?.[idx]}
                  hint={errors.options?.[idx]?.message}
                />
              </div>
            </div>
          ))}
          {errors.correctAnswer && (
            <p className="text-caption text-feedback-error">{errors.correctAnswer.message}</p>
          )}
        </div>
      )}

      {questionType === 'TRUE_FALSE' && (
        <div className="flex flex-col gap-2">
          <p className="text-body-sm font-medium text-text-primary">Correct Answer</p>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              value="true"
              {...register('correctAnswer')}
              disabled={isPreview}
              className="accent-brand-primary"
            />
            <span className="text-body text-text-primary">True</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              value="false"
              {...register('correctAnswer')}
              disabled={isPreview}
              className="accent-brand-primary"
            />
            <span className="text-body text-text-primary">False</span>
          </label>
        </div>
      )}

      {questionType === 'SHORT_ANSWER' && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="correctAnswer" className="text-body-sm font-medium text-text-primary">
            Correct Answer
          </label>
          <Input
            id="correctAnswer"
            placeholder="Enter the correct answer"
            {...register('correctAnswer')}
            disabled={isPreview}
            invalid={!!errors.correctAnswer}
            hint={errors.correctAnswer?.message}
          />
        </div>
      )}

      {!isPreview && Object.keys(errors).length > 0 && (
        <p className="text-caption text-feedback-error" role="alert">
          Please fix the errors above before publishing.
        </p>
      )}
    </div>
  );
}
