import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardBody } from '@/core/design-system/components/Card';
import { useSessionsList } from '@/modules/teacher/api/queries';
import { useWizardState } from './hooks/useWizardState';
import { useQuestionsLibrary, usePublishQuestionsMutation } from './api';
import {
  StepIndicator,
  QuestionSelector,
  SessionSelector,
  QuestionOrderEditor,
  PublicationPreview,
  PublishResult,
  WizardNavigation,
} from './components';

export function PublishWizard() {
  const {
    state,
    selectQuestions,
    selectSession,
    reorderQuestions,
    nextStep,
    prevStep,
    reset,
  } = useWizardState();

  const [page, setPage] = useState(1);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const selected = searchParams.get('selected');
    if (selected) {
      const ids = selected.split(',').filter(Boolean);
      if (ids.length > 0) selectQuestions(ids);
    }
  }, [searchParams, selectQuestions]);

  const questionsQuery = useQuestionsLibrary({ page });
  const sessionsQuery = useSessionsList({});
  const publishMutation = usePublishQuestionsMutation();

  const activeSessions = useMemo(
    () =>
      (sessionsQuery.data?.items ?? []).filter(
        (s) => s.status === 'live' || s.status === 'scheduled',
      ),
    [sessionsQuery.data],
  );

  const allQuestions = questionsQuery.data?.items ?? [];

  const selectedQuestions = useMemo(
    () => allQuestions.filter((q) => state.selectedQuestionIds.includes(q.id)),
    [allQuestions, state.selectedQuestionIds],
  );

  const selectedSession = useMemo(
    () => (sessionsQuery.data?.items ?? []).find((s) => s.id === state.selectedSessionId),
    [sessionsQuery.data, state.selectedSessionId],
  );

  const canProceed = (): boolean => {
    switch (state.step) {
      case 0:
        return state.selectedQuestionIds.length > 0;
      case 1:
        return state.selectedSessionId !== null;
      case 2:
        return state.questionOrder.length > 0;
      case 3:
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (canProceed()) nextStep();
  };

  const handlePublish = () => {
    if (!state.selectedSessionId) return;
    publishMutation.mutate(
      { sessionId: state.selectedSessionId, questionIds: state.questionOrder },
      { onSuccess: () => nextStep() },
    );
  };

  const handleReset = () => {
    reset();
    publishMutation.reset();
    setPage(1);
  };

  return (
    <main role="main" aria-label="Publish Quiz">
      <Card>
        <CardHeader>
          <CardTitle>Publish Quiz</CardTitle>
          <CardDescription>Select, order, and publish questions to a live session.</CardDescription>
        </CardHeader>
        <CardBody>
          <div className="mb-8">
            <StepIndicator currentStep={state.step} />
          </div>

          {state.step === 0 && (
            <section aria-label="Select questions">
              <h2 className="text-lg font-semibold mb-4">Select Questions</h2>
              <QuestionSelector
                data={questionsQuery.data}
                isLoading={questionsQuery.isLoading}
                isError={questionsQuery.isError}
                error={questionsQuery.error}
                refetch={() => questionsQuery.refetch()}
                selectedIds={state.selectedQuestionIds}
                onSelect={selectQuestions}
              />
            </section>
          )}

          {state.step === 1 && (
            <section aria-label="Choose session">
              <h2 className="text-lg font-semibold mb-4">Choose Session</h2>
              <SessionSelector
                sessions={activeSessions}
                isLoading={sessionsQuery.isLoading}
                isError={sessionsQuery.isError}
                error={sessionsQuery.error}
                refetch={() => sessionsQuery.refetch()}
                selectedId={state.selectedSessionId}
                onSelect={selectSession}
              />
            </section>
          )}

          {state.step === 2 && (
            <section aria-label="Arrange question order">
              <h2 className="text-lg font-semibold mb-4">Arrange Order</h2>
              <QuestionOrderEditor
                questions={selectedQuestions}
                order={state.questionOrder}
                onReorder={reorderQuestions}
              />
            </section>
          )}

          {state.step === 3 && (
            <section aria-label="Preview publication">
              <h2 className="text-lg font-semibold mb-4">Preview</h2>
              <PublicationPreview
                session={selectedSession}
                questions={selectedQuestions}
                order={state.questionOrder}
              />
            </section>
          )}

          {state.step === 4 && (
            <section aria-label="Publication result">
              <PublishResult
                result={publishMutation.data}
                error={publishMutation.error}
                isPending={publishMutation.isPending}
                isSuccess={publishMutation.isSuccess}
                isError={publishMutation.isError}
                onRetry={handlePublish}
                sessionId={state.selectedSessionId}
              />
              {publishMutation.isSuccess && (
                <div className="flex justify-center mt-6">
                  <button
                    onClick={handleReset}
                    className="px-4 py-2 text-sm rounded-md border border-input hover:bg-muted"
                  >
                    Publish another quiz
                  </button>
                </div>
              )}
            </section>
          )}

          <WizardNavigation
            currentStep={state.step}
            canProceed={canProceed()}
            isPublishing={publishMutation.isPending}
            onBack={prevStep}
            onNext={handleNext}
            onPublish={handlePublish}
          />
        </CardBody>
      </Card>
    </main>
  );
}

export default PublishWizard;
