import { Spinner } from '@/core/design-system/components/Spinner';
import {
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/core/design-system/components/Card';
import type { GenerationStatus } from '../api/types';

interface GenerationStatusCardProps {
  status: GenerationStatus | undefined;
  questionCount?: number;
}

const statusLabels: Record<GenerationStatus, string> = {
  PENDING: 'Queued',
  GENERATING: 'Generating...',
  GENERATED: 'Generation complete',
  FAILED: 'Generation failed',
};

export function GenerationStatusCard({
  status,
  questionCount,
}: GenerationStatusCardProps) {
  const isInProgress = status === 'PENDING' || status === 'GENERATING';
  const isFailed = status === 'FAILED';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generation Progress</CardTitle>
        <CardDescription>
          {status ? statusLabels[status] : 'Starting...'}
        </CardDescription>
      </CardHeader>
      <CardBody>
        {isInProgress && (
          <div className="flex items-center gap-3 py-4">
            <Spinner size="md" />
            <span className="text-sm text-text-secondary">
              AI is generating questions...
            </span>
          </div>
        )}
        {isFailed && (
          <div className="rounded-md border border-border-error bg-surface-error p-4">
            <p className="text-sm text-text-error">
              Question generation failed. Please try again.
            </p>
          </div>
        )}
        {questionCount !== undefined && (
          <p className="mt-2 text-sm text-text-secondary">
            Questions generated: {questionCount}
          </p>
        )}
      </CardBody>
    </Card>
  );
}
