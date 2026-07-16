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

interface TranscriptSessionSelectProps {
  onSubmit: (sessionId: string) => void;
  isPending: boolean;
}

export function TranscriptSessionSelect({ onSubmit, isPending }: TranscriptSessionSelectProps) {
  const [sessionId, setSessionId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionId.trim()) return;
    onSubmit(sessionId.trim());
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>View Transcript</CardTitle>
        <CardDescription>
          Enter a session ID to view its transcript. Only sessions with recorded
          transcripts are available.
        </CardDescription>
      </CardHeader>
      <CardBody>
        <form id="transcript-select-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="session-id"
              className="block text-sm font-medium text-text-primary"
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
        </form>
      </CardBody>
      <CardFooter>
        <Button
          type="submit"
          form="transcript-select-form"
          disabled={!sessionId.trim() || isPending}
          loading={isPending}
        >
          View Transcript
        </Button>
      </CardFooter>
    </Card>
  );
}
