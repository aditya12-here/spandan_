import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { InlineError } from '@/core/design-system/components';
import { useGenerateQuestionsMutation, useSaveSetMutation, usePublishSetMutation } from './api/mutations';
import { useQuestionGenerationSet } from './api/queries';
import type { GeneratedQuestionDTO, LocalDraft } from './api/types';
import { GenerationActions } from './components/GenerationActions';
import { GenerationForm } from './components/GenerationForm';
import { GenerationStatusCard } from './components/GenerationStatusCard';
import { QuestionEditDialog } from './components/QuestionEditDialog';
import { QuestionList } from './components/QuestionList';
import { useGenerationPoll } from './hooks/useGenerationPoll';
import { useLocalDrafts } from './hooks/useLocalDrafts';

type PageState = 'form' | 'generating' | 'results';

export function TeacherQuestionGeneration() {
  const navigate = useNavigate();
  const generateMutation = useGenerateQuestionsMutation();
  const saveMutation = useSaveSetMutation();
  const publishMutation = usePublishSetMutation();
  const [setId, setSetId] = useState<string | null>(null);
  const { drafts, setDraft, hasDrafts } = useLocalDrafts();
  const [editingQuestion, setEditingQuestion] =
    useState<GeneratedQuestionDTO | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const generationQuery = useQuestionGenerationSet(setId ?? undefined);
  const generationPoll = useGenerationPoll(setId ?? undefined);

  const pageState: PageState =
    setId === null
      ? 'form'
      : generationPoll.isComplete || generationPoll.isFailed
        ? 'results'
        : 'generating';

  const handleSubmit = useCallback(
    (data: { sessionId: string; transcriptId: string }) => {
      generateMutation.mutate(
        { sessionId: data.sessionId, transcriptId: data.transcriptId },
        {
          onSuccess: (result) => setSetId(result.id),
        },
      );
    },
    [generateMutation],
  );

  const handleEdit = useCallback((question: GeneratedQuestionDTO) => {
    setEditingQuestion(question);
    setEditDialogOpen(true);
  }, []);

  const handleDraftSave = useCallback(
    (draft: LocalDraft) => {
      setDraft(draft);
    },
    [setDraft],
  );

  const handleSave = useCallback(() => {
    if (!setId) return;
    saveMutation.mutate(setId);
  }, [setId, saveMutation]);

  const handlePublish = useCallback(() => {
    if (!setId) return;
    publishMutation.mutate(setId, {
      onSuccess: () => generationQuery.refetch(),
    });
  }, [setId, publishMutation, generationQuery]);

  const handleRegenerate = useCallback(() => {
    if (!setId) return;
    setSetId(null);
    navigate('.', { replace: true });
  }, [setId, navigate]);

  const handleDelete = useCallback(() => {
    if (!setId) return;
    setSetId(null);
    navigate('.', { replace: true });
  }, [setId, navigate]);

  return (
    <div className="space-y-6">
      {pageState === 'form' && (
        <GenerationForm
          onSubmit={handleSubmit}
          isPending={generateMutation.isPending}
        />
      )}

      {generateMutation.isError && (
        <InlineError
          message={'Generation failed: ' + ((generateMutation.error as Error)?.message ?? 'Unknown error')}
        />
      )}

      {setId && (
        <GenerationStatusCard
          status={generationPoll.status}
          questionCount={generationPoll.data?.questionCount}
        />
      )}

      {generationQuery.isError && (
        <InlineError
          message={'Failed to load question set: ' + ((generationQuery.error as Error)?.message ?? 'Unknown error')}
        />
      )}

      {generationQuery.data && (
        <>
          <QuestionList
            questions={generationQuery.data.questions}
            drafts={drafts}
            onEdit={handleEdit}
          />
          <GenerationActions
            savedFlag={generationQuery.data.savedFlag}
            hasDrafts={hasDrafts}
            isSaving={saveMutation.isPending}
            isPublishing={publishMutation.isPending}
            isDeleting={false}
            onSave={handleSave}
            onPublish={handlePublish}
            onRegenerate={handleRegenerate}
            onDelete={handleDelete}
          />
        </>
      )}

      <QuestionEditDialog
        question={editingQuestion}
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        onSave={handleDraftSave}
      />
    </div>
  );
}
