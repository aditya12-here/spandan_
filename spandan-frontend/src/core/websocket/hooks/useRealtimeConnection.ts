/**
 * useRealtimeConnection — read connection state.
 *
 * Decision D-12. Returns a stable snapshot of the Zustand store; the
 * component re-renders only when the relevant fields change.
 */

import { useWebSocketStore } from '../store';
import type { ConnectionState, ReconnectInfo } from '../types';

export interface RealtimeConnectionSnapshot {
  connection: ConnectionState;
  reconnect: ReconnectInfo;
  lastFrameAt: number;
}

export function useRealtimeConnection(): RealtimeConnectionSnapshot {
  const connection = useWebSocketStore((s) => s.connection);
  const reconnect = useWebSocketStore((s) => s.reconnect);
  const lastFrameAt = useWebSocketStore((s) => s.lastFrameAt);
  return { connection, reconnect, lastFrameAt };
}