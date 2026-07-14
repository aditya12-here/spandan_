# 04 — Backend ↔ Frontend Mapping Specification

> **Question this answers:** *How does frontend communicate with backend?*

---

## 1. Service Map

| # | Service | Port | Frontend consumer | Transport | Auth |
|---|---|---|---|---|---|
| 1 | API Gateway | `8080` | `core/api/client.ts` | REST + `/ws` proxy | JWT (filter) |
| 2 | Auth Service | `8081` | `modules/authentication/` | REST | public + JWT |
| 3 | Polling Service | `8082` | `modules/{student,teacher}/{live-session,sessions}/` | REST + STOMP | role-gated |
| 4 | Question Generation | `8083` | `modules/teacher/question-generation/` | REST | TEACHER |
| 5 | Question Review | `8084` | `modules/admin/{review-queue,question-editor}/` | REST | ADMIN |
| 6 | Response Service | `8085` | `modules/{student,teacher}/analytics/` | REST | role-gated |
| 7 | Analytics Service | `8086` | `modules/{student,teacher,admin}/analytics/` | REST | role-gated |
| 8 | Notification Service | `8087` | `core/notifications/` (planned) | REST + STOMP | JWT |
| 9 | Reporting Service | `8088` | `modules/teacher/{sessions,history}/` | REST | TEACHER |
| 10 | Recording Service | `8091` | `modules/teacher/{transcript,live-monitoring}/` | REST + STOMP audio | TEACHER |
| 11 | RTC Service | `8090` | `core/websocket/` + feature subscribers | REST + STOMP | JWT |

A legacy Express + MongoDB backend at `:5000` is being replaced. Frontend targets the gateway; no service is hit directly except WebSocket to RTC (which the gateway proxies in production via `/ws`).

---

## 2. End-to-End Ownership

### Authentication

```
Auth Service
   ↓ REST  POST /api/v1/auth/login
modules/authentication/api.ts → useLogin hook
   ↓
modules/authentication/store (Zustand)
   ↓ persisted to localStorage
core/api/client (interceptor injects Bearer)
   ↓
core/api/client (interceptor 401 → refresh)
   ↓
Auth Service  POST /api/v1/auth/refresh
   ↓
new tokens persisted; original request retried
   ↓
modules/authentication/route-guards/RoleRouteGuard
   ↓
modules/{student,teacher,admin}
```

State ownership: **`modules/authentication/store`** is the only writer for `accessToken`/`refreshToken`/`user`. `core/api/client` reads via `useAuthStore.getState()`.

---

### Analytics

```
Analytics Service
   ↓ REST  GET /api/v1/analytics/student/{id}
modules/student/analytics/hooks/useStudentMetrics.ts (TanStack Query)
   ↓ typed props
core/design-system/data-display/  (MetricCard, StatisticCard, ScoreCard)
   ↓ composed
modules/student/analytics/pages/
```

The frontend never derives percentages. Every number is pre-computed.

---

### Live Session

```
Polling Service (REST) + RTC Service (STOMP)
   ↓ REST  POST /api/v1/quiz
modules/teacher/sessions/  (QuizStateMachine hook)
   ↓ STOMP  /topic/poll/{quizId}
core/websocket/  (single client, typed subscriptions)
   ↓
modules/student/live-session/  (AnswerSubmission component)
   ↓
Response Service  POST /api/v1/interactions
   ↓
Analytics Service  (Kafka pipeline, no direct frontend contact)
   ↓ back to
core/design-system/data-display/  (live metric updates)
```

---

### Notifications

```
Notification Service
   ↓ Kafka → STOMP  /user/{userId}/queue/notifications
core/websocket/
   ↓ typed payload
core/notifications/store (or modules/authentication/state)
   ↓
core/layout/header/NotificationArea  (bell + unread count)
```

`NotificationService` consumes Kafka topics from every other service and fans out via STOMP. Frontend never calls NotificationService directly except for `GET /api/v1/notifications` (history).

---

### Question Generation + Review (Teacher ↔ Admin handoff)

```
Teacher → modules/teacher/question-generation/
   ↓ POST /api/v1/questions/generate
Question Generation Service  (AI provider)
   ↓ Kafka → Question Review Service
Admin → modules/admin/review-queue/
   ↓ POST /api/v1/review/{id}/approve | /reject | /edit
Question Review Service
   ↓
modules/admin/publish/  POST /api/v1/quiz
Polling Service
   ↓
modules/student/live-session/  subscribes to /topic/poll/{id}
```

Teacher and Admin **never** import each other. The handoff is via the backend services.

---

## 3. REST Endpoints (canonical)

All paths are gateway-relative. The gateway routes them to the right service.

```
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
POST   /api/v1/auth/refresh
GET    /api/v1/auth/me

POST   /api/v1/auth/admin/users              (ADMIN)
PATCH  /api/v1/auth/admin/users/{id}/role   (ADMIN)
PATCH  /api/v1/auth/admin/users/{id}/status (ADMIN)

GET    /api/v1/quiz                          list
POST   /api/v1/quiz                          create
GET    /api/v1/quiz/{id}
POST   /api/v1/quiz/{id}/start
POST   /api/v1/quiz/{id}/end

POST   /api/v1/questions/generate
GET    /api/v1/questions/sets

GET    /api/v1/review/pending
POST   /api/v1/review/{id}/approve
POST   /api/v1/review/{id}/reject
POST   /api/v1/review/{id}/edit
POST   /api/v1/review/{id}/reorder

POST   /api/v1/interactions
GET    /api/v1/sessions/{id}/summary

GET    /api/v1/analytics/student/{id}
GET    /api/v1/analytics/classroom/{id}
GET    /api/v1/analytics/leaderboard
GET    /api/v1/analytics/engagement
GET    /api/v1/analytics/historical

GET    /api/v1/notifications
PATCH  /api/v1/notifications/{id}/read

GET    /api/v1/reports/...

POST   /api/v1/stream/start
POST   /api/v1/stream/stop
```

---

## 4. WebSocket Topics

| Topic | Owner | Subscribers | Payload |
|---|---|---|---|
| `/user/{userId}/queue/notifications` | Notification Service | `core/notifications/` | `NotificationEvent` |
| `/topic/poll/{quizId}` | RTC Service | `modules/student/live-session/`, `modules/teacher/sessions/` | `PollStateEvent` |
| `/topic/quiz/{quizId}/answers` | RTC Service | `modules/teacher/sessions/` | `AnswerCountEvent` |
| `/user/{userId}/queue/presence` | RTC Service | `core/notifications/` | `PresenceEvent` |
| `/topic/session/{sessionId}/transcript` | Recording Service | `modules/teacher/transcript/` | `TranscriptSegment` |

Topic ownership lives with the **service that emits** it. Subscribers never republish.

---

## 5. Authentication Flow

```
1. Login form → useLogin → POST /api/v1/auth/login
2. { accessToken, refreshToken, expiresIn, user } in AuthResponse
3. setSession() persists to localStorage via Zustand persist
4. JWT claims decoded for { sub, role, exp } → into user object
5. <RoleRouteGuard allow={[user.role]}> gates the workspace
6. <Header> reads user; <Sidebar> reads WORKSPACE_NAV_LISTS[role]

Token refresh (single-flight):
- Any 401 on a request that SENT an Authorization header
- → core/refreshScheduler (one in-flight Promise shared across concurrent 401s)
- → POST /api/v1/auth/refresh
- → success: original request retried with new token
- → failure: useAuthStore.clear() + redirect /login

Revocation:
- Logout: POST /api/v1/auth/logout blacklists jti in Redis
- Cross-tab: zustand/persist storage event → all tabs clear() → all tabs redirect
```

---

## 6. Authorization Flow

The gateway's `RoleAuthorizationFilter` is the **source of truth**. It compares the JWT `role` claim against the route's required role.

The frontend mirrors this **defense in depth**:
- `<RoleRouteGuard allow={['TEACHER']}>` wraps teacher routes.
- `<Sidebar>` filters by `WORKSPACE_NAV_LISTS[role]`.
- `<PermissionFilteredNav>` (in `core/navigation/utils/permissionHelpers.ts`) hides items per role.

A mismatch is a UX failure, not a security failure. The gateway is what rejects.

---

## 7. Error Propagation

| Backend | Frontend |
|---|---|
| 200 + body | typed DTO → component props |
| 400 | inline field error (validation) |
| 401 | interceptor → refresh → retry → on fail: clear + redirect |
| 403 | inline error banner ("You don't have access") |
| 404 | feature-specific empty state |
| 409 | inline conflict UI (e.g. "Quiz already published") |
| 423 | locked-account message (AuthService lockout) |
| 429 | retry-after backoff UI |
| 5xx | `<ErrorBanner variant="server" retry={…} />` |
| Network | `<ErrorBanner variant="network" />` |

Error shape: backend returns `{ code, message, retryAfterSeconds?, lockedUntil? }` (see Auth Service `ErrorResponse`). Frontend maps `code` to a user-friendly string.

---

## 8. Data Lifecycle

```
┌─────────────┐    ┌──────────────┐    ┌──────────────┐
│  Backend    │───▶│ TanStack Q   │───▶│  Component   │
│  (source)   │    │ (cache +     │    │  (render)    │
│             │    │  refetch +   │    │              │
│             │    │  staleTime)  │    │              │
└─────────────┘    └──────────────┘    └──────────────┘
       ▲                  │
       │                  ▼
       │           ┌──────────────┐
       │           │  WebSocket   │
       │           │  (live       │
       │           │  updates via │
       │           │  setQueryData)│
       │           └──────────────┘
       │
       └──── refetch on stale / window focus / manual
```

---

## 9. Caching Strategy

| Data | staleTime | gcTime | Refetch on focus | Notes |
|---|---|---|---|---|
| User profile | 5 min | 30 min | yes | Refreshed after login |
| Student metrics (dashboard) | 30 s | 5 min | yes | Updated by WS during live session |
| Leaderboard | 10 s | 5 min | no | Live updates via WS |
| Quiz state (live) | 0 | 30 min | no | Source of truth is WS |
| Notifications (history) | 60 s | 5 min | yes | New notifs arrive via WS |
| Reports | 5 min | 30 min | no | Generated server-side |

---

## 10. State Ownership

| Data | Owner | Reason |
|---|---|---|
| Auth tokens | `modules/authentication/store` | Cross-feature; cross-tab persistence |
| Current user | `modules/authentication/store` | Same |
| Theme | `core/design-system/foundation/ThemeProvider` | UI; no need for global store |
| Sidebar collapse / panel open | `core/layout/hooks/useLayoutStore` | UI chrome |
| Query cache | `core/state/queryClient` | All features share |
| WS connection state | `core/websocket/` (planned) | One client; one source of truth |
| Feature data (e.g. quiz list) | Feature `state/` (TanStack Query keys) | Colocated with the feature |

A component must **never** own business state. Local `useState` is for UI (hover, expanded).

---

## 11. Loading Strategy

| Phase | Treatment |
|---|---|
| First paint | Skeleton via `<Skeleton>` primitive; `aria-busy="true"` |
| Refresh | Same skeleton if data is missing; or a subtle top-of-page indicator if data is already there |
| Realtime | `aria-live="polite"` on the changing value; smooth interpolation via `useRealtimeNumber` (data-display) |
| Empty | `<EmptyState>` with an **invitation** (not "Nothing here yet") |
| Error | `<ErrorBanner>` with optional `retry` action |
| Success | `aria-live="polite"` toast (rare — only for cross-page events) |

---

## 12. Per-Service Implementation Sites

| Service | REST lives in | WS subscription lives in | Components consume via |
|---|---|---|---|
| Auth | `modules/authentication/api.ts` | (none) | hooks + `useAuthStore` |
| Polling | `modules/<role>/<feature>/api/` | `modules/<role>/<feature>/state/` | hook + typed props |
| Question Gen | `modules/teacher/question-generation/api/` | (none) | hook |
| Question Review | `modules/admin/review-queue/api/` | (none) | hook |
| Response | `modules/<role>/analytics/api/` | (none) | hook |
| Analytics | `modules/<role>/analytics/api/` | `modules/<role>/analytics/state/` | hook + `useRealtimeNumber` |
| Notification | `core/notifications/api/` (planned) | `core/notifications/` | store + bell |
| Reporting | `modules/teacher/<feature>/api/` | (none) | hook |
| Recording | `modules/teacher/transcript/api/` | `modules/teacher/transcript/state/` | hook + typed props |
| RTC | `core/websocket/` (planned) | (see individual features) | feature store |

---

## 13. The One Rule

**Components call hooks. Hooks call APIs. APIs call the gateway. The gateway routes to services.**

If a component ever imports `axios`, `useQuery`, or `WebSocket`, that's a code smell.
