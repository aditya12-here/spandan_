import { Activity } from 'lucide-react';
import { Badge } from '@/core/design-system/components/Badge';
import { useLiveSessionState } from '../api/queries';

interface LiveMonitoringHeaderProps {
  sessionId: string;
}

export function LiveMonitoringHeader({ sessionId }: LiveMonitoringHeaderProps) {
  const { data: session } = useLiveSessionState(sessionId);

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Activity size={24} className="text-brand-primary" aria-hidden="true" />
        <div>
          <h1 className="text-h3 font-semibold text-text-primary">
            {session?.title ?? 'Live Monitoring'}
          </h1>
          <p className="text-body-sm text-text-secondary">
            {session
              ? `Question ${session.currentQuestionIndex + 1} of ${session.totalQuestions}`
              : 'Real-time classroom activity'}
          </p>
        </div>
      </div>
      <Badge variant="live">Live</Badge>
    </div>
  );
}
