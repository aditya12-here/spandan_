# Spandan Core Hooks Architecture — Context

> Phase 1 deliverable — Architecture analysis, engineering decisions, and implementation plan.
> Phase 2 will produce the production-ready code based on this document.

---

## 1. Overview

### Purpose
Produce the engineering implementation plan for the **Frontend Hooks Architecture** of the Spandan platform. Hooks are the **reusable-behavior layer** of the application — they wrap stores, query clients, navigation, and storage into clean React APIs so feature code never re-implements "load data on mount" or "scroll to top on route change" or "show toast on action".

This architecture must describe how the frontend:

- Organizes hooks by category (api, auth, navigation, ws, theme, responsive, notifications, storage, utility, performance).
- Establishes a single naming convention.
- Owns the rules for composition (a hook may consume another hook, but never a feature).
- Provides lifecycle discipline (cleanup, AbortController, memory).
- Surfaces stable references (no unnecessary re-renders).

### Objectives
1. **One canonical location** — `core/hooks/` for all platform-grade hooks.
2. **Predictable naming** — `use<Thing>Query`, `use<Thing>Mutation`, `use<Thing>Query` (per TanStack Query convention); no ad-hoc names.
3. **Reusable** — feature code composes hooks; hooks never compose features.
4. **Performant** — atomic selectors, stable references, cleanup-aware.
5. **Type-safe** — generics where possible; typed return shapes.
6. **A11y-aware** — focus, reduced-motion, keyboard utilities live in `core/hooks/`.

### Scope
- Reusable API hooks (queries, mutations, cache helpers)
- Auth hooks (`useCurrentUser`, `useCurrentRole`, `useIsAuthenticated`)
- Navigation hooks (`useDocumentRoute`, `useFocusRoute`, `useScrollRestoration`)
- WS hooks (`useStompTopic`, `useRealtimeEvent`, `useRealtimeConnection`)
- Theme hooks (`useTheme` — back-compat shim already exists)
- Responsive hooks (`useResponsive`, `useIsMobile`, `useIsTablet`, `useIsDesktop`, `useBreakpoint`)
- Notification hooks (`useUiStore` re-export + `usePushToast`)
- Storage hooks (`useLocalStorage`, `useSessionStorage`)
- Utility hooks (`useDebounce`, `useThrottle`, `usePrevious`, `useMounted`, `useClipboard`, `useVisibility`, `useFocusTrap`)
- Performance hooks (`useDebouncedValue`, `useStableCallback`)
- A small utility for hook composition (`composeHooks`)

**Out of scope (this prompt):**
- WebSocket transport (separate prompt)
- API client (separate prompt)
- Business feature hooks (modules own them; e.g. `useQuizDraft` lives in `modules/teacher/hooks/`)

---

## 2. Existing Architecture Analysis

### Current Hooks State

| Location | What's there | Notes |
|---|---|---|
| `src/core/design-system/data-display/hooks/useCountUp.ts` | `useCountUp` — RAF count-up | Lives in design-system (not core/hooks) |
| `src/core/design-system/data-display/hooks/useDelayedRender.ts` | `useDelayedRender` — render after delay | Same |
| `src/core/design-system/data-display/hooks/useRealtimeNumber.ts` | `useRealtimeNumber` — smooth number interpolation | Same |
| `src/core/layout/hooks/useLayoutState.ts` | Layout state hook (back-compat shim → `core/state/stores/layoutStore`) | Should migrate to `core/hooks/useLayoutState` |
| `src/core/layout/hooks/useResponsiveBreakpoint.ts` | `useResponsive`, `useIsMobile`, etc. | Should migrate to `core/hooks/useResponsive` |
| `src/core/navigation/hooks/useBreadcrumbLabels.ts` | `useBreadcrumbLabels` | Migrate to `core/hooks/useBreadcrumbLabels` |
| `src/core/navigation/hooks/useKeyboardShortcut.ts` | `useKeyboardShortcut` | Migrate to `core/hooks/useKeyboardShortcut` |
| `src/core/state/hooks/useAuth.ts` | `useCurrentUser`, `useCurrentRole`, `useIsAuthenticated` | Already in `core/state/hooks/` — promote to `core/hooks/` |
| `src/core/state/hooks/useFocusRoute.ts` | `useFocusRoute` | Migrate to `core/hooks/useFocusRoute` |
| `src/core/state/hooks/useOptimisticMutation.ts` | `useOptimisticMutation` | Already a hook; promote to `core/hooks/` |
| `src/core/state/hooks/useResetAllStores.ts` | `useResetAllStores` | Migrate to `core/hooks/useResetAllStores` |
| `src/core/websocket/hooks/useRealtimeConnection.ts` | `useRealtimeConnection` | Migrate to `core/hooks/useRealtimeConnection` |
| `src/core/websocket/hooks/useRealtimeEvent.ts` | `useRealtimeEvent` | Migrate to `core/hooks/useRealtimeEvent` |
| `src/core/websocket/hooks/useStompTopic.ts` | `useStompTopic` | Migrate to `core/hooks/useStompTopic` |
| `src/core/websocket/hooks/useWebSocket.ts` | `useWebSocket` (combined) | Migrate to `core/hooks/useWebSocket` |
| `src/modules/authentication/hooks/useLogin.ts` | `useLogin` | Module-owned; not a core hook |
| `src/modules/authentication/hooks/useLogout.ts` | `useLogout` | Module-owned |
| `src/modules/authentication/hooks/useOtp.ts` | `useOtp` | Module-owned |
| `src/modules/authentication/hooks/useProfile.ts` | `useProfile` (wraps `useQuery`) | Module-owned |
| `src/modules/authentication/hooks/useSessionExpiry.ts` | `useSessionExpiry` | Module-owned |
| `src/modules/authentication/hooks/useForgotPassword.ts` | `useForgotPassword` | Module-owned |

### Strengths
- Several hooks already exist and are correct (e.g. `useKeyboardShortcut`, `useResponsiveBreakpoint`, `useStompTopic`).
- Zustand-backed hooks (`useAuth`, `useLayoutState`) compose the store with a small selector.
- TanStack Query is in use (`useProfile`).

### Weaknesses
1. **No `core/hooks/` directory exists.** Hooks are scattered across `core/layout/hooks/`, `core/navigation/hooks/`, `core/state/hooks/`, `core/websocket/hooks/`, and `core/design-system/data-display/hooks/`. Consumers don't know where to look.
2. **No naming convention.** Some hooks end in `Query`/`Mutation` (TanStack convention) and others don't.
3. **No re-export of platform hooks.** `core/hooks/index.ts` is absent.
4. **No utility hooks** (`useDebounce`, `usePrevious`, `useClipboard`, etc.). Every feature reinvents them.
5. **No storage hook** (`useLocalStorage` / `useSessionStorage`). Persisted Zustand stores work, but ad-hoc code reaches for `localStorage` directly.
6. **No hook composition helper.** Test code writes a `composeTestProviders`; hooks could have a `composeHooks` analog.
7. **No documented ownership rules** — auth hooks live in `core/state/hooks/`, but `useProfile` lives in `modules/authentication/hooks/`. Which is right?

### Compatibility Analysis
| Concern | Status |
|---|---|
| React 18 hooks | ✅ All existing hooks use modern APIs |
| TanStack Query v5 | ✅ `useQuery` is in use |
| Zustand v4 | ✅ Selectors are atomic |
| Strict mode | ✅ All hooks survive double-render |

---

## 3. Relevant Backend Analysis

| Backend service | Frontend hook touchpoint | Concern |
|---|---|---|
| **Authentication Service** (8081) | `useProfile`, `useLogin`, `useLogout`, `useSessionExpiry` | Session is mirrored client-side; tokens never leak |
| **API Platform** (8080) | Every `use<Thing>Query` / `use<Thing>Mutation` | Hooks honor 401 → refresh → retry via `core/api/refreshScheduler` |
| **Realtime Communication Service** (8090) | `useStompTopic`, `useRealtimeEvent`, `useRealtimeConnection` | Connection lifecycle, ref-counted subscriptions |
| **Notification Service** (8087) | `useMarkReadMutation`, `useUnreadCount` (module) | Hooks in `core/hooks/` provide the API surface; module-level hooks wrap them |
| **Analytics Service** (8086) | `useStudentMetrics`, `useLeaderboard` (module) | Query-key factory ensures consistent cache |

---

## 4. Gap Analysis

### Current vs Required

| Dimension | Current | Required |
|---|---|---|
| `core/hooks/` directory | ❌ Doesn't exist | ✅ One canonical location |
| Index barrel | ❌ None | ✅ `core/hooks/index.ts` |
| Naming convention | ⚠️ Ad-hoc | ✅ `useXxxQuery` / `useXxxMutation` / `useXxx` |
| API hook helpers | ⚠️ `useProfile` only | ✅ `useQuery`, `useMutation`, `usePaginatedQuery` shared helpers |
| Auth hooks | ⚠️ Scattered (`useCurrentUser` in `core/state/hooks/`) | ✅ Migrate to `core/hooks/useAuth.ts` |
| Navigation hooks | ⚠️ `useFocusRoute` lives in `core/state/hooks/` | ✅ Migrate to `core/hooks/useFocusRoute.ts` |
| WS hooks | ⚠️ `core/websocket/hooks/` | ✅ Migrate to `core/hooks/useRealtime*.ts` |
| Responsive hooks | ⚠️ `core/layout/hooks/` | ✅ Migrate to `core/hooks/useResponsive*.ts` |
| Utility hooks | ❌ None | ✅ `useDebounce`, `useThrottle`, `usePrevious`, `useMounted`, `useClipboard`, `useVisibility`, `useFocusTrap`, `useDebouncedValue`, `useStableCallback` |
| Storage hooks | ❌ None | ✅ `useLocalStorage`, `useSessionStorage` |
| Notification hooks | ❌ None | ✅ `usePushToast`, `useUiStore` re-export |
| Hook composition | ❌ None | ✅ `composeHooks` helper (parallel to `composeTestProviders`) |
| Documentation | ❌ None | ✅ JSDoc on every exported hook |

### Architecture Gaps
- No `core/hooks/` directory — module hooks can't find platform hooks.
- No ownership rules — auth hooks are split between `core/state/hooks/` and `modules/authentication/hooks/`.

### Performance Gaps
- No shared `useDebounce` — every feature reinvents it.
- No `useStableCallback` — every `useEffect` callback recreates.

### Security Gaps
- No `useFocusTrap` for modal dialogs.
- No `useVisibility` to pause animation/effects when tab is hidden.

### Scalability Gaps
- No documentation of which hooks live where — every new feature reinvents.

---

## 5. Engineering Decisions

> 24 decisions. Each: Decision → Reason → Alternatives → Rejected → Impact.

### D-1 — `core/hooks/` is the canonical home
**Decision:** All platform-grade hooks live in `src/core/hooks/`. Modules compose; they don't define.
**Reason:** One location; one barrel.
**Rejected:** Hooks per feature (drift); hooks per layer (re-exports needed).
**Impact:** Discoverable.

### D-2 — Hooks are organized by category
**Decision:**
```
core/hooks/
├── api/                 useQuery helpers, useMutation helpers, usePaginatedQuery
├── auth/                useCurrentUser, useCurrentRole, useIsAuthenticated
├── navigation/          useDocumentRoute, useFocusRoute, useScrollRestoration
├── realtime/            useRealtimeConnection, useStompTopic, useRealtimeEvent
├── theme/                useTheme (back-compat shim → core/state/stores/themeStore)
├── responsive/          useResponsive, useIsMobile, useIsTablet, useIsDesktop
├── notifications/       usePushToast (re-export of useUiStore.pushToast)
├── storage/             useLocalStorage, useSessionStorage
├── utility/             useDebounce, useThrottle, usePrevious, useMounted,
│                         useClipboard, useVisibility, useFocusTrap
├── performance/         useDebouncedValue, useStableCallback
└── compose.ts           composeHooks(...), useComposed(...), hooksForTest()
```
**Reason:** Each category has a single owner; re-exports from `core/hooks/index.ts` give consumers one import.
**Rejected:** Flat file list; per-domain.
**Impact:** Predictable.

### D-3 — Naming convention
**Decision:**
- `use<Subject>Query(queryParams)` — TanStack Query wrapper
- `use<Subject>Mutation(mutationParams)` — TanStack Query wrapper
- `use<Subject>()` — pure read of a store or a piece of derived state
- `use<Subject>Action()` — callback for an imperative side-effect (login, logout, push)
**Reason:** Matches TanStack Query convention; consumers can guess.
**Rejected:** `useGetXxx`, `useDoXxx` (deviates from convention).
**Impact:** Predictable.

### D-4 — Hooks own no business workflows
**Decision:** A hook in `core/hooks/` may read stores, call query helpers, or call API services. It never encodes a workflow (e.g. `useStartQuiz` that validates inputs and submits).
**Reason:** Workflows live in modules; hooks stay generic.
**Rejected:** Hooks as workflow containers.
**Impact:** Reusable.

### D-5 — Hooks own no UI
**Decision:** Hooks return data, not JSX. UI is composed by the caller.
**Reason:** Hooks are testable without DOM.
**Rejected:** Hooks returning JSX.
**Impact:** Standard.

### D-6 — `useQuery` and `useMutation` helpers centralize the TanStack Query pattern
**Decision:** `useApiQuery<TData, TParams>({ queryKey, queryFn, options })` wraps `useQuery` with the project's `apiClient`. Same for `useApiMutation`. Hooks in modules call these helpers.
**Reason:** Single place for auth headers, error normalization, retry policy.
**Rejected:** Hand-written `useQuery` calls per feature (drift).
**Impact:** Consistent.

### D-7 — Query keys come from `core/state/queryKeys.ts`
**Decision:** Every `useApiQuery` accepts a `queryKey` from `queryKeys.<area>.<entity>(args)`. Invalidation uses the same.
**Reason:** One source of truth; refactor-safe.
**Rejected:** Ad-hoc string arrays in feature code.
**Impact:** Predictable.

### D-8 — `usePaginatedQuery` covers offset + cursor pagination
**Decision:** `usePaginatedQuery<T>({ queryKey, fetch, pageSize })` returns `{ data, hasMore, loadMore, isLoading, error }`. Works for both `OffsetPage<T>` and `CursorPage<T>`.
**Reason:** Common pattern across modules.
**Rejected:** Per-feature pagination logic.
**Impact:** Reusable.

### D-9 — `useDebounce` and `useThrottle` use the same engine
**Decision:** `useDebouncedValue<T>(value, ms)` returns the value after a quiet period. `useThrottledValue<T>(value, ms)` returns the value at most every `ms` ms. Both share an internal `useTimer` hook.
**Reason:** One timer primitive, two wrappers.
**Rejected:** Two independent impls.
**Impact:** Consistent.

### D-10 — `usePrevious` and `useStableCallback` are memory-friendly
**Decision:** `usePrevious(value)` uses `useRef` to hold the previous render's value; cleans up nothing. `useStableCallback(fn)` uses `useRef` so identity is stable across renders.
**Reason:** Avoid memory leaks; no `useEffect` for stable callback.
**Rejected:** `useMemo(() => fn, [])` (loses types / closure issues).
**Impact:** Predictable.

### D-11 — `useClipboard` wraps `navigator.clipboard`
**Decision:** Returns `{ copy, copied }`. Falls back to `document.execCommand('copy')` in older browsers. Async; no throw on permission denied.
**Reason:** One copy helper, all forms.
**Rejected:** Per-feature ad-hoc.
**Impact:** Predictable.

### D-12 — `useFocusTrap` returns a ref + activate/deactivate
**Decision:** `useFocusTrap({ active })` returns `{ containerRef, activate, deactivate }`. Caller attaches the ref to the modal and toggles `active`.
**Reason:** Decouples the hook from any specific modal.
**Rejected:** Single global "trap every dialog".
**Impact:** Predictable.

### D-13 — `useVisibility` listens to `document.visibilityState`
**Decision:** Returns `'visible' | 'hidden' | 'prerender'`. Stable reference; cleans up `visibilitychange` listener on unmount.
**Reason:** Pause expensive effects when tab is hidden.
**Rejected:** Per-feature ad-hoc.
**Impact:** Predictable.

### D-14 — `useLocalStorage` / `useSessionStorage` share the same primitive
**Decision:** `useStorage<T>(key, initial, kind: 'local' | 'session')` returns `[value, setValue, remove]`. `useLocalStorage` and `useSessionStorage` are thin wrappers.
**Reason:** One impl, two surfaces.
**Rejected:** Two independent impls.
**Impact:** Consistent.

### D-15 — `useStableCallback` returns a stable identity
**Decision:** `useStableCallback<T extends (...args: never[]) => unknown>(fn: T): T` — the returned function's identity never changes; the latest `fn` is invoked when called.
**Reason:** Effect dependencies stay stable; downstream memoization is unaffected by inline callbacks.
**Rejected:** `useMemo(() => fn, [fn])` (loses identity if `fn` changes per render).
**Impact:** Predictable.

### D-16 — Hooks in `core/hooks/` are stateless w.r.t. UI
**Decision:** No `useXxxModal()` that returns JSX. Hooks return data; consumers compose UI.
**Reason:** Hooks are testable in isolation; UI lives where the data is consumed.
**Rejected:** Hooks as JSX factories.
**Impact:** Predictable.

### D-17 — `composeHooks` is a development-only escape hatch
**Decision:** `composeHooks(hooks, props)` is a small helper that calls a list of hooks in order and returns their results. Useful for testing; not for production code.
**Reason:** Tests can exercise hook sequences without composing a full component.
**Rejected:** Hook composition in production (smell).
**Impact:** Test-friendly.

### D-18 — Hooks in `core/hooks/` are tree-shakable
**Decision:** Each hook is exported by name from its category file; consumers import only what they need.
**Reason:** Bundle size.
**Rejected:** One big `index.ts` re-exporting every hook.
**Impact:** Optimal.

### D-19 — `core/hooks/` has its own `__tests__/`
**Decision:** Unit tests for utility hooks (`useDebounce`, `useStableCallback`, etc.) live in `core/hooks/__tests__/`. Integration tests for API hooks live with the consuming module.
**Reason:** Locality of behaviour.
**Rejected:** All hook tests in a single `__tests__/` directory.
**Impact:** Predictable.

### D-20 — Hooks never call `useState` for transient UI state
**Decision:** Transient UI state (modal open, drawer visible) lives in component-level `useState`, not in a custom hook. Hooks are for cross-cutting behavior.
**Reason:** Reuse > premature abstraction.
**Rejected:** `useUiState` global Zustand for everything (drift).
**Impact:** Predictable.

### D-21 — `useFocusRoute` is owned by `core/hooks/navigation/`
**Decision:** Lives in `core/hooks/navigation/useFocusRoute.ts`. Re-exported by `core/hooks/index.ts`. The `core/routing/utils/useFocusRoute.ts` shim becomes a one-liner re-export.
**Reason:** Hooks are about cross-cutting behavior; navigation is cross-cutting.
**Rejected:** Hook stays in `core/state/hooks/` (wrong category).
**Impact:** Predictable.

### D-22 — `useStompTopic` and `useRealtimeEvent` are owned by `core/hooks/realtime/`
**Decision:** Re-exported by `core/hooks/index.ts`. The current `core/websocket/hooks/*` files become one-line shims.
**Reason:** Hooks are a transport concern's public surface; consumers shouldn't import from `core/websocket/hooks/`.
**Rejected:** Hooks live with the transport (current state).
**Impact:** Predictable.

### D-23 — `useRealtimeConnection` and `useWebSocket` are the same hook
**Decision:** `useWebSocket` is an alias for `useRealtimeConnection` — they expose the same store snapshot + reconnect action. Deprecate `useWebSocket`.
**Reason:** Two names for one thing is confusing.
**Rejected:** Keep both.
**Impact:** Cleaner.

### D-24 — Hooks document their abort and cleanup behavior
**Decision:** Every hook that creates a subscription, listener, or timer must document cleanup in its JSDoc. A standardized `useCleanup` helper exists for ad-hoc cases.
**Reason:** Memory leaks are easy.
**Rejected:** Per-hook ad-hoc.
**Impact:** Predictable.

---

## 6. Proposed Hooks Architecture

### 6.1 Folder Organization

```
src/core/hooks/
├── context.md                       this file
├── index.ts                         barrel
├── api/
│   ├── useApiQuery.ts               TanStack Query wrapper with apiClient
│   ├── useApiMutation.ts            TanStack Mutation wrapper with apiClient
│   ├── usePaginatedQuery.ts         offset + cursor pagination
│   ├── useInfiniteScroll.ts         infinite scroll helper
│   └── index.ts
├── auth/
│   ├── useCurrentUser.ts
│   ├── useCurrentRole.ts
│   ├── useIsAuthenticated.ts
│   ├── useLogin.ts                  (module-level: lives in modules/authentication)
│   └── index.ts
├── navigation/
│   ├── useDocumentRoute.ts
│   ├── useFocusRoute.ts
│   ├── useScrollRestoration.ts
│   ├── useBreadcrumbLabels.ts
│   └── index.ts
├── realtime/
│   ├── useRealtimeConnection.ts
│   ├── useStompTopic.ts
│   ├── useRealtimeEvent.ts
│   ├── useWebSocket.ts              (alias of useRealtimeConnection)
│   └── index.ts
├── theme/
│   ├── useTheme.ts                  (re-export of design-system shim)
│   └── index.ts
├── responsive/
│   ├── useResponsive.ts            (consolidates useIsMobile/useIsTablet/useIsDesktop)
│   ├── useBreakpoint.ts
│   ├── useMediaQuery.ts
│   └── index.ts
├── notifications/
│   ├── usePushToast.ts
│   ├── useDismissToast.ts
│   └── index.ts
├── storage/
│   ├── useLocalStorage.ts
│   ├── useSessionStorage.ts
│   ├── useStorage.ts                (shared primitive)
│   └── index.ts
├── utility/
│   ├── useDebounce.ts
│   ├── useDebouncedValue.ts
│   ├── useThrottle.ts
│   ├── useThrottledValue.ts
│   ├── usePrevious.ts
│   ├── useMounted.ts
│   ├── useClipboard.ts
│   ├── useVisibility.ts
│   ├── useFocusTrap.ts
│   └── index.ts
├── performance/
│   ├── useStableCallback.ts
│   └── index.ts
├── compose.ts                       composeHooks(), hooksForTest()
└── __tests__/                       unit tests
```

### 6.2 Dependency Rules

```
core/hooks/api          →  core/api, @tanstack/react-query, react
core/hooks/auth         →  core/state (auth store)
core/hooks/navigation   →  react-router-dom, core/state
core/hooks/realtime     →  core/websocket (transport), core/state
core/hooks/theme        →  core/state (theme store)
core/hooks/responsive   →  nothing (pure browser API)
core/hooks/notifications→  core/state (ui store)
core/hooks/storage      →  nothing (pure browser API)
core/hooks/utility      →  react only
core/hooks/performance  →  react only
core/hooks/compose     →  react only

modules/<m>/<f>         →  core/hooks
                        ✗  other modules' hooks
```

### 6.3 Ownership Rules

| Concern | Owner |
|---|---|
| Auth queries / role lookup | `core/hooks/auth/` |
| Auth forms / login mutation | `modules/authentication/hooks/` |
| Realtime subscription | `core/hooks/realtime/` |
| Realtime mutation (e.g. "send message") | module (calls the WS hook) |
| Toast push | `core/hooks/notifications/` |
| Toast UI rendering | `core/providers/notificationProvider.tsx` |
| Theme read | `core/hooks/theme/` (re-export) |
| Theme mutation | `core/state/stores/themeStore.ts` |
| Responsive detection | `core/hooks/responsive/` |
| Scroll restoration | `core/hooks/navigation/` |

### 6.4 Composition Pattern

```ts
// Modules compose hooks, not the other way around.
function StudentDashboard() {
  const studentId = useCurrentUser()?.userId;
  const metrics = useStudentMetrics(studentId!);
  const disconnect = useRealtimeConnection();
  useFocusRoute();
  useDebouncedValue(metrics?.search, 250);
  // ...
}
```

### 6.5 Cleanup Pattern

```ts
function useWebSocketSubscription(topic: string) {
  useEffect(() => {
    const ctrl = new AbortController();
    const sub = managerSubscribe(topic, { signal: ctrl.signal });
    return () => {
      ctrl.abort();       // cancels the WS subscribe call
      sub.unsubscribe();   // decrements the ref count
    };
  }, [topic]);
}
```

Every hook that owns a resource documents its cleanup contract.

---

## 7. Implementation Plan

### Order of implementation

1. **Phase 2.1 — `core/hooks/` directory + `index.ts` barrel + `compose.ts`**.
2. **Phase 2.2 — Utility hooks** (the building blocks every feature will use): `useDebounce`, `useThrottle`, `usePrevious`, `useMounted`, `useClipboard`, `useVisibility`, `useFocusTrap`, `useStableCallback`, `useDebouncedValue`, `useThrottledValue`.
3. **Phase 2.3 — Storage hooks**: `useStorage`, `useLocalStorage`, `useSessionStorage`.
4. **Phase 2.4 — Responsive hooks**: `useResponsive`, `useMediaQuery`, `useBreakpoint`, `useIsMobile`, `useIsTablet`, `useIsDesktop`.
5. **Phase 2.5 — Auth hooks** migrate from `core/state/hooks/useAuth.ts`: `useCurrentUser`, `useCurrentRole`, `useIsAuthenticated`.
6. **Phase 2.6 — Theme hook** at `core/hooks/theme/useTheme.ts` (re-export).
7. **Phase 2.7 — Notification hooks**: `usePushToast`, `useDismissToast`, `useUiStore` re-export.
8. **Phase 2.8 — Realtime hooks** migrate from `core/websocket/hooks/`: `useRealtimeConnection` (= `useWebSocket`), `useStompTopic`, `useRealtimeEvent`.
9. **Phase 2.9 — Navigation hooks** migrate: `useDocumentRoute`, `useFocusRoute`, `useScrollRestoration`, `useBreadcrumbLabels`, `useKeyboardShortcut`.
10. **Phase 2.10 — API hook helpers**: `useApiQuery`, `useApiMutation`, `usePaginatedQuery`, `useInfiniteScroll`.
11. **Phase 2.11 — Back-compat shims**: turn existing `core/<area>/hooks/useXxx.ts` into one-line re-exports.
12. **Phase 2.12 — Tests**: unit tests for utility hooks (`useDebounce`, `usePrevious`, `useStableCallback`).

### Files to create

```
src/core/hooks/context.md
src/core/hooks/index.ts
src/core/hooks/compose.ts

src/core/hooks/utility/index.ts
src/core/hooks/utility/useDebounce.ts
src/core/hooks/utility/useThrottle.ts
src/core/hooks/utility/usePrevious.ts
src/core/hooks/utility/useMounted.ts
src/core/hooks/utility/useClipboard.ts
src/core/hooks/utility/useVisibility.ts
src/core/hooks/utility/useFocusTrap.ts
src/core/hooks/utility/useDebouncedValue.ts
src/core/hooks/utility/useThrottledValue.ts

src/core/hooks/storage/index.ts
src/core/hooks/storage/useStorage.ts
src/core/hooks/storage/useLocalStorage.ts
src/core/hooks/storage/useSessionStorage.ts

src/core/hooks/responsive/index.ts
src/core/hooks/responsive/useResponsive.ts
src/core/hooks/responsive/useMediaQuery.ts
src/core/hooks/responsive/useBreakpoint.ts

src/core/hooks/auth/index.ts
src/core/hooks/auth/useCurrentUser.ts
src/core/hooks/auth/useCurrentRole.ts
src/core/hooks/auth/useIsAuthenticated.ts

src/core/hooks/theme/index.ts
src/core/hooks/theme/useTheme.ts

src/core/hooks/notifications/index.ts
src/core/hooks/notifications/usePushToast.ts
src/core/hooks/notifications/useDismissToast.ts

src/core/hooks/realtime/index.ts
src/core/hooks/realtime/useRealtimeConnection.ts
src/core/hooks/realtime/useStompTopic.ts
src/core/hooks/realtime/useRealtimeEvent.ts
src/core/hooks/realtime/useWebSocket.ts

src/core/hooks/navigation/index.ts
src/core/hooks/navigation/useDocumentRoute.ts
src/core/hooks/navigation/useFocusRoute.ts
src/core/hooks/navigation/useScrollRestoration.ts
src/core/hooks/navigation/useBreadcrumbLabels.ts
src/core/hooks/navigation/useKeyboardShortcut.ts

src/core/hooks/api/index.ts
src/core/hooks/api/useApiQuery.ts
src/core/hooks/api/useApiMutation.ts
src/core/hooks/api/usePaginatedQuery.ts
src/core/hooks/api/useInfiniteScroll.ts

src/core/hooks/performance/index.ts
src/core/hooks/performance/useStableCallback.ts

src/core/hooks/__tests__/useDebounce.test.ts
src/core/hooks/__tests__/usePrevious.test.ts
src/core/hooks/__tests__/useStableCallback.test.ts
```

### Files to modify

| File | Change |
|---|---|
| `src/core/state/hooks/useAuth.ts` | Move to `core/hooks/auth/`; old path becomes a shim |
| `src/core/state/hooks/useFocusRoute.ts` | Move to `core/hooks/navigation/`; old path becomes a shim |
| `src/core/state/hooks/useOptimisticMutation.ts` | Move to `core/hooks/api/`; old path becomes a shim |
| `src/core/state/hooks/useResetAllStores.ts` | Move to `core/hooks/api/`; old path becomes a shim |
| `src/core/websocket/hooks/useRealtimeConnection.ts` | Move to `core/hooks/realtime/`; old path becomes a shim |
| `src/core/websocket/hooks/useStompTopic.ts` | Move to `core/hooks/realtime/`; old path becomes a shim |
| `src/core/websocket/hooks/useRealtimeEvent.ts` | Move to `core/hooks/realtime/`; old path becomes a shim |
| `src/core/websocket/hooks/useWebSocket.ts` | Move to `core/hooks/realtime/`; old path becomes a shim |
| `src/core/layout/hooks/useLayoutState.ts` | Move to `core/hooks/`; old path becomes a shim |
| `src/core/layout/hooks/useResponsiveBreakpoint.ts` | Move to `core/hooks/responsive/`; old path becomes a shim |
| `src/core/navigation/hooks/useBreadcrumbLabels.ts` | Move to `core/hooks/navigation/`; old path becomes a shim |
| `src/core/navigation/hooks/useKeyboardShortcut.ts` | Move to `core/hooks/navigation/`; old path becomes a shim |
| `src/core/design-system/data-display/hooks/useCountUp.ts` | Out of scope (data-display hooks) — leave where it is |
| `src/core/design-system/data-display/hooks/useDelayedRender.ts` | Out of scope (data-display hooks) — leave where it is |
| `src/core/design-system/data-display/hooks/useRealtimeNumber.ts` | Out of scope (data-display hooks) — leave where it is |

### Files to remove

None. The old hook files become one-line re-exports for back-compat.

### Dependencies (no new third-party packages)
- `react@18.3.1` — already installed
- `@tanstack/react-query@5.59.0` — already installed
- `zustand@4.5.5` — already installed
- No new deps required

### Integration Points

1. **`src/core/api/`** — `useApiQuery` and `useApiMutation` consume `apiClient` and `normalizeApiError`.
2. **`src/core/state/`** — `useAuth`, `useTheme`, `useUiStore`, `useRealtimeConnection`, `useResetAllStores` re-exports from their store hooks.
3. **`src/core/websocket/`** — `useStompTopic` and `useRealtimeEvent` re-export from `core/hooks/realtime/`.
4. **`src/core/routing/`** — `useFocusRoute`, `useScrollRestoration` re-export from `core/hooks/navigation/`.
5. **`src/modules/`** — feature hooks (`useLogin`, `useProfile`, etc.) compose `core/hooks/`. They never re-implement the same logic.

---

## 8. Backend Compatibility Strategy

| Backend service | Compatibility preserved | Action |
|---|---|---|
| **Authentication Service** | JWT shape, role claim | `useCurrentUser` reads from `useAuthStore` |
| **API Platform** | All REST endpoints | `useApiQuery` uses `apiClient` which honors 401 → refresh |
| **Realtime Communication Service** | STOMP topics | `useStompTopic` and `useRealtimeEvent` use the same `Client` instance |
| **Notification Service** | `/user/{id}/queue/notifications` | `usePushToast` queues toasts; module-level hooks subscribe to WS |
| **Analytics Service** | GET endpoints | `useStudentMetrics` / `useLeaderboard` (module hooks) use `queryKeys` from `core/state` |

**No backend contract is modified.** All hooks consume existing APIs and stores.

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| Hook sprawl | Categorized under `core/hooks/<category>/`; one barrel |
| Cleanup leak | Standardized `useEffect` cleanup pattern; documented in every hook |
| Selector storm | `useStore((s) => s.x)` not `useStore((s) => s)`; documented in JSDoc |
| Type drift | Generic hooks constrained to typed return shapes; tested in isolation |
| Re-render thrash | `useStableCallback` and `useShallow` patterns promoted |
| Bundle bloat | Tree-shakable per-hook exports |

---

## 10. Future Improvements

- `useFeatureFlag(name)` — read feature flags from `useAppConfig()`.
- `useTelemetry()` — log analytics events.
- `useEventSource()` — wrap `EventSource` (Server-Sent Events).
- `useTaskQueue()` — concurrent async tasks with cancellation.

---

## 11. Recommended Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

| ID | Title | Problem | Recommendation | Benefits | Trade-offs | Impact |
|---|---|---|---|---|---|---|
| **RE-HK-1** | Hook generators | Repetitive `useQuery` boilerplate | `defineQuery({ queryFn, key })` → `useXxxQuery()` | DRY | Build complexity | Low |
| **RE-HK-2** | DevTools integration | Hard to debug store subscriptions | `useStoreLogger()` proxies selectors to console | DX | Bundle size (dev) | Low |
| **RE-HK-3** | Performance profiling hooks | No render-counts in dev | `useProfiler()` gated by `import.meta.env.DEV` | DevX | Bundle size (dev) | Low |
| **RE-HK-4** | Telemetry hooks | No analytics events | `useTelemetry()` with feature-flag-gated sample rate | Funnel data | Privacy | Medium |
| **RE-HK-5** | Offline hooks | No offline mutation queue | `useOfflineMutation()` with IndexedDB-backed queue | Resilient | Complexity | Medium |
| **RE-HK-6** | SSE hooks | No Server-Sent Events integration | `useEventSource()` wraps the native `EventSource` | Real-time | Browser support | Medium |

---

## 12. Validation Checklist (criteria for Phase 3)

- ✓ Frontend architecture respected (`core/hooks/` lives under `src/core/`)
- ✓ Folder structure respected
- ✓ Hooks remain platform infrastructure
- ✓ No business logic introduced (correct streak, quiz logic, etc. are not in this layer)
- ✓ Backend compatibility preserved (no contracts changed)
- ✓ Hook responsibilities clearly defined (one concern per hook)
- ✓ Security considered (cleanup, no token leaks, focus trap, visibility)
- ✓ Performance considered (`useStableCallback`, atomic selectors, cleanup)
- ✓ Accessibility considered (`useFocusRoute`, `useFocusTrap`, `useVisibility`, `useClipboard`)
- ✓ No duplicate hooks (auth, theme, etc. each live in one canonical place)
- ✓ No architectural violations (no module imports from another module; hooks never contain business logic)

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.