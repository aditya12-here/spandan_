import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import type { PublishQuestionsResponse } from '../types';

interface PublishResultProps {
  result: PublishQuestionsResponse | undefined;
  error: Error | null;
  isPending: boolean;
  isSuccess: boolean;
  isError: boolean;
  onRetry: () => void;
  sessionId: string | null;
}

export function PublishResult({
  result,
  error,
  isPending,
  isSuccess,
  isError,
  onRetry,
}: PublishResultProps) {
  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center py-16" role="status">
        <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
        <p className="font-medium">Publishing questions...</p>
        <p className="text-sm text-muted-foreground">Please wait while we process your request.</p>
      </div>
    );
  }

  if (isSuccess && result) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center" role="alert" aria-live="polite">
        <CheckCircle className="w-16 h-16 text-green-600 mb-4" />
        <h2 className="text-lg font-semibold">Published Successfully</h2>
        <div className="mt-3 space-y-1 text-sm text-muted-foreground">
          <p>{result.questionCount} question{result.questionCount !== 1 ? 's' : ''} published</p>
          <p>Status: {result.status}</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center" role="alert">
        <AlertCircle className="w-12 h-12 text-destructive mb-4" />
        <h2 className="text-lg font-semibold text-destructive">Publication Failed</h2>
        <p className="text-sm text-muted-foreground mt-2 mb-4">
          {error?.message ?? 'An unexpected error occurred. Please try again.'}
        </p>
        <button
          onClick={onRetry}
          className="px-6 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90"
        >
          Try again
        </button>
      </div>
    );
  }

  return null;
}
