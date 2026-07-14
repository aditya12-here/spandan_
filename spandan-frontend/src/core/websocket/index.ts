// Public API for the WebSocket Architecture (core/websocket).

// Core
export { connect, disconnect, getStompClient } from './connectionManager';
export { backoffMs, shouldRetry } from './backoff';
export { startHeartbeat } from './heartbeat';
export { useWebSocketStore } from './store';
export { dispatch, on } from './eventDispatcher';
export { subscribe } from './subscriptionManager';

// Hooks
export { useRealtimeConnection } from './hooks/useRealtimeConnection';
export { useStompTopic } from './hooks/useStompTopic';
export { useRealtimeEvent } from './hooks/useRealtimeEvent';
export { useWebSocket } from './hooks/useWebSocket';

// Provider
export { RealtimeProvider } from './RealtimeProvider';

// Types
export type {
  ConnectionState,
  ReconnectInfo,
  EventEnvelope,
  UseTopicResult,
} from './types';
export type { EventType, EventPayload, AppEventEnvelope } from './eventRegistry';