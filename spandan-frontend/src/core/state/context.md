# Spandan Core State Management Architecture — Context

> Phase 1 deliverable — Architecture analysis, engineering decisions, and implementation plan.
> Phase 2 will produce the production-ready code based on this document.

---

## 1. Overview

### Purpose
Produce the engineering implementation plan for the **Frontend State Management Architecture** of the Spandan platform. State management is the second of the two foundational platform layers (alongside the API layer): it decides **where every piece of data lives**, **how it flows**, **how it is shared**, and **how it is recovered on reload**.

This architecture must describe how the frontend:

- Allocates data to one of three buckets — server, global UI, or local component.
- Owns a single `QueryClient` for server state across the app.
- Owns a small, named set of Zustand stores for global UI state (auth, layout, websocket, theme).
- Establishes state-ownership rules so modules don't duplicate state.
- Provides a uniform persistence and hydration story.
- Surfaces a predictable, testable pattern for loading/error/empty.

### Objectives
1. **One owner per fact** — every piece of data has exactly one canonical location.
2. **Predictable** — three named buckets (server / global UI / local), each with a clear tool.
3. **Reusable** — every store/hook lives in `core/state/` and is consumed by feature modules.
4. **Performant** — selectors are atomic, components re-render only on subscribed-slice changes.
5. **Type-safe** — typed stores, typed query keys, typed actions.
6. **Backend-honoring** — server state is owned by the API; client state mirrors or derives from it.

### Scope
- Zustand stores (auth, layout, websocket, theme, ui shell)
- TanStack Query `QueryClient` configuration
- Query key factory and invalidation rules
- Persistence (Zustand `persist` middleware; QueryClient persistence)
- Hydration patterns
- A unified set of hooks: `useStore`, `useQuery`, `useMutation`, `useAuth`, etc.
- A11y-state integration (focus restoration, screen-reader announcements on state change)

**Out of scope (this prompt):**
- Business feature state (modules own it)
- Server-side state (backend owns it)
- WebSocket transport (separate prompt)
- API client (separate prompt)

---

## 2. Existing Architecture Analysis

### Current State State

| Location | What's there | Notes |
|---|---|---|
| `src/core/state/queryClient.ts` | Single `QueryClient` for the app | 26 lines, sane defaults |
| `src/core/design-system/foundation/ThemeProvider.tsx` | Theme state in React Context, persisted to `localStorage` | Uses Context, not Zustand |
| `src/modules/authentication/store.ts` | `useAuthStore` (Zustand) — token + user + role | Module-owned, not in `core/state/` |
| `src/core/layout/hooks/useLayoutState.ts` | `useLayoutStore` (Zustand) — sidebar collapse etc. | Module-owned, lives in layout |
| `src/core/websocket/store.ts` | `useWebSocketStore` (Zustand) — connection state | Module-owned, lives in websocket |
| `src/modules/authentication/validation.ts` | Pure form-validation functions | Stateless, no store |

### Strengths
- Three buckets are *practically* observed (server, global UI, local) — just not formalized.
- The `QueryClient` is already a singleton; no second instance.
- `useAuthStore` is a well-shaped Zustand store with `persist` middleware.
- `useLayoutStore` and `useWebSocketStore` are well-typed.
- Theme persistence works via React Context + `localStorage`.

### Weaknesses
1. **No `core/state/` index.** Stores are scattered across `core/design-system/`, `core/layout/`, `core/websocket/`, `modules/authentication/`. Consumers don't know where to look.
2. **No store lifecycle conventions.** Each store invents its own hydration story.
3. **Theme uses React Context.** Mixing Context and Zustand for global UI is inconsistent. Context also re-renders all subscribers on any value change (without selectors) — worse than Zustand.
4. **No query key factory in `core/state/`.** Each module that uses TanStack Query invents its own keys.
5. **No mutation policy.** Optimistic update, rollback, invalidation patterns are ad-hoc.
6. **No `useLoading` / `useError` hook.** Loading/error state is rendered via per-component conditions.
7. **No persistence story.** `useAuthStore` persists; `useLayoutStore` does not; `useWebSocketStore` does not; the theme uses its own. No single answer to "should this survive a reload?".
8. **No SSR hydration discipline.** No "skeleton first, then live" pattern is documented.
9. **No focus / a11y state on transition.** A route change doesn't programmatically focus `<main>`.
10. **No type-safety for store composition.** Each store is built with its own `create<>()` call, no shared base.
11. **No test helpers.** A `useResetAllStores()` for tests / logout is missing.

### Compatibility Analysis
| Concern | Status |
|---|---|
| Three-bucket philosophy (server / global UI / local) | ⚠️ Practiced, not formalized |
| TanStack Query v5 idioms | ✅ Already used |
| Zustand v4 idioms | ✅ Already used |
| React 18 concurrent | ✅ Compatible |
| React 18 strict mode | ✅ Compatible (Zustand v4 is strict-mode safe) |
| Browser `localStorage` available | ✅ For persistence |

---

## 3. Relevant Backend Analysis

| Backend service | Frontend touchpoint | State concern |
|---|---|---|
| **Authentication Service** (8081) | Issues JWT pair; refreshes via `/auth/refresh` | **Client mirror of session** — never source of truth |
| **API Platform** (8080) | All REST traffic; 401/403/429 surface | **Server state** — TanStack Query caches |
| **Realtime Communication Service** (8090) | STOMP push events | **Server state for invalidation** + WS-state in `useWebSocketStore` |
| **Notification Service** (8087) | Publishes to `/user/{id}/queue/notifications` | Unread-count cache + TanStack invalidation |
| **Question Review Service** (8084) | Bulk operations; AI-suggested questions | Optimistic-update on local rows; reconcile on response |
| **Analytics Service** (8086) | Performance / engagement / leaderboard | Paginated `OffsetPage` / cursor `CursorPage` server state |
| **Polling Service** (8082) | Quiz lifecycle, state machine | Live data via WS + refetch on event |

**Integration points:**
- 401 from any backend service → `core/api/refreshScheduler` → `useAuthStore.clear()` + redirect
- Realtime events from RTC service → `qc.invalidateQueries({ queryKey: [...] })` for affected domains
- 423 (account locked) → login form `ErrorBanner`; client state should not retain prior state

---

## 4. Gap Analysis

### Current vs Required

| Dimension | Current | Required |
|---|---|---|
| Three-bucket formalization | ⚠️ Implicit | ✅ `core/state/` index with one-paragraph per bucket |
| Query client | ✅ Singleton | ✅ |
| Query key factory | ❌ None | ✅ `queryKeys.<area>.<id>(args)` central |
| Zustand stores (auth, layout, ws, theme) | ⚠️ Scattered | ✅ Move to `core/state/`, one file per store |
| Theme via React Context | ❌ Inconsistent | ✅ Migrate to Zustand; same persist pattern as auth |
| Persistence policy | ⚠️ Ad-hoc per store | ✅ Documented table per store |
| Optimistic update pattern | ❌ None | ✅ `setQueryData` + `onError` rollback helper |
| `useLoading` / `useError` hooks | ❌ None | ✅ Standardized loading/error UI states |
| `useResetAllStores` (logout) | ❌ None | ✅ Test helper, also called by logout |
| A11y focus on route change | ❌ None | ✅ `useFocusRoute` already exists; document it under state |
| Type-safe store composition | ⚠️ Per-store `create<T>()` | ✅ Shared `defineStore<T>()` helper |
| Test strategy | ❌ None | ✅ Per-store unit + per-hook integration |

### Architecture Gaps
- No "where do I put this state?" decision tree.
- No shared query-key pattern.
- No shared "loading / error / empty" UI semantics.

### Performance Gaps
- No "selector atomic" rule. A `useStore((s) => s)` without selector will re-render on any change.
- No `useShallow` for object/array selectors.

### Security Gaps
- `useAuthStore` persists tokens in `localStorage` — accepted (Foundation has no `dangerouslySetInnerHTML`).
- Other stores that don't include sensitive data can safely persist (layout collapsed state, theme).
- A global `clearAll()` on logout should be defined.

### Scalability Gaps
- Each module invents its own state lifecycle.
- No "state directory" — consumers don't know what stores exist.

---

## 5. Engineering Decisions

> 24 decisions. Each: Decision → Reason → Alternatives → Rejected → Impact.

### D-1 — Three-bucket state model
**Decision:** Strict three-bucket model: server state → TanStack Query, global UI state → Zustand, local → React. Module state that does not fit these categories is not allowed.
**Reason:** Single mental model; avoids drift.
**Rejected:** Free-for-all, Redux (extra cost for our scale), Recoil (experimental).
**Impact:** Predictable.

### D-2 — One `QueryClient` per app
**Decision:** A single `QueryClient` instantiated at the app shell. No per-feature instances.
**Reason:** One cache, one config, one devtools.
**Rejected:** Per-feature client (cache fragmentation).
**Impact:** Predictable.

### D-3 — Central `queryKeys` factory
**Decision:** `core/state/queryKeys.ts` exports a `queryKeys.<area>.<entity>(args)` factory. Consumers import only what they need; invalidations address semantic names.
**Reason:** One source for cache keys; type-safe; refactor-safe.
**Rejected:** Ad-hoc string arrays in feature files.
**Impact:** Refactor-safe.

### D-4 — Per-store Zustand pattern with `create` + `persist` selectively
**Decision:** Each store is a `create<T>()(set, get) => T` invocation. Persistence via `persist` middleware is opt-in per store.
**Reason:** Standard Zustand idiom; no extra abstraction cost.
**Rejected:** Custom `defineStore<T>()` wrapper (premature).
**Impact:** Idiomatic.

### D-5 — `core/state/` index — single source of "what stores exist"
**Decision:** A single `src/core/state/index.ts` barrel re-exports the four stores and a `useResetAllStores()` hook.
**Reason:** One file to grep; consumers don't need to know internals.
**Rejected:** Per-store imports (drift).
**Impact:** Discoverable.

### D-6 — Theme migrates from Context to Zustand
**Decision:** Replace the React Context `ThemeProvider` with `useThemeStore` (Zustand + `persist`). Same `useTheme()` API, same persistence key.
**Reason:** Consistency with other global UI stores. Eliminates a parallel pattern.
**Rejected:** Keep Context (inconsistency).
**Impact:** Cleaner.

### D-7 — Auth, layout, websocket, theme all live in `core/state/`
**Decision:** The four current global stores move from their feature folders to `core/state/`. Each keeps its current owner-of-state role; only the location changes.
**Reason:** Centralize the state directory; consumers import from one place.
**Rejected:** Keep scattered (current).
**Impact:** Discoverable.

### D-8 — Module state is allowed but local
**Decision:** Modules may own their own state (e.g. quiz draft, editor unsaved changes). Such state lives in `modules/<role>/<feature>/state/` and is *not* shared with other modules.
**Reason:** Each module has a unique surface area; centralization would couple unrelated features.
**Rejected:** Force all module state into `core/state/`.
**Impact:** Module autonomy.

### D-9 — Cross-module shared state goes through a registry
**Decision:** If two modules need to share state, they import from a `common/state/` (future) or a dedicated `core/state/` slice. Modules do not import each other's local state.
**Reason:** Predictable dependency direction.
**Rejected:** Module-to-module imports.
**Impact:** Maintainable.

### D-10 — QueryClient default options tuned
**Decision:** `staleTime: 30_000`, `gcTime: 5 * 60_000`, `retry: 2` with exponential backoff (250ms, 750ms), `refetchOnWindowFocus: true`, `refetchOnReconnect: true`, mutations `retry: 0`.
**Reason:** Matches dashboards; mutations are not retried to avoid duplicate side-effects.
**Rejected:** `staleTime: 0` (refetch storm), `staleTime: Infinity` (stale UI).
**Impact:** Calm, predictable.

### D-11 — Optimistic update pattern: explicit + rollback
**Decision:** A `useOptimisticMutation` helper (or in-place `useMutation` pattern) writes the optimistic value via `qc.setQueryData(key, optimistic)`, then `onError` rolls back by setting the previous cached value.
**Reason:** Predictable; debuggable; rolls back on failure.
**Rejected:** Implicit auto-optimistic (opaque).
**Impact:** Less surprising.

### D-12 — Query invalidation rules
**Decision:** Mutations invalidate query keys by **semantic name** (`qc.invalidateQueries({ queryKey: queryKeys.sessions.list() })`), not by raw tuple. Cross-feature invalidation goes through a documented key helper.
**Reason:** Refactor-safe; traceable.
**Rejected:** Wildcard invalidations (`{ queryKey: [...] }`).
**Impact:** Fine-grained cache control.

### D-13 — Persistence policy
**Decision:**
- `useAuthStore` persists (tokens) — *do not change*
- `useLayoutStore` persists (sidebar collapsed)
- `useThemeStore` persists (light/dark/system)
- `useWebSocketStore` does **not** persist
- `useToastQueue` (new) does **not** persist
**Reason:** Sensitive data and UX prefs persist; transient UI does not.
**Rejected:** Persist all (bloats `localStorage`, leaks data).
**Impact:** Predictable.

### D-14 — Persistence key namespacing
**Decision:** All `persist` keys prefixed `spandan:` (e.g. `spandan:auth`, `spandan:layout`, `spandan:theme`). Versioned via `version: 1`.
**Reason:** Collision-avoidance; future migration support.
**Rejected:** Free-form keys.
**Impact:** Migration-friendly.

### D-15 — Migration policy on persisted state
**Decision:** Each persisted store declares a `migrate(persistedState, version)` function. On version mismatch, the migrate function is invoked; if absent, the store falls back to defaults.
**Reason:** Forward compatibility.
**Rejected:** Silent reset on mismatch.
**Impact:** Predictable.

### D-16 — Optimistic UI helper
**Decision:** `useOptimisticMutation<T, V>({ mutationFn, optimistic, invalidate, onError })` — convenience wrapper that wires `onMutate` + `onError` rollback. Optional.
**Reason:** One place for the pattern; not mandatory.
**Rejected:** Force every mutation through it.
**Impact:** Convenience.

### D-17 — Loading state: derive from query status
**Decision:** Components use `query.isLoading` (first load) and `query.isFetching` (any fetch) to render skeletons vs. inline spinners. No global "is anything loading" state.
**Reason:** Component-local; TanStack Query already tracks it.
**Rejected:** Global "any loading" store.
**Impact:** Cheap.

### D-18 — Error state: normalize via `ApiError` from `core/api/`
**Decision:** Every store that holds an error uses `ApiError`. Components check `err.isNetwork` / `err.isRateLimited` / `err.code` for branching.
**Reason:** One error shape; UI maps the same.
**Rejected:** Free-form `Error` everywhere.
**Impact:** Consistent.

### D-19 — `useResetAllStores` for logout + tests
**Decision:** A single function that calls `useAuthStore.getState().clear()` + `useLayoutStore.getState().reset()` + `useWebSocketStore.getState().reset()` + `useThemeStore.getState().reset()`. Used by `useLogoutMutation` and by tests.
**Reason:** One source of "what does logout clear".
**Rejected:** Each logout path reinvents.
**Impact:** Predictable.

### D-20 — Selector discipline: atomic, with `useShallow` for objects
**Decision:** `useStore(selector, equalityFn?)`. For object/array selectors, prefer `useShallow` (Zustand built-in) or split selectors. Never `useStore((s) => s)`.
**Reason:** Prevents re-render storms.
**Rejected:** Per-component memo (drift).
**Impact:** Fast.

### D-21 — Derived state lives in selectors, not stores
**Decision:** No `derived` field in any store. Components compute derived values inline or via small custom hooks.
**Reason:** Avoids the "store has many fields you didn't know about" smell.
**Rejected:** `useStore((s) => ({ ...computed, ...s }))` (anti-pattern).
**Impact:** Clean.

### D-22 — Store hydration: defer dependent UI
**Decision:** Components that depend on `useAuthStore.user` render a Skeleton until `useAuthStore.persist.hasHydrated()` is true. Same pattern for `useLayoutStore` and `useThemeStore`.
**Reason:** Avoids flicker on reload (`localStorage` is async-read).
**Rejected:** Render with default state then re-render on hydration.
**Impact:** No flicker.

### D-23 — Module state lifecycle
**Decision:** Module state follows the same `useResetAll`-style pattern at the module level (e.g. `useQuizStore.reset()` for "end session"). State is *scoped* to the feature; no cross-module coupling.
**Reason:** Predictable reset; clean test setup.
**Rejected:** Persisted global state for transient features.
**Impact:** Predictable.

### D-24 — Testing strategy
**Decision:**
- Unit: each store's reducer is a pure function (Zustand `set, get`).
- Integration: a `useResetAllStores` test helper resets the world.
- E2E: Playwright (out of scope for v1).
**Reason:** Layered; cheap unit; realistic integration.
**Rejected:** E2E-only.
**Impact:** Fast feedback.

---

## 6. Proposed State Architecture

### 6.1 Folder Organization

```
src/core/state/
├── context.md                       this file
├── index.ts                         barrel — public surface
├── queryClient.ts                   singleton QueryClient (existing)
├── queryKeys.ts                      central query-key factory (NEW)
├── stores/
│   ├── authStore.ts                 useAuthStore (Zustand + persist) [moved from modules/authentication]
│   ├── layoutStore.ts               useLayoutStore [moved from core/layout]
│   ├── websocketStore.ts            useWebSocketStore [moved from core/websocket]
│   ├── themeStore.ts                useThemeStore (NEW — replaces ThemeProvider Context)
│   └── uiStore.ts                   useToastQueue, useModalStack (NEW — transient UI)
├── hooks/
│   ├── useAuth.ts                   thin re-export for ergonomic auth access
│   ├── useOptimisticMutation.ts     optional convenience wrapper
│   ├── useResetAllStores.ts         test + logout helper
│   └── useFocusRoute.ts             focus restoration on route change (moved from core/routing/utils)
├── persistence/
│   ├── namespace.ts                 "spandan:" prefix + version constant
│   ├── migration.ts                 generic `migrate(persisted, version, fn)` helper
│   └── partialize.ts                shared `partialize` per store
├── hydration/
│   └── useHasHydrated.ts            `useStorePersistApi.hasHydrated()` hook
├── errors/
│   └── storeError.ts                shared store-level error type
└── __tests__/                       unit + integration
```

### 6.2 Store Organization

```
core/state/
├── stores/
│   ├── authStore.ts        useAuthStore: tokens, user, role, login/logout actions
│   ├── layoutStore.ts      useLayoutStore: sidebar, context panel, drawer
│   ├── websocketStore.ts   useWebSocketStore: connection, retry, lastFrame
│   ├── themeStore.ts       useThemeStore: mode, resolved, toggle, persist
│   └── uiStore.ts          useToastQueue, useModalStack
├── index.ts                barrel
```

### 6.3 Query Organization

```
core/state/
├── queryClient.ts          singleton QueryClient with default options
├── queryKeys.ts             queryKeys: { auth, analytics, sessions, ... } factory
└── hooks/
    └── useOptimisticMutation.ts
```

### 6.4 State Ownership

| Data | Owner | Type |
|---|---|---|
| Auth tokens, user, role | `useAuthStore` | Global UI (Zustand + persist) |
| Sidebar collapsed, context panel open | `useLayoutStore` | Global UI (Zustand + persist) |
| Theme mode (light/dark/system) | `useThemeStore` | Global UI (Zustand + persist) |
| WebSocket connection | `useWebSocketStore` | Global UI (Zustand, no persist) |
| Toast queue | `useUiStore` | Global UI (Zustand, no persist) |
| Server data (users, sessions, analytics, …) | TanStack Query cache | Server state |
| Form fields, hover, focus, accordion | `useState` / `useReducer` | Local |
| Quiz draft (admin authoring) | `useQuizEditorStore` (module) | Module UI (Zustand) |
| Live session state (per-tab) | `useLiveSessionStore` (module) | Module UI (Zustand) |

### 6.5 Dependency Rules

```
core/state        →  react, zustand, @tanstack/react-query
                 →  core/api  (for ApiError + apiClient)
                 →  modules/authentication  (for auth types)
                 ✗  modules/teacher/anything
                 ✗  modules/student/anything
                 ✗  modules/admin/anything

modules/<m>/<f>  →  core/state  (useAuthStore, useQuery, queryKeys, etc.)
                 →  core/api    (services + queries)
                 ✗  other modules' state
```

### 6.6 Responsibility Boundaries

| Concern | Owner |
|---|---|
| Singleton `QueryClient` | `core/state/queryClient.ts` |
| `queryKeys` factory | `core/state/queryKeys.ts` |
| Auth tokens + refresh | `core/state/stores/authStore.ts` (moved from module) |
| Sidebar / layout chrome | `core/state/stores/layoutStore.ts` (moved) |
| Theme + dark mode | `core/state/stores/themeStore.ts` (NEW; replaces Context) |
| WS connection state | `core/state/stores/websocketStore.ts` (moved) |
| Toast queue | `core/state/stores/uiStore.ts` (NEW) |
| Persistence policy + migration | `core/state/persistence/` |
| Hydration helpers | `core/state/hydration/` |
| Reset-all on logout | `core/state/hooks/useResetAllStores.ts` |
| Server data + cache + invalidation | TanStack Query (per feature) |
| Per-feature ephemeral state | Module's own store in `modules/<m>/<f>/state/` |
| Form fields, hover, accordion | Local `useState` |

---

## 7. Implementation Plan

### Order of implementation

1. **Phase 2.1 — Primitives**: `core/state/persistence/namespace.ts`, `migration.ts`.
2. **Phase 2.2 — Query keys**: `core/state/queryKeys.ts` (extract from per-feature API).
3. **Phase 2.3 — Store moves**: re-home `authStore`, `layoutStore`, `websocketStore` from their current locations into `core/state/stores/`. Re-export from old paths for back-compat.
4. **Phase 2.4 — Theme store**: `core/state/stores/themeStore.ts` (migrate from `ThemeProvider`).
5. **Phase 2.5 — UI store**: `core/state/stores/uiStore.ts` (toasts, modal stack).
6. **Phase 2.6 — Hooks**: `useAuth`, `useOptimisticMutation`, `useResetAllStores`, `useFocusRoute`, `useHasHydrated`.
7. **Phase 2.7 — Barrel**: `core/state/index.ts`.
8. **Phase 2.8 — Wire logout**: `useLogoutMutation` calls `useResetAllStores`.
9. **Phase 2.9 — A11y**: focus restoration on route change documented; `aria-busy` on data loaders.
10. **Phase 2.10 — Testing**: per-store unit + `useResetAllStores` integration test.

### Files to create

```
src/core/state/context.md                          this file
src/core/state/index.ts
src/core/state/queryClient.ts                      updated (move from current location; preserved)
src/core/state/queryKeys.ts                        NEW
src/core/state/stores/authStore.ts                 NEW location (re-homed from modules/authentication/store.ts)
src/core/state/stores/layoutStore.ts               NEW location (re-homed from core/layout/hooks/useLayoutState.ts)
src/core/state/stores/websocketStore.ts            NEW location (re-homed from core/websocket/store.ts)
src/core/state/stores/themeStore.ts                NEW (replaces Context-based ThemeProvider)
src/core/state/stores/uiStore.ts                   NEW
src/core/state/hooks/useAuth.ts                    NEW (re-export wrapper)
src/core/state/hooks/useOptimisticMutation.ts     NEW
src/core/state/hooks/useResetAllStores.ts          NEW
src/core/state/hooks/useFocusRoute.ts              moved (was core/routing/utils/)
src/core/state/hooks/useHasHydrated.ts            NEW
src/core/state/persistence/namespace.ts           NEW
src/core/state/persistence/migration.ts            NEW
src/core/state/persistence/partialize.ts           NEW
src/core/state/hydration/useHasHydrated.ts        NEW
src/core/state/errors/storeError.ts               NEW
src/core/state/__tests__/authStore.test.ts         NEW
src/core/state/__tests__/layoutStore.test.ts       NEW
src/core/state/__tests__/queryKeys.test.ts         NEW
src/core/state/__tests__/useResetAllStores.test.ts NEW
```

### Files to modify

| File | Change |
|---|---|
| `src/core/design-system/foundation/ThemeProvider.tsx` | Re-implement as thin wrapper around `useThemeStore` for back-compat |
| `src/modules/authentication/store.ts` | Re-export from `core/state/stores/authStore.ts` |
| `src/core/layout/hooks/useLayoutState.ts` | Re-export from `core/state/stores/layoutStore.ts` |
| `src/core/websocket/store.ts` | Re-export from `core/state/stores/websocketStore.ts` |
| `src/core/layout/page-layout/PageLayout.tsx` | Use `useHasHydrated` to avoid theme flicker |
| `src/core/routing/AppRouter.tsx` | Document `useFocusRoute`; call from `RouteEffects` |
| `src/core/api/client.ts` | Re-export `useResetAllStores` for logout-clears-cache use case |
| `package.json` | No new deps; `zustand@4.5.5` and `@tanstack/react-query@5.59.0` already present |

### Files to remove

None. The moved files become re-export shims. Their old locations are kept as back-compat barrels. After one release cycle, the old paths can be removed.

### Dependencies (no new third-party packages)
- `zustand@4.5.5` — already installed
- `@tanstack/react-query@5.59.0` — already installed
- No new deps required

### Integration Points

1. **`src/core/providers/`** — the `App.tsx` reads `useAuthStore.user` (now from `core/state/`) and renders routes.
2. **`src/core/layout/`** — sidebar collapse, context panel read from `useLayoutStore` (now `core/state/`).
3. **`src/core/websocket/`** — connection state from `useWebSocketStore` (now `core/state/`).
4. **`src/core/routing/`** — `useFocusRoute` is now in `core/state/hooks/`; `AppRouter` re-exports for back-compat.
5. **`src/modules/authentication/hooks/useLogout.ts`** — calls `useResetAllStores()` after `clear()`.

---

## 8. Backend Compatibility Strategy

| Backend service | Compatibility preserved | Action |
|---|---|---|
| **Authentication Service** | JWT shape, role claim | `useAuthStore` reads token, never owns it |
| **API Platform** | All REST endpoints | Server state via TanStack Query (cache = client mirror, not source) |
| **Realtime Communication Service** | STOMP topics | `useWebSocketStore` reads connection state, not topic data |
| **Analytics Service** | GET endpoints with pagination | `queryKeys.analytics.*` + `OffsetPage` / `CursorPage` |
| **Notification Service** | `/user/{id}/queue/notifications` | Unread-count cached in TanStack; invalidation via WS event |
| **Polling Service** | `/topic/poll/{id}/...` | TanStack invalidation on poll events |
| **Question Review Service** | Bulk operations | Optimistic updates via `useOptimisticMutation` |

**No backend contract is modified.** State architecture only mirrors, never replaces, server data.

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| Store sprawl | Centralized `index.ts` barrel + naming convention |
| Selector re-render storms | Atomic selectors + `useShallow` for object returns |
| Persistence data leak (tokens, PII) | Whitelist fields in `partialize`; per-store allowlist |
| Schema drift in persisted state | `version` per store; `migrate()` per store |
| Auth state race on hard refresh | `useHasHydrated` gates dependent UI |
| Multiple `QueryClient` instances | Singleton imported from `queryClient.ts`; re-exported from `core/state/index.ts` |
| Cross-module coupling via state | Modules own their own state; cross-module goes through `core/state/` or `common/state/` |
| Context vs Zustand split (theme) | Migrate theme to Zustand in this pass |
| Memory leak from subscribed topics | Handled in `core/websocket/subscriptionManager.ts`; out of scope here |

---

## 10. Future Improvements

- Persistent TanStack Query cache via `@tanstack/query-async-storage-persister`.
- Multi-tab sync via `BroadcastChannel` for `useAuthStore` and `useWebSocketStore`.
- State DevTools integration with `zustand/middleware/devtools` (dev-only).
- Per-feature selector composition via `useShallow` for stable identity.

---

## 11. Recommended Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

| ID | Title | Problem | Recommendation | Benefits | Trade-offs | Impact |
|---|---|---|---|---|---|---|
| **RE-ST-1** | Persistent query cache | Cold reload = empty UI | Persist TanStack cache via AsyncStorage persister | Instant on reload | Storage size | Medium |
| **RE-ST-2** | Background sync | Mutations lost on offline | Queue in IndexedDB; replay on reconnect | Resilient | Storage limits | Medium |
| **RE-ST-3** | Multi-tab sync | Each tab has its own state | BroadcastChannel for auth + ws | Coherent | Bandwidth | Medium |
| **RE-ST-4** | DevTools integration | Hard to debug | zustand/middleware/devtools in dev | DX | Bundle size (dev) | Low |
| **RE-ST-5** | Event sourcing | Complex state transitions | Append-only event log; replay into state | Auditable | Storage | Low |
| **RE-ST-6** | Undo/Redo | Some flows need it | Command pattern + history middleware in Zustand | Productivity | Complexity | Low |
| **RE-ST-7** | Snapshot debugging | Recreate bugs from state | `useStore.subscribe` recording | DX | Memory | Low |

---

## 12. Validation Checklist (criteria for Phase 3)

- ✓ Frontend architecture respected (`core/state/` lives under `src/core/`)
- ✓ Folder structure respected
- ✓ State remains platform infrastructure
- ✓ No business logic introduced (correct streak, quiz logic, etc. are not in this layer)
- ✓ Backend compatibility preserved (no DTOs, no duplicated ownership)
- ✓ TanStack Query ownership respected (server state via cache)
- ✓ Zustand ownership respected (global UI state)
- ✓ React state ownership respected (form / hover / focus)
- ✓ Security considered (auth in Zustand, no `any`, partialize allowlist)
- ✓ Performance considered (atomic selectors, useShallow for object returns)
- ✓ Accessibility considered (`useHasHydrated`, `useFocusRoute`, `aria-busy` documented)
- ✓ No duplicate state ownership (one bucket per fact)
- ✓ No architectural violations (no module cross-imports of state)

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.