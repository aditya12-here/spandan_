import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { InlineError } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { InlineEmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { BarChart3 } from 'lucide-react';
import { useLiveMonitoringStats } from '../hooks/useLiveMonitoringStats';
import { useCurrentQuestion } from '@/modules/teacher/api';

interface ResponseDistributionWidgetProps {
  sessionId: string;
  quizId: string | null;
}

export function ResponseDistributionWidget({ sessionId, quizId }: ResponseDistributionWidgetProps) {
  const { stats, connection } = useLiveMonitoringStats(sessionId, quizId);
  const currentQuestion = useCurrentQuestion(sessionId);

  if (currentQuestion.isError) {
    return (
      <Card>
        <CardBody className="p-4">
          <InlineError message="Failed to load question data" />
        </CardBody>
      </Card>
    );
  }

  if (currentQuestion.isLoading) {
    return (
      <Card aria-busy="true">
        <CardHeader><CardTitle>Response Distribution</CardTitle></CardHeader>
        <CardBody className="p-4"><Skeleton className="h-32 w-full" /></CardBody>
      </Card>
    );
  }

  if (!currentQuestion.data && !stats) {
    return (
      <Card>
        <CardBody className="p-4">
          <InlineEmptyState title="No active question" description="Responses appear here when a question is live" />
        </CardBody>
      </Card>
    );
  }

  const distribution = stats?.responseDistribution ?? [];
  const totalAnswered = stats?.answeredCount ?? 0;
  const participationRate = stats?.participationRate ?? 0;
  const maxCount = Math.max(...distribution.map((d) => d.count), 1);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <BarChart3 size={18} className="text-brand-primary" aria-hidden="true" />
          <CardTitle>Response Distribution</CardTitle>
        </div>
        <CardDescription>
          {totalAnswered} answered &middot; {Math.round(participationRate * 100)}% participation
          {connection !== 'connected' && <span className="text-feedback-warning ml-2">(cached)</span>}
        </CardDescription>
      </CardHeader>
      <CardBody className="p-4">
        {distribution.length === 0 ? (
          <InlineEmptyState title="No responses yet" description="Waiting for student answers" />
        ) : (
          <div className="space-y-3">
            {distribution.map((item) => (
              <div key={item.optionId} className="space-y-1">
                <div className="flex items-center justify-between text-body-sm">
                  <span className="text-text-primary">Option {item.optionId}</span>
                  <span className="text-text-secondary">{item.count} ({Math.round(item.percentage)}%)</span>
                </div>
                <div className="h-2 bg-subtle rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-primary rounded-full transition-all duration-300"
                    style={{ width: `${(item.count / maxCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
