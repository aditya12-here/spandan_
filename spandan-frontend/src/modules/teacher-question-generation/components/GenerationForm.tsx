import { useState } from 'react';
import { Button } from '@/core/design-system/components/Button';
import {
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/core/design-system/components/Card';

interface GenerationFormProps {
  onSubmit: (data: { sessionId: string; transcriptId: string }) => void;
  isPending: boolean;
}

export function GenerationForm({ onSubmit, isPending }: GenerationFormProps) {
  const [sessionId, setSessionId] = useState('');
  const [transcriptId, setTranscriptId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionId || !transcriptId) return;
    onSubmit({ sessionId, transcriptId });
  };

  const canSubmit = sessionId.trim() && transcriptId.trim();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generate Questions</CardTitle>
        <CardDescription>
          Select a session and transcript to generate AI-powered questions.
        </CardDescription>
      </CardHeader>
      <CardBody>
        <form id="generation-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="session-id"
              className="text-sm font-medium text-text-primary"
            >
              Session ID
            </label>
            <input
              id="session-id"
              type="text"
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
              placeholder="Enter session ID"
              className="mt-1 block w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
              required
            />
          </div>
          <div>
            <label
              htmlFor="transcript-id"
              className="text-sm font-medium text-text-primary"
            >
              Transcript ID
            </label>
            <input
              id="transcript-id"
              type="text"
              value={transcriptId}
              onChange={(e) => setTranscriptId(e.target.value)}
              placeholder="Enter transcript ID"
              className="mt-1 block w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
              required
            />
          </div>
        </form>
      </CardBody>
      <CardFooter>
        <Button
          type="submit"
          form="generation-form"
          disabled={!canSubmit || isPending}
          loading={isPending}
        >
          Generate Questions
        </Button>
      </CardFooter>
    </Card>
  );
}
