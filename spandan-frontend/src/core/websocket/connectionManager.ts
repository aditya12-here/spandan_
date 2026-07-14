/**
 * Connection Manager — STOMP client lifecycle, auth, reconnect, refresh-on-401.
 *
 * Decision D-1, D-2, D-6, D-19.
 *
 * One `Client` instance per app session. Token-bound. Refresh on STOMP 401
 * via the shared `core/api/refreshScheduler` (single-flight).
 */

import { Client, type IFrame } from '@stomp/stompjs';
import { useAuthStore } from '@/modules/authentication/store';
import { handle401AndMaybeRefresh } from '@/modules/authentication/refreshScheduler';
import { refresh as refreshTokens } from '@/modules/authentication/api';
import { useWebSocketStore } from './store';
import { startHeartbeat } from './heartbeat';
import { backoffMs } from './backoff';

const RECONNECT_MAX = 10;

let client: Client | null = null;
let heartbeatStop: (() => void) | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

function cancelReconnect(): void {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

function startHeartbeatFor(): void {
  heartbeatStop?.();
  heartbeatStop = startHeartbeat(
    () => useWebSocketStore.getState().lastFrameAt,
    () => {
      useWebSocketStore.getState().setConnection('reconnecting');
    },
    { incomingIntervalMs: 10_000 },
  );
}

function getWsUrl(): string {
  const base = (import.meta.env.VITE_WS_TARGET as string | undefined) ?? '/ws';
  return base;
}

function buildClient(token: string | null): Client {
  const url = getWsUrl();
  return new Client({
    brokerURL: url,
    connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
    reconnectDelay: 0,
    heartbeatIncoming: 10_000,
    heartbeatOutgoing: 10_000,
    debug: () => {
      /* STOMP debug noise off */
    },
  });
}

function onWebSocketClose(): void {
  const state = useWebSocketStore.getState();
  if (state.reconnect.attempts >= RECONNECT_MAX) {
    state.setConnection('error');
    return;
  }
  state.setConnection('reconnecting');
  const attempt = state.reconnect.attempts;
  const wait = backoffMs(attempt);
  const nextAt = Date.now() + wait;
  state.setReconnect({ nextAttemptAt: nextAt, attempts: attempt + 1 });
  cancelReconnect();
  reconnectTimer = setTimeout(() => {
    void connect();
  }, wait);
}

function onStompErrorFrame(frame: IFrame): void {
  const body = (frame.body ?? '').toString();
  const isAuth = /unauthor/i.test(body) || frame.headers?.['message'] === 'Unauthorized';
  if (!isAuth) {
    // Log non-401 STOMP errors for diagnostics.
    // eslint-disable-next-line no-console
    console.warn('[ws] stomp error frame:', body || frame.headers?.['message']);
    return;
  }

  const state = useWebSocketStore.getState();
  state.setConnection('error');
  cancelReconnect();

  void (async () => {
    try {
      await handle401AndMaybeRefresh(
        { response: { status: 401, data: body, headers: frame.headers ?? {} } } as never,
        { request: () => Promise.reject(new Error('WS refresh not via REST')) } as never,
        { headers: { Authorization: '' } } as never,
        async () => {
          const refreshToken = useAuthStore.getState().refreshToken;
          if (!refreshToken) throw new Error('No refresh token available');
          return refreshTokens({ refreshToken });
        },
        (response) => useAuthStore.getState().setSession(response),
      );
      // The store now holds the fresh tokens via setSession. Reconnect
      // with the new bearer.
    } catch {
      /* fall through */
    }
    void connect();
  })();
}

export async function connect(): Promise<void> {
  const token = useAuthStore.getState().accessToken;
  if (!token) {
    useWebSocketStore.getState().setConnection('offline');
    return;
  }

  await disconnect();

  useWebSocketStore.getState().setConnection('connecting');
  const c = buildClient(token);
  client = c;

  c.onConnect = () => {
    useWebSocketStore.getState().setConnection('connected');
    useWebSocketStore.getState().setReconnect({
      attempts: 0,
      nextAttemptAt: null,
      lastError: null,
    });
    useWebSocketStore.getState().markFrame();
    startHeartbeatFor();
  };

  c.onStompError = (frame: IFrame) => onStompErrorFrame(frame);
  c.onWebSocketClose = onWebSocketClose;
  c.onWebSocketError = (e: unknown) => {
    useWebSocketStore.getState().setReconnect({ lastError: e as Error });
  };

  try {
    c.activate();
  } catch (err) {
    useWebSocketStore.getState().setReconnect({ lastError: err as Error });
    useWebSocketStore.getState().setConnection('error');
  }
}

export async function disconnect(): Promise<void> {
  cancelReconnect();
  heartbeatStop?.();
  heartbeatStop = null;
  if (client) {
    try {
      await client.deactivate();
    } catch {
      /* ignore */
    }
    client = null;
  }
  useWebSocketStore.getState().reset();
}

export function getStompClient(): Client | null {
  return client;
}

export function __resetConnectionForTests(): void {
  client = null;
  heartbeatStop = null;
  cancelReconnect();
}