/**
 * Event Registry — typed event maps per area.
 *
 * Decision D-8. Each feature area declares its events; the global `EventMap`
 * is the union. `EventEnvelope` is derived.
 */

import type { EventEnvelope } from './types';

/* -------------------------------------------------------------------------- */
/*  Notifications                                                            */
/* -------------------------------------------------------------------------- */
export interface NotificationEvents {
  'notifications.new': {
    id: string;
    kind: 'info' | 'warning' | 'alert' | 'success';
    title: string;
    body: string;
    link?: string;
  };
  'notifications.unread-count': { count: number };
}

/* -------------------------------------------------------------------------- */
/*  Polling / Live Session                                                  */
/* -------------------------------------------------------------------------- */
export interface PollEvents {
  'poll.started': { sessionId: string; at: string };
  'poll.ended': { sessionId: string; at: string };
  'poll.current': { sessionId: string; questionId: string };
  'poll.answer-count': { sessionId: string; questionId: string; count: number };
}

/* -------------------------------------------------------------------------- */
/*  Aggregate — feature modules extend this when they ship.                 */
/* -------------------------------------------------------------------------- */
export interface EventMap extends NotificationEvents, PollEvents {
  // Future areas add their map and `extends` this.
}

export type EventType = keyof EventMap;
export type EventPayload<T extends EventType> = EventMap[T];

export type AppEventEnvelope<T extends EventType = EventType> = EventEnvelope<
  T,
  EventPayload<T>
>;

/**
 * Per-user destination pattern. Backend convention.
 *
 *   /user/{userId}/queue/{area}
 */
export function userQueue(userId: string, area: string): string {
  return `/user/${userId}/queue/${area}`;
}

/**
 * Per-topic destination pattern. Backend convention.
 *
 *   /topic/{area}/{entityId}/{event?}
 */
export function topicDest(area: string, entityId: string, event?: string): string {
  const tail = event ? `/${event}` : '';
  return `/topic/${area}/${entityId}${tail}`;
}