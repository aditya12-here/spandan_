/**
 * useStompTopic — subscribe to a topic and return its latest message.
 *
 * Decision D-11 + D-13. Subscribes on mount, ref-counts via the manager,
 * returns the most recent payload. Cleanup is automatic.
 *
 * Implementation: hooks register a dispatcher handler on mount and
 * expose the last payload via component state.
 */

import { useEffect, useState } from 'react';
import { subscribe as managerSubscribe } from '../subscriptionManager';
import { on as onEvent } from '../eventDispatcher';
import { useRealtimeConnection } from './useRealtimeConnection';
import type { EventPayload, EventType } from '../eventRegistry';
import type { UseTopicResult } from '../types';

export function useStompTopic<T extends EventType>(
  topic: T,
): UseTopicResult<EventPayload<T>> {
  const [lastMessage, setLastMessage] = useState<EventPayload<T> | null>(null);
  const [receivedAt, setReceivedAt] = useState<number | null>(null);
  const { connection } = useRealtimeConnection();

  useEffect(() => {
    const unsubscribe = managerSubscribe(topic);

    const off = onEvent(topic, (payload) => {
      setLastMessage(payload);
      setReceivedAt(Date.now());
    });

    return () => {
      off();
      unsubscribe();
    };
  }, [topic]);

  return { lastMessage, receivedAt, connection };
}