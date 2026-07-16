import { useState, useCallback } from 'react';
import { FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Card, CardBody } from '@/core/design-system/components/Card';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { useSaveQuestionMutation, usePublishQuestionMutation } from './api/mutations';
import { EditorHeader } from './components/EditorHeader';
import { QuestionForm } from './components/QuestionForm';
import { QuestionPreview } from './components/QuestionPreview';
import { MetadataPanel } from './components/MetadataPanel';
import { questionSchema } from './validation';
import type { QuestionEditorFormValues, SavePayload } from './types';

const DEFAULT_VALUES: QuestionEditorFormValues = {
  questionText: '',
  questionType: 'MCQ',
  options: ['', '', '', ''],
  correctAnswer: '',
};

export function QuestionEditor() {
  const [isPreview, setIsPreview] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [questionId, setQuestionId] = useState<string | null>(null);
  const [createdAt, setCreatedAt] = useState<string | null>(null);

  const saveMutation = useSaveQuestionMutation();
  const publishMutation = usePublishQuestionMutation();

  const form = useForm<QuestionEditorFormValues>({
    resolver: zodResolver(questionSchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onChange',
  });

  const { handleSubmit, watch, formState: { isValid, isDirty } } = form;
  const formValues = watch();

  const handlePublish = useCallback(() => {
    if (!questionId) {
      handleSubmit((values) => {
        const payload: SavePayload = {
          questionText: values.questionText,
          questionType: values.questionType,
          options:
            values.questionType === 'MCQ'
              ? Object.fromEntries(
                  ['A', 'B', 'C', 'D'].map((l, i) => [l, values.options[i]]),
                )
              : null,
          correctAnswer: values.correctAnswer,
        };
        saveMutation.mutate(payload, {
          onSuccess: (result) => {
            setIsSaved(true);
            setQuestionId(result.id);
            setCreatedAt(new Date().toISOString());
            publishMutation.mutate({ setId: result.id });
          },
        });
      })();
      return;
    }
    publishMutation.mutate({ setId: questionId });
  }, [questionId, handleSubmit, saveMutation, publishMutation]);

  const canPublish = isValid && (isDirty || isSaved);

  return (
    <main className="p-6 max-w-7xl mx-auto" role="main" aria-label="Question editor">
      <EditorHeader
        isPreview={isPreview}
        isSaving={saveMutation.isPending}
        isSaved={isSaved}
        canPublish={canPublish}
        isPublishing={publishMutation.isPending}
        onTogglePreview={() => setIsPreview((p) => !p)}
        onPublish={handlePublish}
      />

      {saveMutation.isError && (
        <ErrorBanner
          variant="server"
          title="Failed to save"
          description={(saveMutation.error as Error)?.message ?? 'Unknown error'}
        />
      )}

      {publishMutation.isError && (
        <ErrorBanner
          variant="server"
          title="Failed to publish"
          description={(publishMutation.error as Error)?.message ?? 'Unknown error'}
        />
      )}

      {publishMutation.isSuccess && (
        <div className="rounded-md border border-feedback-success/30 bg-feedback-success-bg text-feedback-success p-4" role="status">
          <p className="text-body-sm font-medium m-0">Question published successfully.</p>
        </div>
      )}

      <FormProvider {...form}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {isPreview ? (
            <QuestionPreview values={formValues} />
          ) : (
            <Card>
              <CardBody>
                <QuestionForm isPreview={false} />
              </CardBody>
            </Card>
          )}

          <div className="space-y-6">
            {isPreview && (
              <Card>
                <CardBody>
                  <QuestionForm isPreview={true} />
                </CardBody>
              </Card>
            )}
            {!isPreview && <QuestionPreview values={formValues} />}
            <MetadataPanel id={questionId} createdAt={createdAt} />
          </div>
        </div>
      </FormProvider>
    </main>
  );
}

export default QuestionEditor;
