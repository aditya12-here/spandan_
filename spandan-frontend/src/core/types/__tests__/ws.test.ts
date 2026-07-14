import { describe, it, expect } from 'vitest';
import type { ConnectionState, ConnectionStatus, ReconnectStrategy, EventEnvelope, WsEvent, TopicSubscription, TopicMap, NotificationPayload, PollUpdatePayload, SessionPayload } from '../ws';

describe('ws types', () => {
  it('ConnectionState is a union of strings', () => {
    const state: ConnectionState = 'connected';
    expect(['idle', 'connecting', 'connected', 'reconnecting', 'offline', 'error']).toContain(state);
  });

  it('ConnectionStatus includes state and error info', () => {
    const cs: ConnectionStatus = { state: 'connected', lastConnectedAt: null, lastErrorAt: null, reconnectAttempts: 0, error: null };
    expect(cs.state).toBe('connected');
  });

  it('ReconnectStrategy has backoff config', () => {
    const rs: ReconnectStrategy = { maxAttempts: 10, baseDelayMs: 1000, maxDelayMs: 30000, jitterMs: 250 };
    expect(rs.maxAttempts).toBe(10);
  });

  it('EventEnvelope is generic', () => {
    const ev: EventEnvelope<'test', { value: number }> = { type: 'test', payload: { value: 42 }, ts: '2024-01-01T00:00:00Z' };
    expect(ev.payload.value).toBe(42);
  });

  it('WsEvent is a discriminated union', () => {
    const ev: WsEvent = { type: 'poll.started', payload: {}, ts: '2024-01-01T00:00:00Z' };
    expect(ev.type).toContain('poll');
  });

  it('TopicSubscription tracks subscriber count', () => {
    const ts: TopicSubscription = { topic: '/topic/poll/123', subscriberCount: 2, subscribed: true, subscriptionId: 'sub-1' };
    expect(ts.subscriberCount).toBe(2);
  });

  it('TopicMap defines typed topic patterns', () => {
    const map: TopicMap = {} as TopicMap;
    expect(typeof map).toBe('object');
  });

  it('NotificationPayload has notification fields', () => {
    const np: NotificationPayload = { id: '1', title: 'Test', body: 'Body', kind: 'info' };
    expect(np.title).toBe('Test');
  });

  it('PollUpdatePayload has session and question info', () => {
    const pu: PollUpdatePayload = { sessionId: 's1', questionId: 'q1', status: 'active', startedAt: '2024-01-01T00:00:00Z' };
    expect(pu.status).toBe('active');
  });

  it('SessionPayload has session metadata', () => {
    const sp: SessionPayload = { sessionId: 's1', classId: 'c1', status: 'active', participantCount: 30, startedAt: '2024-01-01T00:00:00Z' };
    expect(sp.participantCount).toBe(30);
  });
});
