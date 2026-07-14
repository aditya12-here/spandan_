import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  Circle,
  CircleDashed,
  CircleDot,
  CircleCheck,
  XCircle,
  Clock,
  Radio,
  PowerOff,
  type LucideIcon,
} from 'lucide-react';
import { Badge, type BadgeVariant } from '@/core/design-system/components/Badge';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * StatusBadge — semantic status → visual badge.
 *
 * Use this instead of <Badge variant="..." /> when the status is a domain
 * concept (live, completed, correct, ...). It maps the status to the right
 * Foundation feedback color + a meaningful icon, so feature screens don't
 * reinvent the same mapping every time.
 *
 * Underneath, it composes the existing Common UI Badge primitive — no new
 * visual language, no new variant. Same colors, same accessibility contract.
 */

export type StatusValue =
  | 'live'
  | 'completed'
  | 'scheduled'
  | 'pending'
  | 'in-progress'
  | 'published'
  | 'active'
  | 'inactive'
  | 'connected'
  | 'offline'
  | 'correct'
  | 'incorrect'
  | 'not-answered'
  | 'warning'
  | 'error'
  | 'info';

const statusConfig: Record<
  StatusValue,
  {
    label: string;
    variant: BadgeVariant;
    Icon: LucideIcon;
    pulse?: boolean;
  }
> = {
  live: { label: 'Live', variant: 'live', Icon: Radio, pulse: true },
  completed: { label: 'Completed', variant: 'success', Icon: CheckCircle2 },
  scheduled: { label: 'Scheduled', variant: 'neutral', Icon: Clock },
  pending: { label: 'Pending', variant: 'warning', Icon: CircleDashed },
  'in-progress': { label: 'In progress', variant: 'info', Icon: CircleDot },
  published: { label: 'Published', variant: 'success', Icon: CircleCheck },
  active: { label: 'Active', variant: 'success', Icon: PowerOff },
  inactive: { label: 'Inactive', variant: 'neutral', Icon: PowerOff },
  connected: { label: 'Connected', variant: 'success', Icon: CircleDot },
  offline: { label: 'Offline', variant: 'neutral', Icon: PowerOff },
  correct: { label: 'Correct', variant: 'success', Icon: CheckCircle2 },
  incorrect: { label: 'Incorrect', variant: 'error', Icon: XCircle },
  'not-answered': { label: 'Not answered', variant: 'neutral', Icon: Circle },
  warning: { label: 'Warning', variant: 'warning', Icon: AlertTriangle },
  error: { label: 'Error', variant: 'error', Icon: AlertCircle },
  info: { label: 'Info', variant: 'info', Icon: Info },
};

interface StatusBadgeProps {
  status: StatusValue;
  /** Override the displayed label. Default is the canonical status label. */
  label?: string;
  /** Hide the icon — useful in dense layouts. */
  hideIcon?: boolean;
  className?: string;
}

export function StatusBadge({ status, label, hideIcon = false, className }: StatusBadgeProps) {
  const cfg = statusConfig[status];
  const Icon = cfg.Icon;

  return (
    <Badge
      variant={cfg.variant}
      dot={cfg.pulse ? false : hideIcon ? false : true}
      className={cn(hideIcon && 'pl-1.5', className)}
    >
      {!hideIcon && (
        <Icon
          className={cn('h-3 w-3', cfg.pulse && 'animate-pulse')}
          aria-hidden="true"
        />
      )}
      {label ?? cfg.label}
    </Badge>
  );
}