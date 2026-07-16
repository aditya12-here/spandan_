import { Card, CardBody, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { InlineError } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { Users, UserMinus } from 'lucide-react';
import { useAttendanceSnapshot } from '../api/queries';
import { useLiveMonitoringAttendance } from '../hooks/useLiveMonitoringAttendance';

interface AttendanceWidgetProps {
  sessionId: string;
  quizId: string | null;
}

export function AttendanceWidget({ sessionId, quizId }: AttendanceWidgetProps) {
  const snapshotQuery = useAttendanceSnapshot(sessionId);
  const { attendance: wsAttendance, connection } = useLiveMonitoringAttendance(sessionId, quizId);

  if (snapshotQuery.isError) {
    return (
      <Card>
        <CardBody className="p-4">
          <InlineError message="Failed to load attendance" />
        </CardBody>
      </Card>
    );
  }

  if (snapshotQuery.isLoading) {
    return (
      <Card aria-busy="true">
        <CardHeader><CardTitle>Attendance</CardTitle></CardHeader>
        <CardBody className="p-4"><Skeleton className="h-16 w-full" /></CardBody>
      </Card>
    );
  }

  const data = wsAttendance ?? snapshotQuery.data;
  const connected = data?.connectedCount ?? 0;
  const disconnected = data?.disconnectedCount ?? 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Users size={18} className="text-brand-primary" aria-hidden="true" />
          <CardTitle>Attendance</CardTitle>
        </div>
      </CardHeader>
      <CardBody className="p-4">
        <div className="flex items-center justify-around">
          <div className="text-center">
            <p className="text-h2 font-semibold text-text-primary">{connected}</p>
            <p className="text-body-sm text-text-secondary">Connected</p>
          </div>
          <div className="text-center">
            <p className="text-h2 font-semibold text-text-primary">{disconnected}</p>
            <p className="text-body-sm text-text-secondary">Disconnected</p>
          </div>
        </div>
        {connection !== 'connected' && (
          <div className="flex items-center gap-1 mt-3 justify-center">
            <UserMinus size={14} className="text-feedback-warning" aria-hidden="true" />
            <span className="text-body-xs text-feedback-warning">Reconnecting to live feed</span>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
