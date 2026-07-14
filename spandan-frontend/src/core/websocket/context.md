# Spandan Core WebSocket Architecture — Context

> Phase 1 deliverable — Architecture analysis, engineering decisions, and implementation plan.
> Phase 2 will produce the production-ready code based on this document.

---

## 1. Overview

### Purpose
Produce the engineering implementation plan for the **Frontend WebSocket Architecture** of the Spandan platform. The realtime layer is the complement to the REST API: it pushes state changes (notifications, poll state, live session events) to the client as they happen.

This architecture must describe how the frontend:

- Connects to the Realtime Communication Service over STOMP/WebSocket.
- Authenticates the connection using the existing access token.
- Subscribes to topics and dispatches events to subscribers.
- Reconnects, retries, and survives token refresh.
- Exposes a small set of typed hooks (`useRealtimeConnection`, `useStompTopic`) that feature modules use to react to events.

### Objectives
1. **One connection** — single STOMP client per app session.
2. **Reusable** — feature modules subscribe via hooks; no feature owns the connection.
3. **Resilient** — reconnects with backoff; survives token refresh; exposes state.
4. **Secure** — token-bound; reconnect after 401 triggers refresh.
5. **Type-safe** — typed event envelopes; no `any` payloads.
6. **A11y** — connection status is screen-reader-friendly.

### Scope
- Connection manager (lifecycle, heartbeat, reconnect, auth)
- Subscription manager (topic refs, cleanup)
- Event registry (typed events)
- Event dispatcher
- Auth integration (JWT, refresh-on-401)
- Hooks (`useRealtimeConnection`, `useStompTopic`, `useRealtimeEvent`)
- Connection state hook

**Out of scope (this prompt):**
- REST API (separate prompt)
- Backend messaging design (frozen)
- Business workflows (those live in modules)

---

## 2. Existing Architecture Analysis

### Current Realtime State

| Location | What's there | Issue |
|---|---|---|
| `src/core/websocket/` | Empty directory | Reserved; nothing here yet |
| `src/core/layout/header/RealtimeStatusBadge.tsx` | Hard-coded `'offline'` status | TODO comment refers to a `useWebSocketStore` that doesn't exist |
| `package.json` | No `sockjs-client` or `@stomp/stompjs` | STOMP not yet installed |
| `vite.config.ts` | WebSocket dev proxy `/ws` → `localhost:8090` | Wired at the network layer, no client |
| Backend (`spandan-realtime-communication-service`) | STOMP endpoint at `/ws`; topics like `/topic/poll/{id}`, `/user/{id}/queue/notifications` | Backend is ready; no consumer |

### Strengths
- The Vite dev proxy already routes `/ws` to the realtime service.
- The `RealtimeStatusBadge` UI is in place — once state is wired, it lights up.
- Backend contracts are frozen and well-documented.
- The `LayoutHeader` already imports a `useWebSocketStore` (planned, not implemented).
- Token refresh is already a singleton in `core/api/`.

### Weaknesses
1. **No STOMP client installed.** `sockjs-client` and `@stomp/stompjs` are not in `package.json`.
2. **No connection manager.** A STOMP client needs lifecycle, auth, reconnect, heartbeat, and refresh-on-401.
3. **No subscription manager.** Each component would need to subscribe manually, leading to duplicate subscriptions and leaks.
4. **No event registry.** Every feature would invent its own event-name handling.
5. **No Zustand store for connection state.** The `RealtimeStatusBadge` says "TODO: read from useWebSocketStore".
6. **No hooks for consumers.** No `useRealtimeEvent`, no `useStompTopic`.
7. **No offline / reconnect strategy.** The backend's heartbeat and STOMP heartbeat are not handled.
8. **No normalizer / validator.** Malformed messages would crash the dispatcher.
9. **No memory bound.** Unbounded subscriber count on a topic would leak.

### Compatibility Analysis
| Concern | Status |
|---|---|
| Vite WS dev proxy `/ws` | ✅ Already configured |
| Backend STOMP topics (frozen) | ✅ `/topic/...`, `/user/{id}/queue/...` |
| JWT in `useAuthStore` (Zustand) | ✅ Already a singleton |
| `RealtimeStatusBadge` UI shell | ✅ Exists, awaits state |
| TanStack Query invalidation hooks from events | ⚠️ Pattern not yet wired |

---

## 3. Relevant Backend Analysis

| Backend service | Frontend touchpoints | Concerns |
|---|---|---|
| **Realtime Communication Service** (8090) | STOMP over WebSocket; per-user queues (`/user/{id}/queue/*`); per-topic broadcasts (`/topic/*`); heartbeat (server default 10s) | Connection lifecycle, token in `connectHeaders` |
| **Notification Service** (8087) | Publishes to `/user/{id}/queue/notifications` (consumer subscribes) | Backend remains source of truth |
| **Polling Service** (8082) | Publishes to `/topic/poll/{id}/...` (lifecycle events) | No client-side quiz logic |
| **Authentication Service** (8081) | Issues access + refresh tokens | Used for STOMP `connectHeaders` |

**Integration points:**
- 401 from STOMP error frame → trigger `core/api/refreshScheduler` → reconnect with new token.
- Backend heartbeat (10s default) → if missed, treat as offline.
- Per-user queues → subscribed after `userId` known.
- Per-topic broadcasts → subscribed on demand by feature modules.

---

## 4. Gap Analysis

### Current vs Required

| Dimension | Current | Required |
|---|---|---|
| Connection manager | ❌ None | ✅ Singleton client with auth + reconnect + heartbeat |
| Subscription manager | ❌ None | ✅ Topic refs with cleanup; ref-counted |
| Event registry | ❌ None | ✅ Central typed registry; per-area typed events |
| Event dispatcher | ❌ None | ✅ Routes parsed events to handlers; error isolation |
| Auth integration | ❌ None | ✅ Connect with `Authorization: Bearer`; refresh on 401 |
| Connection recovery | ❌ None | ✅ Exponential backoff; token refresh mid-reconnect |
| State sync | ❌ Static badge | ✅ Zustand `useWebSocketStore` with `connection`, `lastError`, `reconnectAttempts` |
| Event normalization | ❌ None | ✅ Parse + validate + ignore unknown with warning |
| Hooks | ❌ None | ✅ `useRealtimeConnection`, `useStompTopic`, `useRealtimeEvent` |
| Offline detection | ❌ None | ✅ `navigator.onLine` + heartbeat timeout |
| Replay | ❌ None | ⏳ DEFERRED — Recommended enhancement |
| Compression | ❌ None | ⏳ DEFERRED — Recommended enhancement |
| Bundle size | ⚠️ STOMP + SockJS add ~30 KB gzipped | Acceptable; both tree-shakeable |

### Architecture Gaps
- No "what events exist" registry. Modules must guess topic names.
- No typed event envelopes. Every module re-parses JSON.

### Performance Gaps
- Unbounded subscriber count.
- No message throttling.
- No per-topic backpressure.

### Security Gaps
- Token in `connectHeaders` is visible to the browser console (low risk; tokens are already in `localStorage`).
- No replay-attack protection (handled at app level by the gateway).

### Scalability Gaps
- One connection per app session is right; ref-counting per topic is missing.

---

## 5. Engineering Decisions

> 22 decisions. Each: Decision → Reason → Alternatives → Rejected → Impact.

### D-1 — STOMP over native WebSocket (per backend)
**Decision:** Use `@stomp/stompjs` over `sockjs-client` for transport.
**Reason:** Backend exposes STOMP at `/ws`. STOMP provides topic-based pub/sub, heartbeats, and ack semantics.
**Rejected:** Native `WebSocket` (no STOMP semantics), Socket.IO (different protocol).
**Impact:** Battle-tested; matches backend.

### D-2 — Singleton client per app session
**Decision:** One `Client` instance, owned by a Zustand store. Multiple components share it.
**Reason:** Avoids connection storms; one heartbeat; one auth.
**Rejected:** Per-feature client (drift, multiple sockets).
**Impact:** One source.

### D-3 — Connection manager with state machine
**Decision:** `idle → connecting → connected → reconnecting → offline → error`. Exposed via `useRealtimeConnection()`.
**Reason:** Predictable lifecycle; tests can drive transitions; UI reflects state.
**Rejected:** Boolean `connected` only (loses nuance).
**Impact:** UI (the `RealtimeStatusBadge`) lights up correctly across all five states.

### D-4 — Reconnect with exponential backoff + jitter
**Decision:** `min(30_000, 1_000 * 2 ** attempt) + random(0, 250)` ms. Capped at 30s; random jitter avoids thundering herd.
**Reason:** Standard pattern. Jitter prevents the entire app fleet from reconnecting simultaneously.
**Rejected:** Linear backoff (slow to recover from outages), no jitter (thundering herd).
**Impact:** Calm recovery.

### D-5 — Heartbeat: STOMP heart-beat negotiation
**Decision:** Send `heartbeat outgoing: 10_000`, expect `heartbeat incoming: 10_000`. STOMP library handles ping/pong.
**Reason:** Matches backend default; detects half-open connections.
**Rejected:** Manual ping (more code, no benefit).
**Impact:** Free.

### D-6 — Auth integration: connect with current access token; refresh on 401
**Decision:** `client.activate({ token: useAuthStore.getState().accessToken })`; on STOMP error frame with status 401, run the existing `core/api/refreshScheduler` once, then reconnect.
**Reason:** Single source of refresh logic; transport-agnostic.
**Rejected:** Inline refresh in STOMP client (duplication).
**Impact:** Calm recovery.

### D-7 — Topic subscription ref-counted
**Decision:** `useStompTopic(topic)` increments a per-topic subscriber count; subscribes on first, unsubscribes on last.
**Reason:** Avoids duplicate subscriptions and prevents memory leaks.
**Rejected:** Subscribe on every hook call (duplicates), manual cleanup (drift).
**Impact:** One subscription per topic, regardless of how many components care.

### D-8 — Event registry: typed event envelope
**Decision:** Every event has a `type: string` discriminator and a `payload: unknown` slot. Per-area `EventTypeMap` type makes `useRealtimeEvent('notifications.new')` fully typed.
**Reason:** Compile-time safety for event consumers; runtime extensibility.
**Rejected:** `any` payloads (drift), no registry (grep required).
**Impact:** Refactor-safe; one source for topic names.

### D-9 — Event dispatcher: per-topic handler map
**Decision:** `eventRegistry[topic] = (envelope) => void` — a single function per topic. Errors in handlers are caught and logged; one bad handler doesn't break the dispatcher.
**Reason:** Error isolation; predictable subscription.
**Rejected:** Multi-handler pub/sub (more complex, no immediate need).
**Impact:** Calm; testable.

### D-10 — State in Zustand (matches existing pattern)
**Decision:** `useWebSocketStore` — `connection`, `lastError`, `reconnectAttempts`, `lastEventAt`. Read by `RealtimeStatusBadge` and any feature that wants live connection state.
**Reason:** Same pattern as `useAuthStore`, `useLayoutStore`.
**Rejected:** React Context (re-render storms).
**Impact:** Consistent.

### D-11 — Hooks: small, typed, role-scoped
**Decision:**
- `useRealtimeConnection()` — connection state (read-only).
- `useStompTopic<T>(topic)` — subscribe on mount, returns `lastMessage: T | null` and clears on unmount.
- `useRealtimeEvent<T>(type, handler)` — register a one-shot handler that fires for a given event type.
**Reason:** Three orthogonal concerns. Each hook does one thing.
**Rejected:** `useRealtime(...)` god-hook (too many args).
**Impact:** Composable.

### D-12 — Connection state hook reads Zustand
**Decision:** `useRealtimeConnection` returns `{ connection, lastError, reconnectAttempts, lastEventAt }` from the store, not the client directly.
**Reason:** Components shouldn't touch the client; they only care about state.
**Rejected:** Hook returns client (leak).
**Impact:** Encapsulated.

### D-13 — Topic subscription hook: cleanup on unmount only
**Decision:** `useStompTopic` cleans up on unmount; no manual unsubscribe needed.
**Reason:** TanStack Query-style ergonomics.
**Rejected:** Manual `useEffect` cleanup (drift).
**Impact:** Less boilerplate.

### D-14 — Handler hook: refs for the latest callback
**Decision:** `useRealtimeEvent` stores the callback in a ref so the subscription is stable.
**Reason:** Avoids re-subscribing on every render.
**Rejected:** Use effect dep on handler (re-subscribes; leaks).
**Impact:** Stable.

### D-15 — Event normalization: parse + validate + ignore
**Decision:** Every incoming message is `JSON.parse`'d. If parsing fails, log and drop. If `type` is unknown, log a warning and drop. Only known types are dispatched.
**Reason:** A malformed event must not crash the dispatcher.
**Rejected:** `any`-cast + always-dispatch (drift).
**Impact:** Robust.

### D-16 — Heartbeat timeout: 2× the negotiated interval
**Decision:** If no incoming frame for 20s (negotiated 10s incoming, 10s grace), mark `connection = 'offline'`, attempt reconnect.
**Reason:** Standard pattern.
**Rejected:** Single tick (false positives).
**Impact:** Reliable.

### D-17 — Offline detection: `navigator.onLine` + heartbeat timeout
**Decision:** `navigator.onLine` toggles `connection` to `'offline'` immediately. Heartbeat timeout toggles to `'reconnecting'`.
**Reason:** Cheap and accurate.
**Rejected:** Network polling.
**Impact:** Predictable.

### D-18 — Authentication: `Authorization: Bearer ${accessToken}` in `connectHeaders`
**Decision:** Read the token synchronously from `useAuthStore.getState().accessToken`. Refresh on 401 via the existing `refreshScheduler`.
**Reason:** Same pattern as the REST client.
**Rejected:** Header-only auth (backend doesn't support it).
**Impact:** Consistent.

### D-19 — Token refresh mid-connection
**Decision:** On STOMP error frame with `headers.message === 'Unauthorized'` (or status 401), call `core/api/refreshScheduler`. After successful refresh, call `client.deactivate()` then re-`activate()` with the new token. Don't reconnect until refresh completes.
**Reason:** Single-flight, backend-authoritative.
**Rejected:** Re-`activate()` with the same old token (loop).
**Impact:** Smooth re-auth.

### D-20 — Topic organization: hierarchical strings
**Decision:** Topics are plain strings. Per-user: `/user/{userId}/queue/{area}`. Per-topic: `/topic/{area}/{entityId}/{event}`. Module subscribes to the path that matches its scope.
**Reason:** Matches backend conventions.
**Rejected:** JSX-as-config (no serialization).
**Impact:** Predictable.

### D-21 — Event buffer: 1 message in-flight per subscriber
**Decision:** On a new event for a topic, replace the previous "last" message for that subscriber. Don't queue.
**Reason:** Real-time data is perishable; queues add memory and lag.
**Rejected:** Per-subscriber queue (memory blowup).
**Impact:** Predictable memory.

### D-22 — Testing strategy: hook-level, integration per area
**Decision:**
- Unit: `eventRegistry`, `eventNormalizer`, `backoff()` pure functions.
- Integration: `useStompTopic` with a fake STOMP client in tests.
- E2E: Playwright against a stubbed gateway (out of scope for v1).
**Reason:** Layered; cheap unit tests; realistic integration.
**Rejected:** E2E only (slow, brittle).
**Impact:** Fast feedback.

---

## 6. Proposed WebSocket Architecture

### 6.1 Folder Organization

```
src/core/websocket/
├── context.md                       this file
├── index.ts                         barrel
├── client.ts                        STOMP Client factory + lifecycle
├── connectionManager.ts             connect, reconnect, refresh-on-401
├── subscriptionManager.ts           ref-counted topic subscriptions
├── eventRegistry.ts                  typed event maps (per area)
├── eventDispatcher.ts                parses, normalizes, dispatches
├── store.ts                         useWebSocketStore (Zustand)
├── hooks/
│   ├── useRealtimeConnection.ts     reads connection state
│   ├── useStompTopic.ts              subscribes + lastMessage
│   └── useRealtimeEvent.ts           registers handler
├── types.ts                         event envelope, connection states
├── backoff.ts                       exponential backoff with jitter
├── heartbeat.ts                     heartbeat timeout watchdog
└── __tests__/                       unit + integration
```

### 6.2 Connection Manager

```ts
// core/websocket/connectionManager.ts
import { Client } from '@stomp/stompjs';

export function createConnection(deps: {
  getToken: () => string | null;
  onState: (state: ConnectionState) => void;
  onEvent: (envelope: EventEnvelope) => void;
}): Client { /* ... */ }
```

`Client` is owned by the store. Connection manager listens for state changes and drives transitions.

### 6.3 Subscription Manager

```ts
// core/websocket/subscriptionManager.ts
export function subscribe(topic: string): () => void {
  // Increments ref count; subscribes on first.
  // Returns unsubscribe function.
}
```

Topic ref-counts. First subscription → STOMP `subscribe(topic, handler)`. Last unsubscribe → STOMP `unsubscribe(id)`.

### 6.4 Event Registry

```ts
// core/websocket/eventRegistry.ts
export interface NotificationEvents {
  'notifications.new': { id: string; title: string; body: string; kind: NotificationKind };
}
export interface PollEvents {
  'poll.started': { sessionId: string; at: string };
  'poll.ended':   { sessionId: string; at: string };
  'poll.current': { sessionId: string; questionId: string };
}

export interface EventMap extends NotificationEvents, PollEvents {
  // ... future areas add their own map and `extends` this.
}

export type EventType = keyof EventMap;
export type EventEnvelope<T extends EventType = EventType> = {
  type: T;
  payload: EventMap[T];
  ts: string;
};
```

### 6.5 Hook Patterns

```ts
// core/websocket/hooks/useStompTopic.ts
export function useStompTopic<T extends EventType>(topic: string): {
  lastMessage: EventEnvelope<T> | null;
} {
  // Subscribe on mount, unsubscribe on unmount, ref-counted.
}

// core/websocket/hooks/useRealtimeEvent.ts
export function useRealtimeEvent<T extends EventType>(
  type: T,
  handler: (payload: EventMap[T]) => void,
): void {
  // Registers handler in the dispatcher; stable via ref.
}

// core/websocket/hooks/useRealtimeConnection.ts
export function useRealtimeConnection(): {
  connection: ConnectionState;
  lastError: Error | null;
  reconnectAttempts: number;
  lastEventAt: number | null;
} {
  // Reads from the Zustand store.
}
```

### 6.6 Dependency Rules

```
core/websocket  →  core/design-system  (Spinner, Toast)
                →  core/api  (refreshScheduler — for 401-on-reconnect)
                →  modules/authentication  (store — for token)
                ✗  modules/teacher/anything  ✗  modules/student/anything
                ✗  modules/admin/anything

modules/<role>/<feature>  →  core/websocket  (useStompTopic, useRealtimeEvent)
                            ✗  core/websocket internals beyond the public surface
```

### 6.7 Responsibility Boundaries

| Concern | Owner |
|---|---|
| STOMP client lifecycle | `core/websocket/connectionManager.ts` |
| Topic subscriptions (ref-counted) | `core/websocket/subscriptionManager.ts` |
| Event envelope types | `core/websocket/eventRegistry.ts` |
| Event parsing, normalization, dispatch | `core/websocket/eventDispatcher.ts` |
| Connection state | `core/websocket/store.ts` (Zustand) |
| Hooks for consumers | `core/websocket/hooks/*` |
| Token refresh mid-connection | `core/websocket/connectionManager.ts` calls `core/api/refreshScheduler` |
| Auth token source | `modules/authentication/store` |
| What events exist | `core/websocket/eventRegistry.ts` |
| How events are used | Feature modules |

---

## 7. Implementation Plan

### Order of implementation

1. **Phase 2.1 — Primitives**: types (`ConnectionState`, `EventEnvelope`), `backoff.ts` pure function.
2. **Phase 2.2 — Store**: `useWebSocketStore` (Zustand).
3. **Phase 2.3 — Event registry**: `eventRegistry.ts` with `NotificationEvents` and `PollEvents` maps.
4. **Phase 2.4 — Dispatcher**: `eventDispatcher.ts` (parse + normalize + dispatch).
5. **Phase 2.5 — Subscription manager**: ref-counted topic subscriptions.
6. **Phase 2.6 — Connection manager**: STOMP `Client` factory + reconnect + refresh-on-401.
7. **Phase 2.7 — Heartbeat watchdog**: 2× timeout detection.
8. **Phase 2.8 — Hooks**: `useRealtimeConnection`, `useStompTopic`, `useRealtimeEvent`.
9. **Phase 2.9 — Barrel export**: `core/websocket/index.ts`.
10. **Phase 2.10 — Provider integration**: `RealtimeProvider` in `core/providers/Providers.tsx`.

### Files to create

```
src/core/websocket/index.ts
src/core/websocket/types.ts
src/core/websocket/store.ts
src/core/websocket/backoff.ts
src/core/websocket/heartbeat.ts
src/core/websocket/eventRegistry.ts
src/core/websocket/eventDispatcher.ts
src/core/websocket/subscriptionManager.ts
src/core/websocket/connectionManager.ts
src/core/websocket/client.ts
src/core/websocket/hooks/useRealtimeConnection.ts
src/core/websocket/hooks/useStompTopic.ts
src/core/websocket/hooks/useRealtimeEvent.ts
src/core/websocket/__tests__/backoff.test.ts
src/core/websocket/__tests__/subscriptionManager.test.ts
```

### Files to modify

| File | Change |
|---|---|
| `src/core/providers/Providers.tsx` | Wrap children with `RealtimeProvider` |
| `src/core/layout/header/RealtimeStatusBadge.tsx` | Read from `useRealtimeConnection` (drop hard-coded `offline`) |
| `package.json` | Add `@stomp/stompjs` and `sockjs-client` |

### Files to remove

None. `RealtimeStatusBadge` is upgraded in place.

### Dependencies (new third-party packages)
- `@stomp/stompjs@7.x`
- `sockjs-client@1.6.x` (only if backend requires SockJS; STOMP can use native WebSocket directly)

### Integration Points

1. **`src/modules/authentication/`** — `useAuthStore` provides the access token; the connection manager reads it.
2. **`src/core/api/`** — `core/api/refreshScheduler` is invoked when the WS connection sees a 401 frame.
3. **`src/core/providers/Providers.tsx`** — wraps the app in `RealtimeProvider`, which boots the client.
4. **`src/core/layout/header/RealtimeStatusBadge.tsx`** — reads from `useRealtimeConnection`.

---

## 8. Backend Compatibility Strategy

| Backend service | Compatibility preserved | Action |
|---|---|---|
| **Realtime Communication Service** (8090) | STOMP topics at `/topic/*`, `/user/{id}/queue/*`; heartbeat 10s | Subscribe as-is |
| **Notification Service** (8087) | Publishes to `/user/{id}/queue/notifications` | Notifications module subscribes |
| **Polling Service** (8082) | Publishes to `/topic/poll/{id}/...` | Polling module subscribes |
| **Authentication Service** (8081) | Access + refresh tokens | Token read from `useAuthStore`; refresh on 401 |
| **Analytics Service** (8086) | None for v1 (REST only) | Defer to v2 |

**No backend contract is modified.** All topic names match the existing `spandan-realtime-communication-service/context.md` files.

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| **Connection storm on backend recovery** | Jitter in backoff schedule |
| **Token refresh race** | Single-flight via `refreshScheduler`; `activate()` only after refresh completes |
| **Reconnect loop on permanent 401** | After N failed refreshes, mark `connection = 'error'`; user can manually retry |
| **Memory leak from un-subscribed topics** | Ref-counting; tests cover add/remove symmetry |
| **Malformed message** | Try/catch + log + drop in dispatcher |
| **Bundle size** (STOMP + SockJS) | ~30 KB gzipped; both tree-shakeable |
| **Reconnect loop on slow networks** | Backoff caps at 30s; heartbeat timeout at 20s |
| **Cross-tab connection storms** | One tab per session is fine; the spec doesn't require multi-tab sync |
| **Lost events on reconnect** | Backend is source of truth; UI must refetch on `connected` transition |
| **Console-token exposure** | Same risk as REST; `localStorage` is the current trust model |

---

## 10. Future Improvements

- Multi-tab synchronization via `BroadcastChannel` (one tab's connection, others mirror state).
- Server-side-event-to-query invalidation helper (`useQueryInvalidateOn('poll.ended')`).
- Replay buffer for the last N events on reconnect.
- Per-message ack / receipt confirmation for high-value events.

---

## 11. Recommended Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

| ID | Title | Problem | Recommendation | Benefits | Trade-offs | Impact |
|---|---|---|---|---|---|---|
| **RE-WS-1** | Event replay | On reconnect, recent events are missed | Buffer last N events on backend; client requests `?since=cursor` | Resilient after drops | Backend change | Medium |
| **RE-WS-2** | Offline synchronization | App killed/paused → state drifts | On reconnect, fetch `/v1/sync?since=ts` | True offline-first | One round trip | Medium |
| **RE-WS-3** | Event compression | Large payloads | Negotiate `permessage-deflate` | Bandwidth | CPU | Low |
| **RE-WS-4** | Binary transport | Protobuf heavy messages | Move to `MessagePack` or protobuf | Smaller payloads | Schema mgmt | Low |
| **RE-WS-5** | Adaptive heartbeat | High-latency networks waste cycles | Server-pushed interval | Less traffic | Server change | Low |
| **RE-WS-6** | Message prioritization | UI vs analytics events compete | Priority queue per topic | Smooth UI | Complexity | Low |
| **RE-WS-7** | Event batching | Many small updates | Coalesce within a tick | Less work | Latency | Low |
| **RE-WS-8** | Observability dashboard | No visibility into connection health | Push metrics to backend | Data for ops | Privacy | Medium |

---

## 12. Validation Checklist (criteria for Phase 3)

- ✓ Frontend architecture respected (`core/websocket/` lives under `src/core/`)
- ✓ Folder structure respected
- ✓ WebSocket remains platform infrastructure
- ✓ No business logic introduced (correct streak, quiz logic, etc. are not in this layer)
- ✓ Backend compatibility preserved (no topic names changed)
- ✓ Authentication compatibility maintained (`useAuthStore` is the source)
- ✓ Connection management planned
- ✓ Subscription management planned
- ✓ Event routing planned (typed `EventMap`, ref-counted subscriptions)
- ✓ Security considered (token-bound, refresh on 401, message validation)
- ✓ Performance considered (ref-counting, single connection, heartbeat, no per-tab storm)
- ✓ Accessibility considered (connection status exposed as `role="status"`)
- ✓ No duplicate realtime logic (one client, ref-counted subscriptions, central dispatcher)
- ✓ No architectural violations (no `any`, no business logic, no module leakage)

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
