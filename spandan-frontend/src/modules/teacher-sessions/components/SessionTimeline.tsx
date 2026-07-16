import { Calendar, Clock, Layers } from 'lucide-react';
import { Card, CardBody, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { SessionStatusBadge } from './SessionStatusBadge';
import { parseIsoDate, formatDate } from '@/core/utils/date';
import type { SessionDTO } from '@/modules/teacher/api';

export function SessionTimeline({ session }: { session: SessionDTO }) {
  const startDate = parseIsoDate(session.startsAt);
  const endDate = session.endsAt ? parseIsoDate(session.endsAt) : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{session.title}</CardTitle>
        <SessionStatusBadge status={session.status} />
      </CardHeader>
      <CardBody>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 text-body-sm text-text-primary">
            <Calendar className="h-4 w-4 text-text-tertiary shrink-0" aria-hidden="true" />
            <span className="font-medium">Course:</span>
            <span>{session.courseId}</span>
          </div>
          <div className="flex items-center gap-3 text-body-sm text-text-primary">
            <Clock className="h-4 w-4 text-text-tertiary shrink-0" aria-hidden="true" />
            <span className="font-medium">Starts:</span>
            <span>{startDate ? formatDate(startDate, { dateStyle: 'medium', timeStyle: 'short' }) : '-'}</span>
          </div>
          {endDate && (
            <div className="flex items-center gap-3 text-body-sm text-text-primary">
              <Clock className="h-4 w-4 text-text-tertiary shrink-0" aria-hidden="true" />
              <span className="font-medium">Ends:</span>
              <span>{formatDate(endDate, { dateStyle: 'medium', timeStyle: 'short' })}</span>
            </div>
          )}
          <div className="flex items-center gap-3 text-body-sm text-text-primary">
            <Layers className="h-4 w-4 text-text-tertiary shrink-0" aria-hidden="true" />
            <span className="font-medium">Questions:</span>
            <span>{session.questionCount}</span>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
