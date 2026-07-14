/**
 * WebSocket architecture — shared types.
 *
 * Decision D-8: typed event envelope; per-area `EventMap` for compile-time safety.
 */

export type ConnectionState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'offline'
  | 'error';

export interface ReconnectInfo {
  attempts: number;
  nextAttemptAt: number | null;
  lastError: Error | null;
}

/** Generic envelope — every server frame is one of these. */
export interface EventEnvelope<TType extends string = string, TPayload = unknown> {
  /** Discriminator — must be a key of the area's event map. */
  type: TType;
  /** Payload — typed per `TType` via `EventMap`. */
  payload: TPayload;
  /** Server-emitted ISO timestamp. */
  ts: string;
  /** Optional delivery id for ack / dedup. */
  id?: string;
}

/** Hook return types. */
export interface UseTopicResult<TPayload> {
  /** Most recent payload for the topic. Replaced on each new message. */
  lastMessage: TPayload | null;
  /** When the last message arrived (epoch ms). */
  receivedAt: number | null;
  /** Connection state at subscription time. */
  connection: ConnectionState;
}