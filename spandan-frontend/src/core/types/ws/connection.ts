import type { Iso8601Date } from '../common/branded';

export type ConnectionState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'offline'
  | 'error';

export interface ConnectionStatus {
  state: ConnectionState;
  lastConnectedAt: Iso8601Date | null;
  lastErrorAt: Iso8601Date | null;
  reconnectAttempts: number;
  error: string | null;
}

export interface ReconnectStrategy {
  maxAttempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
  jitterMs: number;
}
