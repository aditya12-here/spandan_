/**
 * useWebSocket — the single hook consumers use to drive side effects
 * from realtime state.
 *
 * Returns the connection snapshot and a `reconnect()` action.
 */

import { useCallback } from 'react';
import { connect, disconnect } from '../connectionManager';
import { useRealtimeConnection } from './useRealtimeConnection';
import { useAuthStore } from '@/modules/authentication/store';

export function useWebSocket() {
  const snapshot = useRealtimeConnection();
  const accessToken = useAuthStore((s) => s.accessToken);

  const reconnect = useCallback(() => {
    void connect();
  }, []);

  const disconnectNow = useCallback(() => {
    void disconnect();
  }, []);

  return {
    ...snapshot,
    /** Convenience: is there an active user? */
    hasToken: !!accessToken,
    reconnect,
    disconnect: disconnectNow,
  };
}