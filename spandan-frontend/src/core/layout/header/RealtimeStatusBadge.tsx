import { cn } from '@/core/design-system/foundation/cn';
import { Radio, WifiOff, RefreshCw, AlertCircle } from 'lucide-react';
import { useRealtimeConnection } from '@/core/websocket';
import type { ConnectionState } from '@/core/websocket';

interface StatusConfig {
  label: string;
  icon: typeof Radio;
  classes: string;
  pulse?: boolean;
}

const STATUS_CONFIG: Record<ConnectionState, StatusConfig> = {
  idle: {
    label: 'Idle',
    icon: Radio,
    classes: 'text-text-tertiary',
  },
  connecting: {
    label: 'Connecting',
    icon: RefreshCw,
    classes: 'text-feedback-warning',
  },
  connected: {
    label: 'Live',
    icon: Radio,
    classes: 'text-feedback-success',
    pulse: true,
  },
  reconnecting: {
    label: 'Reconnecting',
    icon: RefreshCw,
    classes: 'text-feedback-warning',
  },
  offline: {
    label: 'Offline',
    icon: WifiOff,
    classes: 'text-text-tertiary',
  },
  error: {
    label: 'Error',
    icon: AlertCircle,
    classes: 'text-feedback-error',
  },
};

/**
 * RealtimeStatusBadge — header indicator for the WebSocket connection.
 *
 * Reads live state from the WebSocket store. Renders one of five states.
 */
export function RealtimeStatusBadge() {
  const { connection } = useRealtimeConnection();
  const cfg = STATUS_CONFIG[connection];
  const Icon = cfg.icon;

  return (
    <div
      className="hidden md:inline-flex items-center gap-1.5 h-9 px-2 text-caption text-text-tertiary"
      role="status"
      aria-live="polite"
      aria-label={`Realtime connection: ${cfg.label}`}
    >
      <Icon
        className={cn(
          'h-3.5 w-3.5',
          cfg.classes,
          cfg.pulse && 'animate-pulse',
        )}
        aria-hidden="true"
      />
      <span className="hidden lg:inline">{cfg.label}</span>
    </div>
  );
}