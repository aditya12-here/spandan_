/**
 * Subscription Manager — ref-counted topic subscriptions.
 *
 * Decision D-7. First subscribe → STOMP subscribe; last unsubscribe → STOMP
 * unsubscribe. Prevents duplicate subscriptions and memory leaks.
 *
 * Phase 3 fix: deferral listener is properly unsubscribed when the topic
 * is finally subscribed (or when ref-count reaches zero).
 */

import { useWebSocketStore } from './store';
import { getStompClient } from './connectionManager';
import { dispatch } from './eventDispatcher';

interface SubscriptionEntry {
  count: number;
  subId: string | null;
  /** Set when we deferred a subscription waiting for the connection. */
  deferredUnsubscribe: (() => void) | null;
}

const refCounts = new Map<string, SubscriptionEntry>();

function doSubscribe(topic: string): void {
  const entry = refCounts.get(topic);
  if (!entry || entry.subId) return;
  const client = getStompClient();
  if (!client || !client.connected) return;
  const sub = client.subscribe(topic, (message) => {
    if (typeof message.body === 'string') {
      dispatch(message.body);
    }
  });
  entry.subId = sub.id;
  // If we previously set up a deferred listener, cancel it now.
  if (entry.deferredUnsubscribe) {
    entry.deferredUnsubscribe();
    entry.deferredUnsubscribe = null;
  }
}

function ensureSubscribed(topic: string): void {
  const entry: SubscriptionEntry =
    refCounts.get(topic) ?? { count: 0, subId: null, deferredUnsubscribe: null };
  entry.count += 1;
  refCounts.set(topic, entry);

  if (entry.count === 1) {
    const client = getStompClient();
    if (client && client.connected) {
      doSubscribe(topic);
    } else {
      // Not connected yet — defer until connection state changes.
      // CRITICAL: capture the unsubscribe so we can detach on subscribe
      // success or on ref-count zero.
      const unsub = useWebSocketStore.subscribe((state) => {
        if (state.connection === 'connected') doSubscribe(topic);
      });
      entry.deferredUnsubscribe = unsub;
    }
  }
}

/**
 * Increment ref count for `topic`. Subscribes on first increment.
 * Returns an unsubscribe function.
 */
export function subscribe(topic: string): () => void {
  ensureSubscribed(topic);

  let unsubscribed = false;
  return () => {
    if (unsubscribed) return;
    unsubscribed = true;
    const e = refCounts.get(topic);
    if (!e) return;
    e.count = Math.max(0, e.count - 1);
    if (e.count === 0) {
      if (e.subId) {
        const client = getStompClient();
        client?.unsubscribe(e.subId);
      }
      if (e.deferredUnsubscribe) {
        e.deferredUnsubscribe();
        e.deferredUnsubscribe = null;
      }
      refCounts.delete(topic);
    }
  };
}

/** Test hook. */
export function __resetSubscriptionsForTests(): void {
  refCounts.clear();
}