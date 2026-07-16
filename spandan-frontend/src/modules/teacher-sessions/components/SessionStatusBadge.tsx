import { Badge } from '@/core/design-system/components/Badge';
import type { BadgeVariant } from '@/core/design-system/components/Badge';
import type { SessionDTO } from '@/modules/teacher/api';

const STATUS_CONFIG: Record<SessionDTO['status'], { variant: BadgeVariant; label: string }> = {
  draft: { variant: 'neutral', label: 'Draft' },
  scheduled: { variant: 'info', label: 'Scheduled' },
  live: { variant: 'success', label: 'Live' },
  ended: { variant: 'neutral', label: 'Ended' },
};

export function SessionStatusBadge({ status }: { status: SessionDTO['status'] }) {
  const cfg = STATUS_CONFIG[status];
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
