import { Avatar, type AvatarProps } from '../Avatar';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * AvatarGroup — overlapping stack of avatars.
 *
 * Used to show "X people in this room" or "viewed by A, B, C." Stacks are
 * right-aligned by default; the count of overflow is rendered as a "+N" pill.
 *
 * Each avatar is clickable (or focusable) on its own — no wrapping interactive
 * element here. Caller is responsible for any links.
 */
interface AvatarGroupProps {
  /** Each item is at least a `name`; src and size are optional. */
  items: Array<{ name: string; src?: string; userId?: string }>;
  /** Max avatars to show before collapsing to "+N". Default 4. */
  max?: number;
  /** Avatar size for each item. Default `xs`. */
  size?: AvatarProps['size'];
  className?: string;
}

export function AvatarGroup({ items, max = 4, size = 'xs', className }: AvatarGroupProps) {
  const visible = items.slice(0, max);
  const overflow = items.length - visible.length;

  return (
    <div
      role="group"
      aria-label={`${items.length} people`}
      className={cn('inline-flex items-center -space-x-2', className)}
    >
      {visible.map((it, i) => (
        <span
          key={it.userId ?? `${it.name}-${i}`}
          className="ring-2 ring-surface rounded-full inline-block"
          title={it.name}
        >
          <Avatar name={it.name} src={it.src} size={size} />
        </span>
      ))}
      {overflow > 0 && (
        <span
          aria-label={`${overflow} more`}
          className={cn(
            'inline-flex items-center justify-center rounded-full',
            'bg-subtle text-text-secondary ring-2 ring-surface',
            'font-semibold uppercase',
            size === 'xs' && 'h-6 w-6 text-[10px]',
            size === 'sm' && 'h-8 w-8 text-caption',
            size === 'md' && 'h-10 w-10 text-body-sm',
            size === 'lg' && 'h-12 w-12 text-body',
            size === 'xl' && 'h-16 w-16 text-h4',
          )}
        >
          +{overflow}
        </span>
      )}
    </div>
  );
}

/**
 * AvatarBadge — small dot inside the avatar (online/live/muted).
 *
 * Position: bottom-right by default. Color maps to Foundation feedback tokens.
 */
type BadgeTone = 'success' | 'warning' | 'error' | 'info' | 'neutral';

interface AvatarBadgeProps {
  tone: BadgeTone;
  /** When true, dot pulses (use sparingly — "live" indicator pattern). */
  pulse?: boolean;
  /** Accessible label, e.g. "Online" / "Do not disturb". */
  label: string;
}

const toneClasses: Record<BadgeTone, string> = {
  success: 'bg-feedback-success',
  warning: 'bg-feedback-warning',
  error: 'bg-feedback-error',
  info: 'bg-feedback-info',
  neutral: 'bg-text-tertiary',
};

export function AvatarBadge({ tone, pulse = false, label }: AvatarBadgeProps) {
  return (
    <span
      role="img"
      aria-label={label}
      className={cn(
        'absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-surface',
        toneClasses[tone],
        pulse && 'animate-pulse',
      )}
    />
  );
}
