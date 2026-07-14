export interface EventEnvelope<TType extends string = string, TPayload = unknown> {
  type: TType;
  payload: TPayload;
  ts: string;
  id?: string;
  correlationId?: string;
}

export type WsEvent =
  | NotificationEvent
  | PollEvent
  | SessionEvent;

export interface NotificationEvent {
  type: 'notification.created' | 'notification.updated' | 'notification.dismissed';
  payload: Record<string, unknown>;
  ts: string;
}

export interface PollEvent {
  type: 'poll.started' | 'poll.updated' | 'poll.ended' | 'poll.current';
  payload: Record<string, unknown>;
  ts: string;
}

export interface SessionEvent {
  type: 'session.started' | 'session.ended' | 'session.joined' | 'session.left';
  payload: Record<string, unknown>;
  ts: string;
}
