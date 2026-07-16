import { useNavigate } from 'react-router-dom';
import { Play, Square, Eye } from 'lucide-react';
import { Card, CardBody } from '@/core/design-system/components/Card';
import { Button } from '@/core/design-system/components/Button';
import { parseIsoDate, formatDate } from '@/core/utils/date';
import { SessionStatusBadge } from './SessionStatusBadge';
import type { SessionDTO } from '@/modules/teacher/api';

interface SessionRowProps {
  session: SessionDTO;
  onStart?: (id: string) => void;
  onEnd?: (id: string) => void;
}

export function SessionRow({ session, onStart, onEnd }: SessionRowProps) {
  const navigate = useNavigate();
  const startDate = parseIsoDate(session.startsAt);
  const formattedDate = startDate ? formatDate(startDate, { dateStyle: 'medium', timeStyle: 'short' }) : '-';

  return (
    <Card padded={false} interactive className="cursor-pointer" onClick={() => navigate(`/teacher/sessions/${session.id}`)}>
      <CardBody className="p-4 flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-body font-medium text-text-primary truncate">{session.title}</span>
            <SessionStatusBadge status={session.status} />
          </div>
          <div className="flex items-center gap-4 text-caption text-text-secondary">
            <span>Course: {session.courseId}</span>
            <span>{formattedDate}</span>
            <span>{session.questionCount} questions</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
          {session.status === 'scheduled' && onStart && (
            <Button variant="primary" size="sm" onClick={() => onStart(session.id)}>
              <Play className="h-4 w-4" aria-hidden="true" />
              Start
            </Button>
          )}
          {session.status === 'live' && onEnd && (
            <Button variant="danger" size="sm" onClick={() => onEnd(session.id)}>
              <Square className="h-4 w-4" aria-hidden="true" />
              End
            </Button>
          )}
          {session.status === 'ended' && (
            <Button variant="outline" size="sm" onClick={() => navigate(`/teacher/sessions/${session.id}`)}>
              <Eye className="h-4 w-4" aria-hidden="true" />
              View
            </Button>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
