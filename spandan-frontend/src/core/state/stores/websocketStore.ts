/**
 * WebSocket Store — connection state + reconnect info.
 *
 * Decision D-13. Does NOT persist (transient state — the connection is
 * re-established on every reload via `RealtimeProvider`).
 */

import { create } from 'zustand';

export interface ReconnectInfo {
  attempts: number;
  nextAttemptAt: number | null;
  lastError: Error | null;
}

export type ConnectionState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'offline'
  | 'error';

interface WebSocketState {
  connection: ConnectionState;
  reconnect: ReconnectInfo;
  lastFrameAt: number;
  setConnection: (state: ConnectionState) => void;
  setReconnect: (info: Partial<ReconnectInfo>) => void;
  markFrame: () => void;
  reset: () => void;
}

const INITIAL = {
  connection: 'idle' as ConnectionState,
  reconnect: { attempts: 0, nextAttemptAt: null, lastError: null } as ReconnectInfo,
  lastFrameAt: 0,
};

export const useWebSocketStore = create<WebSocketState>((set) => ({
  ...INITIAL,
  setConnection: (connection) => set({ connection }),
  setReconnect: (info) =>
    set((s) => ({
      reconnect: { ...s.reconnect, ...info },
    })),
  markFrame: () => set({ lastFrameAt: Date.now() }),
  reset: () => set({ ...INITIAL }),
}));