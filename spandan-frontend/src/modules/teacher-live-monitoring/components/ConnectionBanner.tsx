import { useRealtimeConnection } from '@/core/websocket/hooks/useRealtimeConnection';
import { WifiOff, RefreshCw } from 'lucide-react';

export function ConnectionBanner() {
  const { connection } = useRealtimeConnection();

  if (connection === 'connected') return null;

  const isReconnecting = connection === 'reconnecting';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center gap-2 py-2 px-4 text-body-sm ${
        isReconnecting ? 'bg-feedback-warning/10 text-feedback-warning' : 'bg-feedback-error/10 text-feedback-error'
      }`}
    >
      {isReconnecting ? (
        <>
          <RefreshCw size={14} className="animate-spin" aria-hidden="true" />
          <span>Reconnecting to live session...</span>
        </>
      ) : (
        <>
          <WifiOff size={14} aria-hidden="true" />
          <span>Disconnected from live session. Reconnecting automatically...</span>
        </>
      )}
    </div>
  );
}
