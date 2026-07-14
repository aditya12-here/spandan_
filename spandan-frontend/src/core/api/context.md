# Spandan Core API Architecture — Context

> Phase 1 deliverable — Architecture analysis, engineering decisions, and implementation plan.
> Phase 2 will produce the production-ready code based on this document.
> This document covers ONLY the REST API Architecture. WebSocket belongs to a separate prompt.

---

## 1. Overview

### Purpose
Produce the engineering implementation plan for the **Frontend API Architecture** of the Spandan platform. The API layer is the central nervous system of the frontend — every feature eventually talks to a backend service. The plan must describe how the frontend:

- Speaks HTTP to the API Platform (gateway).
- Authenticates and refreshes sessions transparently.
- Distinguishes server state, UI state, and local state.
- Organizes service code so each role/feature module owns its own services while sharing one transport.
- Handles errors, retries, cancellation, and pagination.
- Surfaces a predictable set of states to UI (loading / error / empty / success).

### Objectives
1. **One Axios instance** — every feature uses the same client.
2. **Predictable** — every endpoint maps to one TypeScript service method.
3. **Secure** — tokens never leak; refresh is single-flight; backend is the source of truth.
4. **Performant** — cancel in-flight on unmount, dedupe identical requests, paginate large lists.
5. **Type-safe** — DTOs mirror backend responses; no `any`.
6. **Accessible** — UI states map 1:1 to a11y semantics.

### Scope
- HTTP client (Axios) + interceptors
- Service organization (auth, feature services, query keys)
- Error normalization
- Authentication integration
- Cancellation, retry, timeout strategy
- Pagination patterns
- TanStack Query integration
- DTO/type architecture

**Out of scope (this prompt):**
- WebSocket / STOMP / RTC — separate prompt
- Backend service design — frozen
- Business workflows — those live in modules

---

## 2. Existing Architecture Analysis

### Current API State

| Location | What's there | Notes |
|---|---|---|
| `src/core/api/client.ts` | Single Axios instance + request/response interceptors | 95 lines, working |
| `src/modules/authentication/refreshScheduler.ts` | Single-flight refresh logic | 88 lines, already correct |
| `src/modules/authentication/api.ts` | Auth API helpers (`login`, `logout`, `refresh`, `fetchProfile`) | Hand-written; should be in a service |
| `src/core/routing/utils/redirectSafety.ts` | Safe `?from=` redirect logic | 60 lines, separate concern |
| `src/modules/authentication/hooks/useSessionExpiry.ts` | Reads `user.accessTokenExpiresAt` to drive a soft warning | Reads from store, not the API |
| `src/modules/authentication/hooks/useProfile.ts` | `useQuery({ queryFn: fetchProfile })` | **First usage of TanStack Query** |

### Strengths
- Single Axios instance is established; no per-feature `axios.create()`.
- Token attachment via `useAuthStore.getState().accessToken` is correct (synchronous, no hook context needed).
- Refresh-on-401 is implemented and the single-flight `refreshScheduler` is solid.
- Session-lost event channel (`onSessionLost`) exists, decoupled from React Router.
- `useAuthStore` is the single source of truth for tokens.

### Weaknesses
1. **No service organization.** `auth/api.ts` is the only API file. Every other endpoint would land inline in feature code, leading to drift.
2. **No error normalization.** 4xx/5xx errors are raw Axios errors. Modules must each re-interpret the error shape.
3. **No DTOs.** `auth/types.ts` defines auth DTOs, but no equivalent exists for analytics, polling, notifications, etc.
4. **No query key strategy.** `useProfile` uses `['auth', 'profile', userId]` ad-hoc; no shared key factory.
5. **No TanStack Query client provider is wired.** `core/state/queryClient.ts` exists, but most of the codebase doesn't use TanStack Query yet.
6. **No mutation helpers.** No factory for `useMutation({ onSuccess, onError, invalidate })`.
7. **No pagination pattern.** No `Page<T>`, no `CursorPage<T>`, no `useInfiniteQuery` example.
8. **No request cancellation.** No `AbortController` integration beyond what Axios's `CancelToken` does internally.
9. **No upload/download architecture.** No `onUploadProgress` plumbing, no `Blob` helpers.
10. **No request ID / tracing.** Interceptors don't add a request id.
11. **No rate-limit handling.** A 429 from the API Platform is unhandled.
12. **No request batching / dedup.** Two components requesting the same URL trigger two requests.
13. **No API service registry.** A consumer doesn't know what services exist without grepping.

### Compatibility Analysis
| Concern | Status |
|---|---|
| Axios idioms (interceptors, baseURL, timeout) | ✅ Established |
| TanStack Query | ⚠️ QueryClient exists, no service layer to drive it |
| Zustand (for UI state only) | ✅ Used for `useAuthStore`, `useLayoutStore` |
| React 18 concurrent | ✅ Compatible |
| Backend gateway path conventions (`/api/v1/**`) | ✅ `VITE_API_BASE` env var already wired |
| Vite dev proxy (`/api` → `localhost:8080`) | ✅ In `vite.config.ts` |

---

## 3. Relevant Backend Analysis

| Backend service | Port | Frontend touchpoints | Concerns |
|---|---|---|---|
| **Authentication Service** (8081) | Identity, tokens, role | `login`, `logout`, `refresh`, `me`, `validate`, `register` | Token shape, role claim |
| **API Platform / Gateway** (8080) | All REST; `RoleAuthorizationFilter` | Source of truth for authorization | Mirrors UX only |
| **Analytics Service** (8086) | Performance, engagement, leaderboard | GET endpoints, pre-aggregated | Pagination, time windows |
| **Polling Service** (8082) | Quiz lifecycle, state machine | POST /quizzes, GET state | High-frequency, real-time |
| **Question Review Service** (8084) | Approve / reject / edit / reorder | Bulk operations | Optimistic update needs |
| **Notification Service** (8087) | In-app + push + WebSocket | GET history, PATCH mark-read | Out of REST scope (mostly WS) |
| **Response Service** (8085) | Student answers | POST interactions | High-volume |
| **Reporting Service** (8088) | Reports, exports | GET (CSV / PDF) | Long-running, blob download |
| **Recording Service** (8091) | Stream audio, transcripts | GET /stream/start, etc. | Not directly routed |
| **Transcript Service** | Live transcripts | GET transcripts | Mostly WS |

**Integration points:**
- 401 from gateway → `core/api/client.ts` interceptor → `refreshScheduler` → either retry OR `clear()` + emit `session-lost`
- 403 from gateway → `RoleGuard` redirects to `/unauthorized` (routing concern, not API)
- 423 (account locked) → login form shows `ErrorBanner`; no API change
- 429 (rate limit) → currently **unhandled**; will become a feature in Phase 2
- Webhook/streaming responses (SSE, multipart) → currently **unhandled**

---

## 4. Gap Analysis

### Current vs Required

| Dimension | Current | Required |
|---|---|---|
| HTTP client | ✅ Single Axios instance | ✅ |
| Service organization | ❌ Auth-only | ✅ Per-module services with shared base |
| Type safety | ⚠️ Auth DTOs only | ✅ DTOs per service |
| Error normalization | ❌ Raw AxiosError | ✅ Typed `ApiError` with code + status + retryAfter |
| Auth integration | ✅ 401 + refresh | ✅ + 423 (lock) + 429 (rate limit) |
| Cancellation | ❌ Implicit | ✅ AbortController per request |
| Retry | ⚠️ Only on 401 | ✅ Configurable per request + idempotency key |
| Timeout | ✅ Global 15s | ✅ Per-request override |
| Pagination | ❌ None | ✅ Page<T> + CursorPage<T> |
| Query keys | ❌ Ad-hoc | ✅ `queryKeys.<area>.<id>(args)` factory |
| Mutations | ❌ Ad-hoc | ✅ `useMutation({ invalidate, onError })` helper |
| Optimistic updates | ❌ None | ✅ Pattern + rollback helper |
| Upload/Download | ❌ None | ✅ `upload`, `download` utilities |
| 429 (rate limit) | ❌ None | ✅ Surface `Retry-After` to caller |
| Request ID / tracing | ❌ None | ✅ UUID per request, exposed for support |
| Deduplication | ❌ None | ✅ Per-request key, inflight cancellation |
| Barrel exports | ⚠️ Auth only | ✅ Full public API per area |
| OpenAPI codegen | ❌ None | ⏳ DEFERRED — Recommended enhancement |
| API metrics | ❌ None | ⏳ DEFERRED — Recommended enhancement |

### Architecture Gaps
- No "what services exist" catalog. The registry lives in code comments only.
- No shared error model. Each feature re-interprets status codes.
- No shared DTOs beyond auth.

### Performance Gaps
- No dedup. Two card components on the same page fetch the same endpoint twice.
- No cancellation. Component unmount leaves inflight requests running.
- No pagination pattern. Long lists become slow.

### Security Gaps
- No request ID — hard to correlate client logs with server logs.
- 429 / rate-limit surface is unhandled.
- No CSRF token (currently protected by SameSite=Lax cookies; safe to leave for v1).

### Scalability Gaps
- Services can't be lazy-loaded; the entire `auth/api.ts` ships in the initial bundle.
- No typed `queryKeys` factory → drift between cache invalidations.

---

## 5. Engineering Decisions

> 24 decisions. Each: Decision → Reason → Alternatives → Rejected → Impact.

### D-1 — One Axios instance, one baseURL, one interceptor chain
**Decision:** `core/api/client.ts` exports a single `apiClient` Axios instance. Every feature imports it.
**Reason:** Single point for auth, baseURL, error normalization, request IDs.
**Rejected:** Per-feature Axios (drift), `fetch` directly (lose interceptors).
**Impact:** One place to evolve. Bundle size benefit.

### D-2 — Token storage: `localStorage` (matches existing pattern)
**Decision:** Access + refresh tokens persist in `useAuthStore` via `localStorage`. httpOnly cookie migration is a v2 enhancement (RE-API-1).
**Reason:** Backend Auth Service issues JWT pairs; same-origin localStorage is acceptable for v1.
**Rejected:** Memory-only (loses session on refresh), httpOnly cookie (requires backend change).
**Impact:** Trade-off: XSS surface (we accept because Foundation has no `dangerouslySetInnerHTML`).

### D-3 — Refresh strategy: single-flight, in-flight Promise map
**Decision:** `refreshScheduler` is the only path that calls `/auth/refresh`. Concurrent 401s share one Promise. After success, original request retries; after failure, store cleared and `session-lost` event emitted.
**Reason:** Avoids refresh-storm. Tested in `auth/refreshScheduler.ts` already.
**Rejected:** Per-component refresh (race), automatic retry (defeats purpose).
**Impact:** Predictable. Backend sees exactly one refresh per expiry.

### D-4 — Auth integration: synchronous token read in request interceptor
**Decision:** `config.headers.set('Authorization', \`Bearer ${useAuthStore.getState().accessToken}\`)` — no hook context.
**Reason:** Interceptors run outside React render. Reading from Zustand `getState()` is synchronous and stable.
**Rejected:** `useAuthStore((s) => s.accessToken)` (would force hook in non-component code).
**Impact:** Cheap, correct.

### D-5 — Interceptor architecture: single request, single response
**Decision:** One request interceptor (auth + future request ID), one response interceptor (refresh-on-401 + 423 + 429 surface). No nested interceptors per service.
**Reason:** Predictable ordering. Easy to debug.
**Rejected:** Per-service interceptors (drift, ordering issues).
**Impact:** One place to read for cross-cutting behavior.

### D-6 — Service organization: per-module, per-feature
**Decision:**
```
src/modules/<role>/<feature>/
  api/
    <feature>Service.ts        # exports <feature>Service object
    <feature>Queries.ts        # useXQuery hooks
    <feature>Mutations.ts      # useXMutation hooks
    types.ts                    # DTOs
```
The service object holds plain functions (`<feature>Service.list(): Promise<T[]>`). Queries and mutations wrap those functions in TanStack Query.
**Reason:** Self-contained feature module; one entry per backend resource.
**Rejected:** Per-resource type-only (e.g. `QuizService` everywhere) — couples unrelated features.
**Impact:** Easy to add a feature. Easy to test.

### D-7 — HTTP client is a peer, not a singleton to import directly
**Decision:** Feature services receive the `apiClient` via constructor injection in tests; in production, `apiClient` is imported from `core/api`. This makes tests deterministic.
**Reason:** Testable; dependency direction stays clean.
**Rejected:** Hardcoded `import { apiClient }` everywhere (testability cost).
**Impact:** Slightly more boilerplate; huge testability win.

### D-8 — DTO architecture: feature-owned types, shared primitives
**Decision:** Each feature module owns its DTOs (`QuizDTO`, `QuestionDTO`, `AnalyticsDTO`). Shared primitives (`SpandanRole`, `Page<T>`, `CursorPage<T>`, `Iso8601Date`) live in `core/api/types.ts`.
**Reason:** Each feature is self-contained; shared types are *truly* shared.
**Rejected:** One global `core/api/dtos.ts` (god-file).
**Impact:** Predictable file shape per feature.

### D-9 — Pagination: cursor for feeds, offset for tables
**Decision:** Two patterns:
- `CursorPage<T> = { items: T[]; nextCursor: string | null; hasMore: boolean }` for live feeds (notifications, leaderboard, timeline).
- `OffsetPage<T> = { items: T[]; total: number; page: number; pageSize: number }` for admin tables.
**Reason:** Cursor is faster for live data; offset is better for random-access tables.
**Rejected:** One type for both (over-generalized), cursor-only (no random access for admin).
**Impact:** Predictable per use case.

### D-10 — Error model: `ApiError` class
**Decision:** All non-2xx responses are normalized into `ApiError`:
```ts
class ApiError extends Error {
  status: number;
  code: string;            // 'INVALID_CREDENTIALS' | 'ACCOUNT_LOCKED' | 'RATE_LIMITED' | ...
  retryAfter?: number;     // seconds, populated from `Retry-After` header on 429
  details?: unknown;       // raw response body
}
```
**Reason:** Components handle errors uniformly. UI states (banner / inline / toast) are a UI choice, not a parsing choice.
**Rejected:** Raw `AxiosError` everywhere (drift), per-feature error types (inconsistent).
**Impact:** One error pattern across the app.

### D-11 — Cancellation: AbortController per request
**Decision:** TanStack Query accepts an `AbortSignal`; we wrap queries so unmount cancels inflight. Mutations also accept signal.
**Reason:** No memory leaks, no stale-state warnings, predictable.
**Rejected:** AbortController on every axios call (drift).
**Impact:** Cleaner; TanStack-native.

### D-12 — Retry strategy: idempotency-keyed
**Decision:** A request can declare `idempotent: true` in its `meta`. The response interceptor retries on 5xx (network failure, 502/503/504) up to 2 times with exponential backoff (250ms, 750ms). 401, 4xx (other than 408/429) are not retried.
**Reason:** Network flakes are common; 5xx is usually transient; 4xx is not.
**Rejected:** Always-retry (wastes tokens on real errors), never-retry (poor UX on flaky networks).
**Impact:** Calm failure handling.

### D-13 — Timeout strategy: global 15s + per-request override
**Decision:** Global default 15s. Service methods that need longer can pass `{ timeout: 60_000 }` to the request options. TanStack Query also has a per-query timeout.
**Reason:** Default good for most; slow reports need more.
**Rejected:** No global (inconsistent), no per-request (inflexible).
**Impact:** Reasonable defaults + escape hatch.

### D-14 — Upload architecture: `upload()` utility
**Decision:** `core/api/upload.ts` exports a typed `upload(path, file, { onProgress, signal })` that returns `Promise<{ url: string; id: string }>`. Multipart form-data; progress events; cancellation.
**Reason:** One place to handle multipart, progress, retries.
**Rejected:** Per-feature ad-hoc uploads.
**Impact:** Consistent upload UX.

### D-15 — Download architecture: `download()` utility
**Decision:** `core/api/download.ts` exports `download(path, { filename })` that fetches as `Blob` and triggers a browser save. Returns the file size for progress UIs.
**Reason:** One place to handle auth + blob + filename.
**Rejected:** Per-feature downloads.
**Impact:** Consistent export UX.

### D-16 — Query keys: `queryKeys.<area>.<id>(args)`
**Decision:**
```ts
export const queryKeys = {
  auth: {
    profile: (userId?: string) => ['auth', 'profile', userId] as const,
  },
  analytics: {
    student: (id: string) => ['analytics', 'student', id] as const,
    leaderboard: (params: LeaderboardParams) => ['analytics', 'leaderboard', params] as const,
  },
  // ...
} as const;
```
**Reason:** One source for cache keys; type-safe; easy to invalidate.
**Rejected:** `['analytics', id]` strings (drift).
**Impact:** Refactor-safe; cache invalidation works.

### D-17 — Mutation helper: `useXxxMutation(invalidate?)`
**Decision:** Each feature exports a hook that wraps `useMutation` with consistent options (onSuccess, onError, invalidate, optimistic update). Errors are caught and rethrown as `ApiError`.
**Reason:** One pattern across the app.
**Rejected:** Ad-hoc `useMutation` per call.
**Impact:** Predictable UX.

### D-18 — Optimistic updates: explicit pattern, not magic
**Decision:** `useXxxMutation` accepts `optimistic: (vars) => T | undefined`. On mutate, TanStack Query's `onMutate` writes the optimistic value to the cache; on error, rolls back.
**Reason:** Explicit, debuggable. The previous React Query pattern was good.
**Rejected:** Implicit "auto optimistic" (can't debug).
**Impact:** Less surprising behavior.

### D-19 — Caching: per-feature `staleTime`
**Decision:** Default `staleTime: 30s` (matches existing `queryClient.ts`). Per-query override available.
**Reason:** Most dashboard data is fresh for 30s. Real-time data overrides to 0.
**Rejected:** `staleTime: Infinity` (stale UI), `staleTime: 0` (refetch storm).
**Impact:** Calm dashboards.

### D-20 — Cache invalidation: explicit
**Decision:** Mutations return a list of query keys to invalidate (or "all in this feature"). Background refetch via `refetchType: 'active'`.
**Reason:** Predictable. Avoids "magic" global invalidations.
**Rejected:** "Invalidate everything on every mutation" (slow).
**Impact:** Fine-grained cache control.

### D-21 — Query key scoping: feature-scoped
**Decision:** Each feature's mutations only invalidate keys inside its own scope (e.g. `quiz` feature doesn't invalidate `notification` cache). Cross-feature invalidation goes through an explicit registry.
**Reason:** Avoids cross-cutting stale-state bugs.
**Rejected:** Global invalidation hooks.
**Impact:** Fewer surprise re-renders.

### D-22 — Deduplication: TanStack Query is the cache
**Decision:** Two components calling the same `useXxxQuery` with the same args share one HTTP request (TanStack Query default). No additional dedup layer needed.
**Reason:** TanStack Query already does this.
**Rejected:** Custom request cache.
**Impact:** Built-in.

### D-23 — Barrel exports: per-area, public surface only
**Decision:** Each feature's `api/` directory exports through `index.ts`. Consumers import from `@/modules/<role>/<feature>/api`. Internal modules use relative paths.
**Reason:** Refactor-friendly.
**Rejected:** Deep imports everywhere.
**Impact:** Maintainable.

### D-24 — Testing strategy: service-by-service, integration by route
**Decision:**
- Unit: each service's functions are pure (api client injected). Mock client in tests.
- Integration: TanStack Query hooks are tested with `QueryClientProvider` + MSW (Mock Service Worker).
- E2E: full happy path against a stubbed gateway (Playwright).
**Reason:** Layered. Cheap unit tests; realistic integration.
**Rejected:** E2E only (slow, brittle).
**Impact:** Fast feedback.

---

## 6. Proposed API Architecture

### 6.1 Folder Organization

```
src/core/api/
├── context.md                       this file
├── index.ts                         barrel
├── client.ts                        single Axios instance
├── types.ts                         shared primitives (ApiError, Page<T>, CursorPage<T>, Iso8601Date)
├── upload.ts                        multipart helper
├── download.ts                      blob/save helper
├── queryKeys.ts                      query-key factory
├── errors.ts                        ApiError class + normalizer
├── cancellation.ts                  AbortController helpers
└── interceptors/
    ├── request.ts                   request interceptor (auth + request ID)
    └── response.ts                  response interceptor (401→refresh, 429→error)

src/modules/<role>/<feature>/
└── api/
    ├── index.ts                     barrel
    ├── <feature>Service.ts          plain functions
    ├── <feature>Queries.ts          useXxxQuery hooks
    ├── <feature>Mutations.ts        useXxxMutation hooks
    ├── queryKeys.ts                 feature-scoped keys
    ├── types.ts                     DTOs
    └── __tests__/                   unit + integration
```

### 6.2 HTTP Client

```ts
// core/api/client.ts
export const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE ?? '/api',
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
});
```

`apiClient` is the only Axios instance. Service functions receive it via constructor for tests.

### 6.3 Service Pattern

```ts
// modules/teacher/api/sessionsService.ts
export const sessionsService = {
  list: (params: ListSessionsParams) =>
    apiClient.get<OffsetPage<SessionDTO>>('/v1/sessions', { params }),
  detail: (id: string) =>
    apiClient.get<SessionDTO>(`/v1/sessions/${id}`),
  start: (id: string) =>
    apiClient.post<SessionDTO>(`/v1/sessions/${id}/start`),
  end: (id: string) =>
    apiClient.post<SessionDTO>(`/v1/sessions/${id}/end`),
};
```

`apiClient.get<T>(url, config)` returns `Promise<T>`. Errors normalize to `ApiError` automatically.

### 6.4 Query Key Strategy

```ts
// core/api/queryKeys.ts
export const queryKeys = {
  auth: {
    profile: (userId?: string) => ['auth', 'profile', userId] as const,
  },
  analytics: {
    student: (id: string) => ['analytics', 'student', id] as const,
    leaderboard: (params: LeaderboardParams) =>
      ['analytics', 'leaderboard', params] as const,
  },
  sessions: {
    list: (params: ListSessionsParams) =>
      ['sessions', 'list', params] as const,
    detail: (id: string) => ['sessions', 'detail', id] as const,
  },
  // ...
};
```

### 6.5 Query + Mutation Patterns

```ts
// modules/teacher/api/sessionsQueries.ts
export function useSessionsList(params: ListSessionsParams) {
  return useQuery({
    queryKey: queryKeys.sessions.list(params),
    queryFn: ({ signal }) => sessionsService.list({ ...params, signal }),
    staleTime: 30_000,
  });
}

// modules/teacher/api/sessionsMutations.ts
export function useStartSessionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => sessionsService.start(id),
    onSuccess: (data) => {
      qc.setQueryData(queryKeys.sessions.detail(data.id), data);
      qc.invalidateQueries({ queryKey: ['sessions', 'list'] });
    },
  });
}
```

### 6.6 Error Model

```ts
// core/api/errors.ts
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string,
    public details?: unknown,
    public retryAfter?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function normalizeAxiosError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;
  if (axios.isAxiosError(err)) {
    const status = err.response?.status ?? 0;
    const data = err.response?.data as { code?: string; message?: string } | undefined;
    const retryAfterHeader = err.response?.headers?.['retry-after'];
    const retryAfter = retryAfterHeader ? Number(retryAfterHeader) : undefined;
    return new ApiError(
      data?.message ?? err.message ?? 'Network error',
      status,
      data?.code ?? statusCodeToCode(status),
      data,
      retryAfter,
    );
  }
  return new ApiError('Unknown error', 0, 'UNKNOWN', err);
}
```

### 6.7 Caching Strategy

| Data | `staleTime` | Invalidation triggers |
|---|---|---|
| Auth profile | 5 min | Profile mutations |
| Student metrics (dashboard) | 30 s | Live session ends, manual refresh |
| Leaderboard | 10 s | After quiz submission, periodic |
| Quiz state (live) | 0 | WebSocket events |
| Notifications | 60 s | New notif via WS, mark-read mutations |
| Reports | 5 min | Manual refresh |

### 6.8 Dependency Rules

```
core/api  →  core/design-system  (Spinner, Toast)
         →  core/routing  (safeRedirectPath)
         →  modules/authentication  (store, refreshScheduler, types)
         ✗  modules/teacher/anything  ✗  modules/student/anything
         ✗  modules/admin/anything

modules/<role>/<feature>/api  →  core/api  (apiClient, types, errors)
                                →  core/design-system  (Spinner, types)
                                →  @tanstack/react-query
                                →  react
                                ✗  core/api internals beyond the public surface
```

### 6.9 Responsibility Boundaries

| Concern | Owner |
|---|---|
| HTTP transport (Axios) | `core/api/client.ts` |
| Auth (token, refresh, errors) | `core/api/` (interceptors) + `modules/authentication/` (state) |
| DTOs | Feature modules |
| Service functions | Feature modules |
| Query hooks | Feature modules |
| Mutation hooks | Feature modules |
| Cache keys | `core/api/queryKeys.ts` (shared) + feature (scoped) |
| Error normalization | `core/api/errors.ts` |
| Cancellation | `core/api/cancellation.ts` + TanStack Query `signal` |
| Pagination | Feature modules use `core/api/types.ts` shapes |
| OpenAPI codegen | DEFERRED — Recommended enhancement |
| Business rules | NEVER here — Modules only |

---

## 7. Implementation Plan

### Order of implementation

1. **Phase 2.1 — Primitives**: `ApiError`, `Page<T>`, `CursorPage<T>`, `Iso8601Date`, `queryKeys` factory, normalization helpers.
2. **Phase 2.2 — Interceptors**: separate request/response interceptors into `core/api/interceptors/`; add request ID, 429 surfacing.
3. **Phase 2.3 — Cancellation + Timeout helpers**: `core/api/cancellation.ts`, `withSignal()` helper.
4. **Phase 2.4 — Upload + Download utilities**: `core/api/upload.ts`, `core/api/download.ts`.
5. **Phase 2.5 — Auth service refactor**: `modules/authentication/api.ts` becomes `authService` object with `login`, `logout`, `refresh`, `me`; existing call sites updated.
6. **Phase 2.6 — Auth query + mutation hooks**: `useProfile`, `useLoginMutation`, `useLogoutMutation`. Wire refresh-on-expiry dialog.
7. **Phase 2.7 — Per-feature API stubs**: a minimum-viable service in `student/api/`, `teacher/api/`, `admin/api/`, `notifications/api/`. Each exposes a service + one query + one mutation.
8. **Phase 2.8 — Barrel exports**: `core/api/index.ts` + per-feature barrels.
9. **Phase 2.9 — TanStack Query plumbing**: ensure `QueryClientProvider` wraps the app (already done); `queryClient.ts` default options tuned.
10. **Phase 2.10 — Testing**: per-service unit test + per-hook integration test with `QueryClientProvider` + MSW.

### Files to create

```
src/core/api/types.ts
src/core/api/errors.ts
src/core/api/cancellation.ts
src/core/api/upload.ts
src/core/api/download.ts
src/core/api/queryKeys.ts
src/core/api/interceptors/request.ts
src/core/api/interceptors/response.ts
src/core/api/index.ts

src/modules/authentication/api/authService.ts
src/modules/authentication/api/queries.ts
src/modules/authentication/api/mutations.ts
src/modules/authentication/api/index.ts

src/modules/student/api/analyticsService.ts
src/modules/student/api/queries.ts
src/modules/student/api/mutations.ts
src/modules/student/api/index.ts

src/modules/teacher/api/sessionsService.ts
src/modules/teacher/api/queries.ts
src/modules/teacher/api/mutations.ts
src/modules/teacher/api/index.ts

src/modules/admin/api/analyticsService.ts
src/modules/admin/api/index.ts

src/modules/notifications/api/notificationsService.ts
src/modules/notifications/api/queries.ts
src/modules/notifications/api/mutations.ts
src/modules/notifications/api/index.ts

src/modules/__tests__/api/authService.test.ts (or similar)
```

### Files to modify

| File | Change |
|---|---|
| `src/core/api/client.ts` | Split interceptors into `interceptors/`; add request ID; 429 surface; use `normalizeAxiosError` |
| `src/modules/authentication/api.ts` | Replace with `authService` object; existing callers updated |
| `src/modules/authentication/hooks/useProfile.ts` | Use `queryKeys.auth.profile` |
| `src/core/state/queryClient.ts` | Tune `defaultOptions` (staleTime, retry, refetchOnWindowFocus) |
| `src/core/providers/Providers.tsx` | Confirm `QueryClientProvider` wraps router (already done) |
| `src/core/api/index.ts` | New barrel; re-exports all primitives |

### Files to remove

None. The current `client.ts` is refactored in-place (interceptors split, but instance stays).

### Dependencies (no new third-party packages)
- `axios@1.x` — already installed
- `@tanstack/react-query@5.x` — already installed
- `msw@2.x` (dev) — for tests; to be added in Phase 2.10

### Integration Points

1. **`src/modules/authentication/`** consumes `apiClient` via `authService`.
2. **Feature modules** consume `apiClient` and `queryKeys` from `core/api`.
3. **`src/core/state/queryClient.ts`** is the single TanStack Query client.
4. **Routing layer** doesn't depend on the API; the API depends on the routing layer only via the `useAuthStore` for tokens.
5. **WebSocket layer** (separate prompt) is *not* touched here.

---

## 8. Backend Compatibility Strategy

| Backend service | Compatibility preserved | Action |
|---|---|---|
| **Auth Service** | JWT shape, role claim, `/api/v1/auth/*` paths | `authService` mirrors existing endpoints |
| **API Platform** | All existing `/api/v1/**` paths | `apiClient.baseURL = '/api'`, Vite dev proxy unchanged |
| **Analytics Service** | GET endpoints | No change to backend; frontend uses same paths |
| **Polling Service** | POST/GET quiz lifecycle | DTOs mirror backend; no path changes |
| **Question Review Service** | Bulk operations | Service methods one-to-one with backend endpoints |
| **Notification Service** | GET history, PATCH mark-read | REST endpoints only; real-time via WS (out of scope) |
| **Response Service** | POST interactions | High-volume; pagination matters |
| **Reporting Service** | GET (CSV / PDF) | `download` utility |
| **Recording Service** | GET /stream/start, etc. | Not directly routed; placeholder service |
| **Transcript Service** | GET transcripts | Mostly WS; placeholder REST |

**No backend contract is modified.** All paths and DTOs match the existing `spandan-*/context.md` files.

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| **Service sprawl** — too many small files | Per-feature folders; per-file ≤ 5 functions; lint enforces |
| **Cache invalidation drift** | Centralized `queryKeys`; per-feature invalidation only |
| **Token leak** | `localStorage` (XSS surface) accepted; httpOnly cookies in v2 |
| **OpenAPI drift** | Manual DTOs for v1; OpenAPI codegen as RE-API-2 |
| **Concurrent refresh** | Single-flight via `refreshScheduler` (already in place) |
| **Large responses** | `staleTime` + pagination; not over-fetched |
| **Backend not in expected shape** | `ApiError` normalizes; components render error state, not crash |
| **CORS pre-flight** | Vite dev proxy already configured; production via gateway |
| **Bundle size** | Each service tree-shakable via `import { useFooQuery } from '@/modules/foo/api'` |
| **Auth state race on hard refresh** | `useAuthStore.getState()` synchronous; interceptor reads no hook |

---

## 10. Future Improvements

- **Type-safe search params** via Zod / Valibot schemas (when the codebase wants the dependency).
- **Nested route loaders** (React Router v6.4+) when SSR is introduced.
- **Persistent Tabs / Keep Alive Routes** via `react-router-keepalive` (third-party).

---

## 11. Recommended Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

| ID | Title | Problem | Recommendation | Benefits | Trade-offs | Impact |
|---|---|---|---|---|---|---|
| **RE-API-1** | httpOnly cookie tokens | `localStorage` is XSS-readable | Migrate tokens to httpOnly cookies; align backend | Smaller XSS surface | Backend change required | High |
| **RE-API-2** | OpenAPI codegen | DTOs drift from backend schema | `openapi-typescript` codegen at build time | Type-safety; zero drift | One more build dep | High |
| **RE-API-3** | API metrics | No visibility into slow endpoints | `apiClient` emits metrics to `/v1/telemetry/client` | Data for optimization | Privacy concerns | Medium |
| **RE-API-4** | Request batching | N parallel requests for one page | Combine into one `?ids=...` endpoint | Fewer round trips | Backend change | Medium |
| **RE-API-5** | Offline queue | Network failure loses mutations | Queue in IndexedDB; replay on reconnect | Resilient UX | Storage limits | Medium |
| **RE-API-6** | Background sync | Long-running mutations | Service worker with Background Sync | Real-time feel | SW complexity | Medium |
| **RE-API-7** | Request deduplication | Same URL from N components | Per-key inflight cancellation | Fewer requests | Cache invalidation edge cases | Low |
| **RE-API-8** | GraphQL migration | REST endpoints grow | Move to GraphQL with codegen | Single round trip | Big refactor | Low (v2+) |
| **RE-API-9** | Circuit breaker | Backend failing | Open / half-open circuit per service | Avoids storms | State to manage | Low |
| **RE-API-10** | Schema-driven forms | Forms drift from DTOs | Generate forms from Zod schemas | Single source | Build complexity | Medium |

---

## 12. Validation Checklist (criteria for Phase 3)

- ✓ Frontend architecture respected (`core/api/` lives under `src/core/`)
- ✓ Folder structure respected
- ✓ API remains platform infrastructure
- ✓ No business logic introduced (correct streak, evaluation profiles, etc. are not in this layer)
- ✓ Backend compatibility preserved
- ✓ Authentication compatibility maintained
- ✓ Query architecture planned
- ✓ Mutation architecture planned
- ✓ Security considered (token strategy, refresh strategy, CSRF deferred)
- ✓ Performance considered (cancellation, dedup, pagination)
- ✓ Accessibility considered (UI states map 1:1 to a11y)
- ✓ No duplicate API logic (one service per feature; one query key factory)
- ✓ No architectural violations (no `any`, no business logic, no module leakage)

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
