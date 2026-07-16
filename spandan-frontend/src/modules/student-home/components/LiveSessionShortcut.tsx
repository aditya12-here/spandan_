/**
 * LiveSessionShortcut — hidden by default.
 *
 * Renders nothing unless a future backend endpoint
 * (`GET /v1/live-sessions/active`) returns an active session.
 * When active, displays a prominent card with a "Join" button.
 */

import { Card, CardBody, CardDescription, CardTitle } from '@/core/design-system/components/Card';
import { Button } from '@/core/design-system/components/Button';
import { Activity } from 'lucide-react';

interface LiveSessionShortcutProps {
  sessionId?: string | null;
}

export function LiveSessionShortcut({ sessionId }: LiveSessionShortcutProps) {
  if (!sessionId) return null;

  return (
    <Card className="border-brand-primary/30 bg-brand-primary/5">
      <CardBody className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <Activity size={24} className="text-brand-primary" aria-hidden="true" />
          <div>
            <CardTitle className="text-body font-semibold">Live Session in Progress</CardTitle>
            <CardDescription className="text-body-sm">You have an active session. Join now to participate.</CardDescription>
          </div>
        </div>
        <Button asChild>
          <a href={`/student/live-session/${sessionId}`}>Join</a>
        </Button>
      </CardBody>
    </Card>
  );
}
