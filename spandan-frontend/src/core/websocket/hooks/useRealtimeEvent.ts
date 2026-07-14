/**
 * useRealtimeEvent — register a one-shot handler for a given event type.
 *
 * Decision D-11 + D-14. The callback is stored in a ref so the subscription
 * doesn't need to re-register on every render.
 */

import { useEffect, useRef } from 'react';
import { on } from '../eventDispatcher';
import type { EventPayload, EventType } from '../eventRegistry';

export function useRealtimeEvent<T extends EventType>(
  type: T,
  handler: (payload: EventPayload<T>) => void,
): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    return on(type, (payload) => handlerRef.current(payload));
  }, [type]);
}