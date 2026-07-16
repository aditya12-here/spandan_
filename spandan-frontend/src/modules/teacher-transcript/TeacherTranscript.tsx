import { useCallback, useState } from 'react';
import { EmptyState, InlineError } from '@/core/design-system/components';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { useToast } from '@/core/design-system/components/Toast/Toast';
import { useTranscript } from './api/queries';
import { useGenerateQuestionsFromTranscriptMutation, useGenerateResourcesFromTranscriptMutation } from './api/mutations';
import { TranscriptSessionSelect } from './components/TranscriptSessionSelect';
import { TranscriptViewer } from './components/TranscriptViewer';
import { TranscriptToolbar } from './components/TranscriptToolbar';
import { useCopyTranscript } from './hooks/useCopyTranscript';
import { useTimestampFormat } from './hooks/useTimestampFormat';

export function TeacherTranscript() {
  const { show: toast } = useToast();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const transcriptQuery = useTranscript(sessionId ?? undefined);
  const generateQuestionsMutation = useGenerateQuestionsFromTranscriptMutation();
  const generateResourcesMutation = useGenerateResourcesFromTranscriptMutation();
  const { copyAll } = useCopyTranscript();
  const formatTs = useTimestampFormat();

  const handleSessionSubmit = useCallback((id: string) => {
    setSessionId(id);
  }, []);

  const handleGenerateQuestions = useCallback(() => {
    if (!sessionId || !transcriptQuery.data) return;
    generateQuestionsMutation.mutate(
      { sessionId, transcriptId: transcriptQuery.data.sessionId },
      {
        onSuccess: () => {
          toast({
            title: 'Questions generated',
            description: 'Questions generated from transcript. View them in Question Generation.',
            variant: 'success',
          });
        },
        onError: () => {
          toast({
            title: 'Generation failed',
            description: 'Failed to generate questions from transcript.',
            variant: 'error',
          });
        },
      },
    );
  }, [sessionId, transcriptQuery.data, generateQuestionsMutation, toast]);

  const handleGenerateResources = useCallback(() => {
    if (!sessionId || !transcriptQuery.data) return;
    generateResourcesMutation.mutate(
      { sessionId, transcriptId: transcriptQuery.data.sessionId },
      {
        onSuccess: () => {
          toast({
            title: 'Resources generated',
            description: 'Learning resources generated from transcript.',
            variant: 'success',
          });
        },
        onError: () => {
          toast({
            title: 'Generation failed',
            description: 'Failed to generate resources from transcript.',
            variant: 'error',
          });
        },
      },
    );
  }, [sessionId, transcriptQuery.data, generateResourcesMutation, toast]);

  const handleCopyAll = useCallback(() => {
    if (!transcriptQuery.data) return;
    copyAll(transcriptQuery.data.segments, formatTs).then((ok) => {
      if (ok) {
        toast({
          title: 'Copied',
          description: 'Transcript copied to clipboard.',
          variant: 'success',
        });
      }
    });
  }, [transcriptQuery.data, copyAll, formatTs, toast]);

  const handleReset = useCallback(() => {
    setSessionId(null);
  }, []);

  if (!sessionId) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Transcript</h1>
          <p className="mt-1 text-sm text-text-secondary">
            View class transcripts and generate questions or learning resources.
          </p>
        </div>
        <TranscriptSessionSelect onSubmit={handleSessionSubmit} isPending={false} />
      </div>
    );
  }

  if (transcriptQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="text-sm text-text-secondary hover:text-text-primary"
          >
            &larr; Back
          </button>
          <h1 className="text-2xl font-semibold text-text-primary">Transcript</h1>
        </div>
        <CardSkeleton />
      </div>
    );
  }

  if (transcriptQuery.isError) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="text-sm text-text-secondary hover:text-text-primary"
          >
            &larr; Back
          </button>
          <h1 className="text-2xl font-semibold text-text-primary">Transcript</h1>
        </div>
        <InlineError
          message={'Failed to load transcript: ' + ((transcriptQuery.error as Error)?.message ?? 'Unknown error')}
        />
      </div>
    );
  }

  if (!transcriptQuery.data || transcriptQuery.data.segments.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="text-sm text-text-secondary hover:text-text-primary"
          >
            &larr; Back
          </button>
          <h1 className="text-2xl font-semibold text-text-primary">Transcript</h1>
        </div>
        <EmptyState
          title="No transcript available"
          description="This session does not have any transcript data."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleReset}
          className="text-sm text-text-secondary hover:text-text-primary"
        >
          &larr; Back
        </button>
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">{transcriptQuery.data.sessionTitle}</h1>
          <p className="text-sm text-text-secondary">
            {transcriptQuery.data.segments.length} segments &middot; {formatTs(transcriptQuery.data.totalDuration)} total
          </p>
        </div>
      </div>

      <TranscriptViewer segments={transcriptQuery.data.segments} />

      <TranscriptToolbar
        segmentCount={transcriptQuery.data.segments.length}
        isGeneratingQuestions={generateQuestionsMutation.isPending}
        isGeneratingResources={generateResourcesMutation.isPending}
        onGenerateQuestions={handleGenerateQuestions}
        onGenerateResources={handleGenerateResources}
        onCopyAll={handleCopyAll}
        resourceGenerationEnabled={false}
      />
    </div>
  );
}

export default TeacherTranscript;
