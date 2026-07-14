# Spandan Core Providers Architecture — Context

> Phase 1 deliverable — Architecture analysis, engineering decisions, and implementation plan.
> Phase 2 will produce the production-ready code based on this document.

---

## 1. Overview

### Purpose
Produce the engineering implementation plan for the **Frontend Providers Architecture** of the Spandan platform. The Providers layer is the **composition root** of the application — it initializes and composes the global infrastructure (theme, query client, websocket client, future error/realtime providers) so feature modules can consume a ready-to-use environment.

This architecture must describe how the frontend:

- Initializes infrastructure (theme, query client, websocket) once at the app shell.
- Composes providers in a strict order so each can rely on the previous.
- Establishes the cross-cutting provider tree shape so feature modules don't reinvent it.
- Provides lifecycle hooks (boot, teardown, re-init on token change).
- Surfaces a stable, testable pattern for adding new providers.

### Objectives
1. **One composition root** — `core/providers/Providers.tsx` is the only place that nests providers.
2. **Predictable order** — providers composed outermost-to-innermost in a fixed sequence.
3. **Reusable** — modules never add providers; they only consume.
4. **Performant** — no unnecessary re-renders; `useSyncExternalStore` patterns.
5. **Type-safe** — every provider's props are typed.
6. **Backend-honoring** — auth is rehydrated from `useAuthStore` (which is the client mirror of the backend session).

### Scope
- `core/providers/` directory with the composition root
- Provider hierarchy: Theme → Query → Router → Realtime → ErrorBoundary → Feature tree
- Lifecycle hooks (boot, re-init on token change, teardown)
- Each provider's responsibility and the store it reads from
- A standard pattern for adding new cross-cutting providers (e.g. monitoring, feature flags)
- A11y initialization (focus restoration, reduced-motion, theme attributes)
- Documentation rules — what providers must and must not do

**Out of scope (this prompt):**
- Business feature providers (modules own them)
- WebSocket transport (separate prompt)
- API client (separate prompt)

---

## 2. Existing Architecture Analysis

### Current Providers State

| Location | What's there | Notes |
|---|---|---|
| `src/core/providers/Providers.tsx` | Composes `ThemeProvider → QueryClientProvider → RealtimeProvider` | 26 lines, works |
| `src/core/providers/App.tsx` | Reads `useAuthStore` (now from `core/state/`); renders Providers + AppRouter + chrome | 50 lines, thin shell |
| `src/core/design-system/foundation/ThemeProvider.tsx` | Re-implemented as a thin wrapper around `useThemeStore` | 60 lines, back-compat shim |
| `src/core/websocket/RealtimeProvider.tsx` | Connects on token change, disconnects on unmount | 31 lines, correct |
| `src/core/state/queryClient.ts` | Singleton `queryClient` exported for `Providers` | 25 lines |
| `src/core/routing/AppRouter.tsx` | Composes routes from registry | 161 lines |
| `src/core/api/client.ts` | Axios with interceptors (401→refresh, 429 surfacing) | 95 lines, already hardened |

### Strengths
- `Providers` is the only composition root — modules don't add providers.
- `ThemeProvider` was migrated from Context to Zustand cleanly.
- `RealtimeProvider` correctly depends on `useAuthStore` and reacts to token changes.
- The singleton `queryClient` keeps cache stable across the app.
- Each provider's responsibility is single-purpose.

### Weaknesses
1. **No `ErrorBoundaryProvider`.** A render error in a feature module crashes the whole app. `Providers` only wraps in `RealtimeProvider` and `QueryClientProvider`.
2. **No `Suspense` boundary at the provider level.** Suspense is sprinkled in feature code; the app shell has no fallback.
3. **No `NotificationProvider`.** The UI `useUiStore` is a store, but there's no provider that owns the toast viewport.
4. **No `AccessibilityProvider` / `a11yInit`.** Reduced-motion is detected ad-hoc per component; no central preference store.
5. **No `AppConfigProvider`.** Environment / feature config is scattered (`import.meta.env` reads inline).
6. **No `TelemetryProvider` / `MonitorProvider`.** Errors are `console.error` only.
7. **No explicit provider ordering contract.** `Theme → Query → Realtime` works but is undocumented.
8. **No `LazyProviders`.** Everything is imported eagerly even when not used.
9. **No `ProvidersProvider` / context-tracking.** React DevTools sees three layers but no names.
10. **No `ProviderFallbacks`.** A failed `useThemeStore` init throws on every component.

### Compatibility Analysis
| Concern | Status |
|---|---|
| React 18 concurrent mode | ✅ Compatible (Suspense / useSyncExternalStore) |
| React 18 strict mode | ✅ Compatible (Zustand v4 is strict-mode safe) |
| React Router v6 | ✅ Compatible |
| TanStack Query v5 | ✅ Singleton works with concurrent rendering |
| Vite HMR | ✅ Compatible (no provider holds stale refs) |

---

## 3. Relevant Backend Analysis

| Backend service | Frontend touchpoint | Provider concern |
|---|---|---|
| **Authentication Service** (8081) | Issues JWT pair; refreshes via `/auth/refresh` | `RealtimeProvider` re-runs `connect()` on token change; `useAuthStore` is the single source |
| **API Platform** (8080) | All REST traffic; 401/403/429 surface | `QueryClient` honors 401 via `core/api/refreshScheduler` |
| **Realtime Communication Service** (8090) | STOMP push events | `RealtimeProvider` boots the client on auth, tears down on logout |
| **Notification Service** (8087) | `/user/{id}/queue/notifications` | (Future) `NotificationProvider` would mount the toast viewport and subscribe to the WS notification topic |
| **Analytics Service** (8086) | Performance / engagement | No provider concern; data lives in TanStack Query |
| **Polling Service** (8082) | Live session events | No provider concern |

---

## 4. Gap Analysis

### Current vs Required

| Dimension | Current | Required |
|---|---|---|
| Composition root | ✅ One `Providers.tsx` | ✅ |
| Theme provider | ✅ Zustand-backed | ✅ |
| Query provider | ✅ Singleton `QueryClient` | ✅ |
| Auth provider | ❌ None — `RealtimeProvider` reads from store | ✅ Wrap auth reads in a provider that can re-hydrate on mount |
| Router provider | ❌ In `App.tsx` | ✅ Move into `Providers.tsx` |
| Realtime provider | ✅ | ✅ |
| Error boundary | ❌ None | ✅ Wrap children in `<ErrorBoundaryProvider>` |
| Suspense boundary | ❌ None | ✅ App-level fallback |
| Notification provider | ❌ None | ✅ Owns the toast viewport; subscribes to WS notifications |
| Accessibility init | ❌ None | ✅ Read `prefers-reduced-motion` once; expose via store |
| App config | ❌ Inline `import.meta.env` | ✅ `AppConfigProvider` |
| Telemetry | ❌ None | ✅ (Out of scope) |

### Architecture Gaps
- No documented provider ordering.
- No provider-level error boundary.
- No notification viewport (only the store).
- No app-level Suspense fallback.
- No a11y preferences store.

### Performance Gaps
- `RealtimeProvider` re-runs `connect()` on every token change. Cheap, but the `useEffect` cleanup-then-rerun pattern can be re-ordered by React 18. Decision needed.
- No lazy provider code-splitting — all providers ship in the initial bundle.

### Security Gaps
- `console.error` is the only error sink.
- No CSP reporting.
- No dev-only debug log level.

### Scalability Gaps
- No "add a provider" template. Each new cross-cutting concern reinvents the shape.
- No `ProvidersProvider` pattern to read from a context for tests.

---

## 5. Engineering Decisions

> 18 decisions. Each: Decision → Reason → Alternatives → Rejected → Impact.

### D-1 — One composition root
**Decision:** `core/providers/Providers.tsx` is the only place that nests providers. Modules never add providers.
**Reason:** Single source for global infrastructure; easy to audit.
**Rejected:** Per-feature providers (drift).
**Impact:** Discoverable.

### D-2 — Strict provider order (outermost-to-innermost)
**Decision:** `ErrorBoundaryProvider → SuspenseProvider → ThemeProvider → QueryClientProvider → AppConfigProvider → AccessibilityProvider → RouterProvider → RealtimeProvider → FeatureTree`.
**Reason:** Each provider's deps must be available in the parents.
**Rejected:** Flat order (any order works), depth-first (inconsistent).
**Impact:** Predictable.

### D-3 — Auth lives in the store, not a context
**Decision:** `useAuthStore` (Zustand) is the single source. Providers read from it. No `AuthProvider` context.
**Reason:** The store already exists; a context would duplicate state.
**Rejected:** Auth context (duplication), React Context for auth (anti-pattern).
**Impact:** Consistent with the rest of state.

### D-4 — Realtime boots after the auth store is hydrated
**Decision:** `RealtimeProvider` reads `useAuthStore((s) => s.accessToken)`; when it becomes non-null, it calls `connect()`. The auth store's `persist.hasHydrated()` gates the first connect.
**Reason:** Avoids opening a WebSocket on a stale or absent token.
**Rejected:** Connect on mount (race condition).
**Impact:** Predictable.

### D-5 — QueryClient is a singleton
**Decision:** One `queryClient` is exported from `core/state/queryClient.ts` and used by `QueryClientProvider` at the composition root. No per-feature instance.
**Reason:** Single cache; single config; single devtools.
**Rejected:** Per-feature client (cache fragmentation).
**Impact:** One source.

### D-6 — Theme provider is a thin wrapper around the store
**Decision:** `ThemeProvider` is a 30-line React component that reads `useThemeStore` and writes `data-theme` to the document root. No context, no local state.
**Reason:** Persistence and cross-tab sync are the store's job; the provider is the imperative side-effect.
**Rejected:** React Context (migrated away in D-6 of state architecture).
**Impact:** Consistent.

### D-7 — Router provider sits inside the QueryClient
**Decision:** `BrowserRouter` (or `MemoryRouter` in tests) is mounted inside `QueryClientProvider` so route loaders can use `useQueryClient` if they need to.
**Reason:** Tight coupling between routing and caching.
**Rejected:** Router at the root (decoupling — but no real win).
**Impact:** Tight, predictable.

### D-8 — Error boundary at the provider root
**Decision:** `ErrorBoundaryProvider` wraps the entire tree. Render errors in any feature module become a recoverable error UI instead of a white screen.
**Reason:** One boundary at the top catches everything.
**Rejected:** Per-route error boundaries (already exist in `AppRouter`; the root catches what they miss).
**Impact:** Resilient.

### D-9 — Suspense boundary at the provider root
**Decision:** `SuspenseProvider` (with a top-level skeleton fallback) wraps children. Route-level Suspense remains for granular loading states.
**Reason:** First-paint gets a skeleton; routes can use their own boundaries for transitions.
**Rejected:** No Suspense at the root (first-paint flicker).
**Impact:** Smooth loading.

### D-10 — App config provider centralizes env reads
**Decision:** `AppConfigProvider` reads `import.meta.env` once and exposes a typed `useAppConfig()` hook. `process.env` is no longer read directly in feature code.
**Reason:** One source for env; typed; mockable in tests.
**Rejected:** Direct `import.meta.env` reads (drift, untestable).
**Impact:** Predictable.

### D-11 — Notification viewport mounted at the root
**Decision:** `NotificationProvider` mounts the toast viewport (uses `useUiStore`'s toast queue). Feature code calls `useUiStore().pushToast(...)` to enqueue.
**Reason:** One toast viewport, one queue.
**Rejected:** Per-feature toasts (drift).
**Impact:** Consistent.

### D-12 — Accessibility preferences live in a store, not a context
**Decision:** `useA11yStore` (Zustand) holds `prefers-reduced-motion`, `prefers-contrast`, `prefers-color-scheme`. Hydrated from `matchMedia` once on mount.
**Reason:** Persistence (remembered across sessions), single source, atomic selectors.
**Rejected:** React Context (no persistence, no atomic selectors).
**Impact:** Predictable.

### D-13 — No telemetry / monitoring provider in v1
**Decision:** `console.error` / `console.warn` are the only sinks. `TelemetryProvider` is a v2+ candidate.
**Reason:** Privacy + cost. v1 ships lean.
**Rejected:** Sentry / Datadog (privacy, cost, complexity).
**Impact:** Lean; extensible.

### D-14 — Provider ordering documented in code
**Decision:** `Providers.tsx` is the only file that nests. The nesting order is documented inline and in `context.md`. Any reorder is a breaking change.
**Reason:** One place to audit.
**Rejected:** Distributed ordering (drift).
**Impact:** Discoverable.

### D-15 — Lazy providers via `<Suspense>`
**Decision:** Each provider may wrap its body in a `<Suspense fallback={...}>`. Module providers register their own fallback.
**Reason:** Doesn't block first paint; allows per-provider loading states.
**Rejected:** Eager-only (flickers on slow networks).
**Impact:** Smooth.

### D-16 — `useAppConfig` returns a frozen object
**Decision:** `useAppConfig()` returns `Readonly<{ apiBaseUrl, wsBaseUrl, environment, version, featureFlags }>`. Object is frozen at construction.
**Reason:** One snapshot; no per-render allocation.
**Rejected:** Live `useState` in provider (re-renders).
**Impact:** Stable.

### D-17 — No `useProvider` indirection
**Decision:** Each provider exposes its own `useXxx()` hook (e.g. `useTheme`, `useQueryClient`). There's no `useProvider()` umbrella hook.
**Reason:** One hook per concern; clearer call sites.
**Rejected:** Umbrella hook (over-abstraction).
**Impact:** Predictable.

### D-18 — Test strategy
**Decision:**
- Unit: each provider is a small function. Render with `<TestProvider>` and assert behaviour.
- Integration: a `composeTestProviders(overrides)` helper stacks the real providers with a stub.
- E2E: Playwright with the real `Providers` (out of scope for v1).
**Reason:** Layered.
**Rejected:** E2E-only.
**Impact:** Fast feedback.

---

## 6. Proposed Providers Architecture

### 6.1 Folder Organization

```
src/core/providers/
├── context.md                       this file
├── index.ts                         barrel
├── Providers.tsx                    composition root (the only file that nests)
├── App.tsx                          app shell (Routes + chrome)
├── errorBoundaryProvider.tsx         root error boundary
├── suspenseProvider.tsx              top-level Suspense fallback
├── themeProvider.tsx                 thin wrapper around useThemeStore
├── appConfigProvider.tsx             reads import.meta.env once
├── notificationProvider.tsx          mounts toast viewport from useUiStore
├── accessibilityProvider.tsx         reads prefers-* media queries once
├── testComposeProviders.tsx          helper for tests
└── __tests__/                       unit + integration
```

### 6.2 Provider Hierarchy (in order)

```
<ErrorBoundaryProvider>
  <SuspenseProvider fallback={<RootSkeleton />}>
    <ThemeProvider>
      <AppConfigProvider>
        <QueryClientProvider client={queryClient}>
          <AccessibilityProvider>
            <BrowserRouter>
              <RealtimeProvider>
                {children}
```

Each provider's deps are available in the parents.

### 6.3 Responsibility Boundaries

| Concern | Owner |
|---|---|
| `ErrorBoundaryProvider` | root error boundary; fallback UI on render error |
| `SuspenseProvider` | top-level Suspense fallback for first paint |
| `ThemeProvider` | reads `useThemeStore`; writes `data-theme` to document root |
| `AppConfigProvider` | one-time read of `import.meta.env`; typed `useAppConfig()` hook |
| `QueryClientProvider` | TanStack Query cache + lifecycle |
| `AccessibilityProvider` | reads `prefers-reduced-motion` / `prefers-contrast` / `prefers-color-scheme`; stores in `useA11yStore` |
| `BrowserRouter` | React Router instance (routing layer owns it) |
| `RealtimeProvider` | boots the WS client on auth, tears down on logout |
| `NotificationProvider` | mounts the toast viewport from `useUiStore` |

### 6.4 Lifecycle

| Provider | On mount | On auth change | On unmount |
|---|---|---|---|
| `ErrorBoundaryProvider` | — | — | — |
| `SuspenseProvider` | — | — | — |
| `ThemeProvider` | read `useThemeStore`; write `data-theme` | re-render on `mode` change | — |
| `AppConfigProvider` | snapshot `import.meta.env` | — | — |
| `QueryClientProvider` | mount `QueryClient` | — | — |
| `AccessibilityProvider` | subscribe to `matchMedia` | re-read on change | unsubscribe |
| `BrowserRouter` | mount router | — | — |
| `RealtimeProvider` | connect if token present | reconnect on token change | disconnect |
| `NotificationProvider` | mount toast viewport | — | unmount viewport |

---

## 7. Implementation Plan

### Order of implementation

1. **Phase 2.1 — `ErrorBoundaryProvider`** + tests.
2. **Phase 2.2 — `SuspenseProvider`** + tests.
3. **Phase 2.3 — `AppConfigProvider`** + `useAppConfig()` + tests.
4. **Phase 2.4 — `AccessibilityProvider`** + `useA11yStore` + tests.
5. **Phase 2.5 — `NotificationProvider`** (toast viewport) + tests.
6. **Phase 2.6 — `Providers.tsx`** composition (wire all of the above).
7. **Phase 2.7 — Move `BrowserRouter` from `App.tsx` to `Providers.tsx`** (routing layer owns it via barrel).
8. **Phase 2.8 — `App.tsx`** simplified to mount chrome + `<AppRouter>`.
9. **Phase 2.9 — `composeTestProviders`** helper.
10. **Phase 2.10 — Integration tests** that mount all providers in test mode.

### Files to create

```
src/core/providers/context.md
src/core/providers/index.ts
src/core/providers/errorBoundaryProvider.tsx
src/core/providers/suspenseProvider.tsx
src/core/providers/appConfigProvider.tsx
src/core/providers/accessibilityProvider.tsx
src/core/providers/notificationProvider.tsx
src/core/providers/testComposeProviders.tsx
src/core/state/stores/a11yStore.ts
src/core/providers/__tests__/errorBoundaryProvider.test.tsx
src/core/providers/__tests__/appConfigProvider.test.tsx
src/core/providers/__tests__/notificationProvider.test.tsx
```

### Files to modify

| File | Change |
|---|---|
| `src/core/providers/Providers.tsx` | New composition order with all 8 providers; `index.ts` re-exports each |
| `src/core/providers/App.tsx` | Remove `BrowserRouter` (now in `Providers.tsx`); keep only `AppRouter` + chrome |
| `src/core/providers/index.ts` | Barrel for the new providers |

### Files to remove

- None. The existing `RealtimeProvider` and `ThemeProvider` stay as the canonical implementations.

### Dependencies (no new third-party packages)
- `react@18.3.1` — already installed
- `@tanstack/react-query@5.59.0` — already installed
- `react-router-dom@6.27.0` — already installed
- `zustand@4.5.5` — already installed
- No new deps required

### Integration Points

1. **`src/core/state/`** — new `a11yStore` lives in `core/state/stores/`.
2. **`src/core/websocket/`** — `RealtimeProvider` stays in `core/websocket/` (transport concern). `Providers.tsx` imports it.
3. **`src/core/routing/`** — `AppRouter` and `BrowserRouter` stay in `core/routing/`. `Providers.tsx` imports `BrowserRouter`.
4. **`src/core/api/`** — `queryClient` is consumed by `QueryClientProvider` via the existing import in `Providers.tsx`.

---

## 8. Backend Compatibility Strategy

| Backend service | Compatibility preserved | Action |
|---|---|---|
| **Authentication Service** | JWT shape, role claim | `RealtimeProvider` reads token; `useAuthStore` is the source |
| **API Platform** | All REST endpoints | `QueryClient` honors 401 via `core/api/refreshScheduler`; `ErrorBoundaryProvider` catches 5xx render errors |
| **Realtime Communication Service** | STOMP topics | `RealtimeProvider` boots the client; lifecycle hooks are unchanged |
| **Notification Service** | `/user/{id}/queue/notifications` | `NotificationProvider` mounts the viewport; WS subscription added in v2+ |
| **Analytics Service** | GET endpoints | TanStack Query cache; no provider change |
| **Polling Service** | Live session events | No provider change |

**No backend contract is modified.** All providers consume existing APIs and stores.

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| Provider sprawl | Composition root is `Providers.tsx`; documented order |
| Context-value re-renders | Providers avoid `useState` + `useMemo` traps; use Zustand selectors |
| Token leak via WebSocket | `RealtimeProvider` is inside the auth-aware tree; teardown on logout |
| Hydration race on hard refresh | `useHasHydrated` (existing) gates dependent UI; `AccessibilityProvider` reads `matchMedia` once on mount |
| Slow first paint | `SuspenseProvider` with a top-level skeleton |
| Production errors swallowed | `ErrorBoundaryProvider` logs via `console.error`; v2 will route to telemetry |
| Bundle bloat | No new deps; existing React 18 / RTK Query / Zustand |

---

## 10. Future Improvements

- `TelemetryProvider` (Sentry / OTLP) with feature-flag-gated sampling.
- `FeatureFlagProvider` (v2+; reads from a per-environment config).
- `OfflineProvider` (v2+; wraps TanStack Query mutations with a queue).
- `I18nProvider` (v3+; integrates with `useTranslate` hook).

---

## 11. Recommended Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

| ID | Title | Problem | Recommendation | Benefits | Trade-offs | Impact |
|---|---|---|---|---|---|---|
| **RE-PR-1** | Feature-flag provider | No central feature-flag control | `FeatureFlagProvider` reads from `/v1/config/features` and exposes `useFeature('flag')` | Coherent rollout | One round trip | High |
| **RE-PR-2** | Monitoring provider | No central error sink | `TelemetryProvider` (Sentry / OTLP) feature-flag-gated | Observability | Privacy, cost | High |
| **RE-PR-3** | Analytics provider | No client-side analytics | `AnalyticsProvider` with `track(event, payload)` | Funnel data | Privacy | Medium |
| **RE-PR-4** | Experiment provider | No A/B testing harness | `ExperimentProvider` reads from the same config | Optimize | Cost | Medium |
| **RE-PR-5** | Offline provider | No offline mutation queue | `OfflineProvider` queues failed mutations to IndexedDB; replays on reconnect | Resilient | Complexity | Medium |
| **RE-PR-6** | Performance profiling provider | No render-counts in dev | `<ProfilerProvider>` (React) gated by `import.meta.env.DEV` | DevX | Bundle size (dev) | Low |
| **RE-PR-7** | Lazy provider loading | All providers in initial bundle | `lazy(() => import('./TelemetryProvider'))` for non-critical providers | Smaller bundle | Slight startup latency | Low |

---

## 12. Validation Checklist (criteria for Phase 3)

- ✓ Frontend architecture respected (`core/providers/` lives under `src/core/`)
- ✓ Folder structure respected
- ✓ Providers remain platform infrastructure
- ✓ No business logic introduced (correct streak, etc. are not in this layer)
- ✓ Backend compatibility preserved (no DTOs, no contracts changed)
- ✓ Provider hierarchy defined (8 providers, documented order)
- ✓ Initialization order documented
- ✓ Security considered (token read from auth store; lifecycle in `RealtimeProvider`)
- ✓ Performance considered (singleton `QueryClient`; `useSyncExternalStore` patterns; no unnecessary re-renders)
- ✓ Accessibility considered (`AccessibilityProvider` reads media queries once; root `SuspenseProvider` with skeleton)
- ✓ No duplicate provider responsibilities (one per concern)
- ✓ No architectural violations (no module cross-imports; `Providers.tsx` is the only nesting file)

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.