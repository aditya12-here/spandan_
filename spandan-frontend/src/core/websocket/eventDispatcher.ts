/**
 * Event Dispatcher — parse, validate, route to handlers.
 *
 * Decision D-9. One handler per topic. Errors in handlers are caught and
 * logged; a bad handler doesn't break the dispatcher.
 */

import { useWebSocketStore } from './store';
import type { AppEventEnvelope, EventPayload, EventType } from './eventRegistry';

type AnyHandler = (envelope: AppEventEnvelope) => void;

const handlers = new Map<EventType, Set<AnyHandler>>();

/** Register a one-shot handler. Returns the unsubscribe function. */
export function on<T extends EventType>(
  type: T,
  handler: (payload: EventPayload<T>, envelope: AppEventEnvelope<T>) => void,
): () => void {
  const wrapped: AnyHandler = (env) => {
    if (env.type !== type) return;
    try {
      handler(env.payload as EventPayload<T>, env as AppEventEnvelope<T>);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(`[ws] handler for ${type} threw`, err);
    }
  };
  let set = handlers.get(type);
  if (!set) {
    set = new Set();
    handlers.set(type, set);
  }
  set.add(wrapped);
  return () => {
    set?.delete(wrapped);
  };
}

/**
 * Dispatch a raw message frame to handlers.
 *
 * Decision D-15. Malformed messages log + drop, never crash.
 */
export function dispatch(raw: string): void {
  let env: AppEventEnvelope;
  try {
    const parsed = JSON.parse(raw) as Partial<AppEventEnvelope>;
    if (!parsed || typeof parsed.type !== 'string') {
      // eslint-disable-next-line no-console
      console.warn('[ws] dropping message with no type', parsed);
      return;
    }
    env = parsed as AppEventEnvelope;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[ws] failed to parse message', err);
    return;
  }

  const set = handlers.get(env.type as EventType);
  if (!set || set.size === 0) {
    return;
  }

  for (const handler of set) {
    handler(env);
  }

  useWebSocketStore.getState().markFrame();
}

/** Test hook. */
export function __resetForTests(): void {
  handlers.clear();
}