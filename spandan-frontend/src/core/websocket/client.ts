/**
 * Public STOMP client factory.
 *
 * Most logic lives in `connectionManager.ts`. This file exposes a small
 * `getStompClient()` accessor that the subscription manager and tests use.
 */

export { connect, disconnect, getStompClient } from './connectionManager';
export { backoffMs, shouldRetry } from './backoff';
export { startHeartbeat } from './heartbeat';
export { useWebSocketStore } from './store';
export { dispatch, on } from './eventDispatcher';
export { subscribe } from './subscriptionManager';
export type { EventType, EventPayload, AppEventEnvelope } from './eventRegistry';
export type { ConnectionState, ReconnectInfo, EventEnvelope, UseTopicResult } from './types';