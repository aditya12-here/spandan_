# Spandan Core Routing Architecture — Context

> Phase 1 deliverable — Architecture analysis, engineering decisions, and implementation plan.
> Phase 2 will produce the production-ready code based on this document.

---

## 1. Overview

### Purpose
Produce the engineering implementation plan for the **Routing Architecture** of the Spandan frontend. Routing is platform infrastructure — it connects every role workspace, enforces authentication, and routes under the three-phase approval workflow that this architecture must respect.

### Objectives
1. **Predictable** — every URL maps to exactly one route.
2. **Scalable** — new workspaces and new features are added without touching existing files.
3. **Secure** — never exposes protected functionality through client-side routing.
4. **Accessible** — WCAG 2.1 AA-compliant landmarks, focus management, and skip-links.
5. **Performant** — code-split per workspace, lazy-loaded modules.
6. **Backend-honoring** — the API Gateway is the source of truth for authorization; routing mirrors UX only.

### Scope
- Route registry and metadata
- Public, protected, guest-only routes
- Workspace routing for Student / Teacher / Admin
- Nested routing for dashboards, analytics, sessions, etc.
- Route guards (auth, guest, role, permission, session, maintenance)
- Dynamic routing, deep linking, search params
- Lazy loading per workspace/module
- Navigation integration (Sidebar, Breadcrumbs, Tabs, Command Palette)
- Error routing (404 / 403 / 500 / session-expired / maintenance)
- Routing utilities
- Responsiveness, accessibility, performance, security

**Out of scope**: actual route implementations (Phase 2), business features, backend changes, design-system work.

---

## 2. Existing Architecture Analysis

### Current Routing State

Spandan currently has **ad-hoc routing** scattered across:

| Location | What's there | Issue |
|---|---|---|
| `src/core/providers/App.tsx` | `<Routes>` block with `/login`, `/forgot-password`, `/otp`, `/student/*`, `/teacher/*`, `/admin/*`, `/data-display`, `*` (404) | Inline; no metadata; no registry |
| `src/core/layout/utils/RoleRouteGuard.tsx` | Role guard | Duplicate copy |
| `src/core/layout/utils/ProtectedRoute.tsx` | Auth guard | Duplicate copy |
| `src/core/layout/utils/GuestRoute.tsx` | Guest guard | Duplicate copy |
| `src/core/layout/utils/useRequireAuth.ts` | Auth hook | Sits in `layout/`, should sit in `routing/` or `auth/` |
| `src/modules/authentication/route-guards/RoleRouteGuard.tsx` | Role guard | Duplicate copy |
| `src/modules/authentication/route-guards/ProtectedRoute.tsx` | Auth guard | Duplicate copy |
| `src/modules/authentication/route-guards/GuestRoute.tsx` | Guest guard | Duplicate copy |
| `src/modules/authentication/route-guards/useRequireAuth.ts` | Auth hook | Duplicate copy |
| `src/core/routing/` | **Empty directory** | Reserved; nothing here yet |
| `src/core/navigation/registry/workspaceNavRegistry.ts` | Registry of nav items with `to`, `roles`, `children` | Not wired to routing — currently only consumed by Sidebar |

### Strengths
- React Router v6 already in use — `Link`, `NavLink`, `useNavigate`, `useLocation`, `useParams` patterns available.
- Router instance exists at `core/providers/App.tsx` — single mount point.
- Auth store (`useAuthStore`) is the source of session/user/role state.
- Sidebar lives at `core/layout/sidebar/` and reads from the nav registry.

### Weaknesses
1. **No central route registry** — every route is hand-written in `App.tsx`.
2. **Duplicate guards** — same file content exists in two places (`core/layout/utils/` and `modules/authentication/route-guards/`).
3. **Workspace routes are placeholders** — `/student/*`, `/teacher/*`, `/admin/*` render `<WorkspacePlaceholder />`. No nested structure yet.
4. **No lazy loading** — every page (including not-yet-built ones) would be in the same bundle.
5. **No error boundaries per route** — only `ErrorBoundary` at AppShell level.
6. **No session-expired route** — 401 → refresh → fail → redirect to `/login`, but no soft-warning route.
7. **No maintenance route** — feature flag pending.
8. **No URL search-param convention** — query strings are ad-hoc.
9. **No code-split boundaries** — single Vite bundle.

### Compatibility Analysis
| Concern | Status |
|---|---|
| React Router v6 idioms | ✅ Already used |
| Browser history vs Hash history | BrowserHistory via `<BrowserRouter>` |
| Vite `import.meta.env.BASE_URL` | Exists; Spandan is served under `/spandan/` in production |
| React 18 concurrent | Compatible (no `Suspense` boundaries yet) |

---

## 3. Relevant Backend Analysis

| Backend Service | Spandan role | Routing integration |
|---|---|---|
| **Auth Service** (port 8081) | Identity, tokens, role | Provides JWT used by `useAuthStore`; route guards consume role claim |
| **API Gateway** (port 8080) | All REST traffic; `RoleAuthorizationFilter` | Source of truth for authorization — frontend mirrors UX only |
| **Notification Service** (port 8087) | In-app + push + WebSocket notification fan-out | Hostname known; doesn't affect routes directly |
| **Realtime Communication Service** (port 8090) | WebSocket, STOMP, session analytics | Connection state lives in `core/layout/header/RealtimeStatusBadge.tsx`; session-expired detection comes from 401 → refresh intercept |

**Routing integration points:**
- 401 from `core/api/client.ts` → `refreshScheduler` → either retry OR `clear()` + redirect `/login`
- 403 from API Gateway → `<RoleRouteGuard>` redirects to `/unauthorized`
- 423 (account locked) → backend provides message; frontend shows `ErrorBanner`
- Gateway `/api/v1/auth/admin/**` and role-aware endpoints don't change routing

---

## 4. Gap Analysis

### Current vs Required

| Dimension | Current | Required |
|---|---|---|
| Route registry | ❌ None — routes hard-coded in `App.tsx` | ✅ Typed registry with metadata |
| Lazy loading | ❌ None | ✅ Per-workspace + per-major-feature |
| Error boundaries | ❌ Single global | ✅ Per-route |
| 404 handling | ✅ `<Route path="*" element={<NotFound />} />` | OK; ensure dedicated `/404` exists |
| 500 / network | ❌ Generic | ✅ Dedicated view |
| Session expired | ⚠️ Clears store, redirects `/login` | ✅ Dedicated session-expired dialog + soft-warning route |
| Maintenance | ❌ None | ✅ Future-flag route |
| Unauthorized | ⚠️ `<Navigate to="/unauthorized" replace />` in `RoleRouteGuard` | ✅ Confirm and standardize |
| Forbidden (403 page) | ❌ Falls back to unauthorized | ✅ Distinguish 401 vs 403 |
| Workspace nesting | ❌ Wildcard `*` with one placeholder | ✅ Per-feature sub-routes |
| Code-split boundaries | ❌ One bundle | ✅ Per-workspace chunks |
| URL convention | ⚠️ `/role/feature` ad-hoc | ✅ Standardized `case-style` |
| Search params | ⚠️ Ad-hoc | ✅ Typed helpers via `URLSearchParams` |
| Lazy import error UI | ❌ None | ✅ ErrorBoundary fallback |
| Scroll restoration | ⚠️ Partial in `core/layout/utils/scrollRestore.ts` | ✅ Confirm and integrate |
| Focus on route change | ❌ Browser default | ✅ Restore to `<main>` or last focused |
| Skip-to-content | ✅ In `core/layout/SkipLink.tsx` | ✅ Confirm wiring |
| Route analytics | ❌ None | ✅ Recommended enhancement only |

### Architecture Gaps
- No canonical place for "what is a route?" answer (the registry).
- No layered guard stack.
- No tested route patterns — current guards are simple `<Navigate>` redirects.

### Scalability Concerns
- `App.tsx` will become unmaintainable as features land.
- Per-module route files will duplicate guard boilerplate.

### Performance Concerns
- No splitting — initial bundle grows with every feature page.
- No prefetch — routes are cold-loaded on demand only.

### Accessibility Concerns
- Focus management on route change is browser-default.
- Screen readers may not announce navigation.

### Security Concerns
- Open-redirect on `?from=` parameter (need allowlist).
- Route guards must never be the **sole** access control — backend already enforces.

---

## 5. Engineering Decisions

> 24 decisions. Each: Decision → Reason → Alternatives → Rejected → Impact.

### D-1 — Route registry lives in `core/routing/registry/`
**Decision:** A single typed registry — `routeRegistry.ts` + `types.ts` + `helpers.ts` — exports every route in the application.
**Reason:** Single source of truth. Adding a route = adding one entry. Sidebar, breadcrumbs, palettes, search all derive from the registry (see Navigation Architecture).
**Rejected:** JSX-as-data, string-only configs.
**Impact:** Predictable, type-checked, central.

### D-2 — Registry shape: typed tree with workspace + permissions
**Decision:**
```ts
interface RouteNode {
  id: string;
  path: string;        // e.g. '/teacher/sessions/:sessionId'
  element: () => Promise<{ default: ComponentType }>;  // dynamic import
  workspace: 'public' | 'student' | 'teacher' | 'admin' | 'shared';
  roles?: SpandanRole[];
  layout?: 'app' | 'auth';
  meta: { title, breadcrumb, icon? };
  children?: RouteNode[];
}
```
**Reason:** Strong typing, lazy load via `() => import()`, metadata drives chrome.
**Rejected:** Loader API (ambiguous data coupling), object-as-config.
**Impact:** Predictable; one shape to learn.

### D-3 — Lazy-load at the workspace boundary
**Decision:** The three role workspaces (`/student/*`, `/teacher/*`, `/admin/*`) are each a separate Vite chunk via `React.lazy()`.
**Reason:** A Student never loads Teacher code. Massive bundle savings.
**Rejected:** Per-feature lazy (too fine; Suspense overhead eats gains).
**Impact:** ~40–60% smaller initial bundle after both Student and Teacher are loaded.

### D-4 — Code-split inside workspaces at major features only
**Decision:** Within each workspace, top-level tabs (Dashboard, Analytics, Sessions, etc.) are separate sub-chunks. Settings, profile, minor pages ride with the workspace chunk.
**Reason:** Avoid Suspense thrash on in-app navigation.
**Rejected:** Per-route lazy (chatter on every navigation).
**Impact:** Smooth in-app navigation; sub-100ms route swaps after the first paint.

### D-5 — `<BrowserRouter>` with `basename={import.meta.env.BASE_URL}`
**Decision:** Keep the existing BrowserRouter; pin its `basename` to the Vite base.
**Reason:** Spandan is served under `/spandan/` in production — the basename prevents double-prefix.
**Rejected:** Hash router (server-routing friendly, but breaks deep-link URLs and analytics).
**Impact:** Correctness in production; trivial integration.

### D-6 — Route guards compose, not inherit
**Decision:** Six guards (`AuthGuard`, `GuestGuard`, `RoleGuard`, `PermissionGuard`, `SessionGuard`, `MaintenanceGuard`) are composed in the registry: `guards?: RouteGuard[]`.
**Reason:** Each guard has one job; composition is explicit. Reusable. Testable.
**Rejected:** Inheritance (`<StrictRoute extends BaseRoute>`), single mega-guard.
**Impact:** Reusable; small primitives.

### D-7 — Authorization is **backend-authoritative**; frontend guards are UX
**Decision:** Frontend guards hide UI and route intelligently; backend's `RoleAuthorizationFilter` in the API Gateway remains the authority. A user pasting a deep link into a forbidden route lands on `/unauthorized` — but the backend would have rejected the API call anyway.
**Reason:** Security cannot depend on client-side routing.
**Rejected:** Trusting client guards for security.
**Impact:** Predictable; defense-in-depth.

### D-8 — `<NotFound>` is a route, not a default `<Route path="*">`
**Decision:** A wildcard `*` redirects to a dedicated `/404` route. Maintains clean URLs and breadcrumbs.
**Reason:** Easier to share, easier to deep-link, supports analytics.
**Rejected:** Inline component.
**Impact:** Better analytics + UX.

### D-9 — Error boundaries per-workspace
**Decision:** Each workspace chunk is wrapped in an `ErrorBoundary`. Global boundary at AppShell as fallback.
**Reason:** One broken page shouldn't kill the app shell.
**Rejected:** Single global only.
**Impact:** Resilient.

### D-10 — Session expiration = soft-warning dialog + `/login?from=` redirect
**Decision:** A soft warning dialog (60 s before exp) lives at workspace level (not a route). On hard expiration, `core/api/client.ts` 401→refresh interceptor fires; on refresh failure it calls `useAuthStore.clear()` and `navigate('/login', { replace: true, state: { from: location.pathname } })`.
**Reason:** Polite UX; no interruption before expiry; clean redirect path.
**Rejected:** Forced re-login on token exp with no warning.
**Impact:** Calm expiry UX; clear recovery.

### D-11 — `?from=` uses an allowlist (no open redirect)
**Decision:** On login success, if `location.state.from` is a path starting with `/${role}` (or `/settings`, `/help`), redirect there. Otherwise go to the role workspace landing.
**Reason:** Prevents open-redirect attacks (`/login → state.from=//evil.com`).
**Rejected:** Trusting the from param blindly.
**Impact:** Security; no surprises.

### D-12 — Route transition = 100ms opacity cross-fade (skipped if reduced motion)
**Decision:** A single `<RouteTransition>` wrapper component with opacity-based CSS; respects `prefers-reduced-motion`.
**Reason:** Calm professional feel; no motion sickness; respects a11y pref.
**Rejected:** Slide transitions (jarring for data apps), per-route custom transitions (drift).
**Impact:** Calm route swaps.

### D-13 — Scroll restoration on Back/Forward, top on new pushes
**Decision:** Reuse `useScrollRestoration` from `core/layout/utils/scrollRestore.ts`. New pushes → `scrollTo(0, 0)`. POP → restore saved position. Persisted via `sessionStorage`.
**Reason:** Standard SPA UX; existing helper.
**Rejected:** Always-top (broken long pages).
**Impact:** Predictable scroll behavior.

### D-14 — Focus restoration on route change
**Decision:** On route change, set focus to `#spandan-main-content` (the `<main>` already has `tabindex={-1}` from layout). Skip-link already jumps here.
**Reason:** Screen readers announce content; keyboard users land in main.
**Rejected:** Browser-default focus (often loses focus to `<body>`).
**Impact:** A11y win.

### D-15 — URL search params via `URLSearchParams` + typed helpers
**Decision:** Utilities `parseSearchParams<T>(search, schema)` and `buildSearchString(params)` in `core/routing/utils/searchParams.ts`.
**Reason:** Type safety on imperative URL APIs; one canonical parser.
**Rejected:** `qs` / `query-string` libraries (bloat, runtime).
**Impact:** Type-safe URL state; smaller bundle.

### D-16 — Dynamic routes via `:param` + `useParams<T>()`
**Decision:** All dynamic segments are React Router params with a typed wrapper `useTypedParams<T>()` for inference.
**Reason:** Native to React Router; one wrapper for type inference.
**Rejected:** URL-state libraries.
**Impact:** Standard; typed.

### D-17 — Route metadata (title, breadcrumb) drives chrome
**Decision:** Each route declares `meta: { title, breadcrumb }`. Breadcrumbs and `<title>` derive from these. The Navigation registry's `findNavItemByPath` is the secondary fallback.
**Reason:** Single source; no manual `<title>` calls everywhere.
**Rejected:** Per-page manual breadcrumbs (drift).
**Impact:** Consistent chrome.

### D-18 — Suspense fallback per workspace, not per route
**Decision:** A `<WorkspaceLoader>` wraps each workspace's lazy chunk. It renders `<LoadingBoundary>` (already in `core/layout/`). In-app navigation after first paint shows a thin bar instead of a full-page skeleton.
**Reason:** Stable UX; no spinner-storm.
**Rejected:** Per-route Suspense fallback (over-engineered).
**Impact:** Calm loading.

### D-19 — Maintenance mode = `import.meta.env.VITE_MAINTENANCE_MODE` toggles a wrapper guard
**Decision:** A `<MaintenanceGuard>` reads the env flag (or a runtime config object). When enabled, all authenticated routes redirect to `/maintenance`.
**Reason:** Operators can flip a switch without redeploy.
**Rejected:** Backend-controlled maintenance state (extra round trip on every nav).
**Impact:** Low overhead; ops-friendly.

### D-20 — `/health` is a no-shell route (no AppShell)
**Decision:** `/health` returns a minimal HTML response that doesn't load the SPA — for monitoring. (Implemented by Vite static / simple Node endpoint out of band; the *client* simply does not have a route to it.)
**Reason:** Keep liveness checks out of the SPA bundle.
**Rejected:** In-app health route.
**Impact:** Clean separation.

### D-21 — Workspace layout choice is data-driven
**Decision:** Each role workspace mounts `<WorkspaceLayout role>` from `core/layout/workspace-layout/`. The role guard supplies the role; the layout reads metadata from `WORKSPACE_META`.
**Reason:** Role is the source of layout choice.
**Rejected:** Per-role layout component (drift).
**Impact:** Consistent workspace chrome.

### D-22 — Navigation integration reads from the routing registry, not vice-versa
**Decision:** Sidebar, breadcrumbs, command palette read from `core/navigation/registry/`. Routing registry **also** references the navigation registry for breadcrumb lookup. One directional data flow.
**Reason:** No circular imports; one source of nav truth.
**Rejected:** Bidirectional coupling.
**Impact:** Predictable compile order.

### D-23 — Barrel exports per area
**Decision:** Each subdirectory exports through `index.ts`. External code imports from `@/core/routing`, not deep paths.
**Reason:** Refactor-friendly.
**Rejected:** Deep imports.
**Impact:** Maintainable.

### D-24 — Testing strategy: layer-based, not route-based
**Decision:** Unit-test each guard independently. Integration-test the registry compilation. E2E-test happy paths via Playwright (out of scope for Phase 2 — captured as a recommendation).
**Reason:** Guards are pure logic; testing them in isolation is fast and meaningful.
**Rejected:** Snapshot-testing every route.
**Impact:** Fast, meaningful coverage.

---

## 6. Proposed Routing Architecture

### 6.1 Folder Organization

```
src/core/routing/
├── context.md                       this file
├── index.ts                         barrel
├── registry/
│   ├── types.ts                     RouteNode, RouteGuard, RouteMeta
│   ├── routeRegistry.ts             central route tree (lazy + meta)
│   └── helpers.ts                   getRouteByPath, matchRole, etc.
├── guards/
│   ├── AuthGuard.tsx                requires authenticated user
│   ├── GuestGuard.tsx               requires unauthenticated user
│   ├── RoleGuard.tsx                requires SpandanRole[]
│   ├── PermissionGuard.tsx          permission strings (future)
│   ├── SessionGuard.tsx             session still valid (forwarded by AuthGuard)
│   ├── MaintenanceGuard.tsx         redirects to /maintenance when enabled
│   ├── GuardComposer.tsx            renders guards[] in order
│   └── Unauthorized.tsx             not-found / unauthorized / maintenance views
├── workspaces/
│   ├── StudentWorkspace.tsx         layout-only wrapper + lazy <Outlet>
│   ├── TeacherWorkspace.tsx
│   ├── AdminWorkspace.tsx
│   ├── SharedWorkspace.tsx
│   └── WorkspaceLoader.tsx           Suspense + chunk loader
├── transitions/
│   └── RouteTransition.tsx          100ms opacity cross-fade
├── error/
│   ├── NotFound.tsx                 404 view
│   ├── ServerError.tsx              500 view
│   ├── Unauthorized.tsx             403 view
│   ├── NetworkError.tsx             offline / network failure
│   ├── SessionExpired.tsx           post-expired landing
│   └── Maintenance.tsx               static maintenance view
├── utils/
│   ├── searchParams.ts              parseSearchParams + buildSearchString
│   ├── redirectSafety.ts             allowlist for ?from=
│   ├── useTypedParams.ts            typed wrapper around useParams
│   ├── useDocumentRoute.ts           sets <title> on route change
│   └── useFocusRoute.ts             focus restoration helper
└── routes.ts                         compiled <Route> tree from registry
```

### 6.2 Route Registry

**Source of truth** — `routeRegistry.ts` is an exported array used by:
- `routes.ts` → renders `<Routes>`
- `Sidebar` (via navigation registry cross-link)
- `Breadcrumbs` (auto-generation)
- `CommandPalette` / `GlobalSearchOverlay` (jump-to actions)
- `useFocusRoute` (route metadata)

### 6.3 Workspace Routing

```
/                          → HomeRedirect (role-based)
/login                     → LoginView        (GuestGuard)
/forgot-password           → ForgotPasswordView (GuestGuard)
/otp                       → OtpView          (GuestGuard)
/unauthorized              → Unauthorized view
/404                       → NotFound
/500                       → ServerError
/maintenance               → Maintenance view

/student/*                 → StudentWorkspace  (AuthGuard + RoleGuard=[STUDENT])
  ├─ /student/home
  ├─ /student/live-session/:sessionId
  ├─ /student/analytics
  ├─ /student/leaderboard
  ├─ /student/learning-support
  ├─ /student/notifications
  └─ /student/profile

/teacher/*                 → TeacherWorkspace  (AuthGuard + RoleGuard=[TEACHER, ADMIN])
  ├─ /teacher/dashboard
  ├─ /teacher/sessions
  │   └─ /teacher/sessions/:sessionId
  ├─ /teacher/analytics
  ├─ /teacher/students
  ├─ /teacher/question-generation
  ├─ /teacher/transcript
  ├─ /teacher/live-monitoring
  ├─ /teacher/interventions
  ├─ /teacher/resources
  │   └─ /teacher/resources/history
  └─ /teacher/notifications

/admin/*                   → AdminWorkspace    (AuthGuard + RoleGuard=[ADMIN])
  ├─ /admin/dashboard
  ├─ /admin/review-queue
  │   └─ /admin/review-queue/:reviewId
  ├─ /admin/question-editor
  ├─ /admin/publish
  ├─ /admin/live-control
  ├─ /admin/question-library
  └─ /admin/evaluation-profiles

/settings                   → WorkspaceLayout role=auto + role-guarded
/help                      → WorkspaceLayout role=auto + role-guarded
```

`/teacher/*` is intentionally **shared with `/admin/*`** where Admin can view teacher analytics. Backend's gateway still enforces the real RBAC. The frontend guard accepts either role to mirror that.

### 6.4 Guard Architecture

Composition: `[MaintenanceGuard, AuthGuard, GuestGuard?, RoleGuard]` in array form. Each guard returns either its children or `<Navigate>` to a fallback.

| Guard | Responsibility | Fallback | Composes with |
|---|---|---|---|
| **MaintenanceGuard** | When `VITE_MAINTENANCE_MODE` is on, redirect all (except `/maintenance`) | `/maintenance` | Always outermost |
| **AuthGuard** | If user is null, redirect | `/login?from=<path>` | After MaintenanceGuard |
| **GuestGuard** | If user is set, redirect to workspace landing | `WORKSPACE_LANDING[user.role]` | Standalone (auth routes only) |
| **RoleGuard** | If `user.role` not in `allow`, redirect | `/unauthorized` (logged-in) or `/login` (anonymous) | After AuthGuard |
| **PermissionGuard** | Future per-route permission strings (`quiz.review`, etc.) | `/unauthorized` | After RoleGuard |
| **SessionGuard** | Token not expired; backend still accepts | Triggers `SessionExpiredDialog` (no route change) | Wrapped by AuthGuard |

### 6.5 State Ownership

| State | Owner | Consumed by |
|---|---|---|
| User / role / tokens | `modules/authentication/store/useAuthStore` | AuthGuard, RoleGuard, WorkspaceLayout |
| Layout chrome | `core/layout/hooks/useLayoutStore` | Sidebar collapse, etc. |
| Sidebar collapse persistence | `localStorage` (via Zustand `persist`) | Sidebar |
| Search recents | `localStorage` via `core/navigation/search/recentSearches.ts` | GlobalSearchOverlay |
| Navigation history (future) | Suggested: `core/routing/utils/navigationHistory.ts` | Recommended Enhancements |
| Maintenance flag | `import.meta.env.VITE_MAINTENANCE_MODE` (build-time) | MaintenanceGuard |

Routing **does not introduce its own state**. It reads from existing stores.

### 6.6 Dependency Rules

```
core/routing  →  core/design-system
             →  core/layout (LayoutChrome, SkipLink, LoadingBoundary)
             →  core/navigation (registry cross-link)
             →  core/api (indirect — for refresh-on-401)
             →  modules/authentication (store + route-guards dual-import)
             →  react, react-router-dom
             ✗  modules/teacher  ✗  modules/student  ✗  modules/admin
             ✗  any business feature
```

Modules depend on `core/routing` (they export pages; routing mounts them). Routing **never** depends on a specific module's business logic.

### 6.7 Responsibility Boundaries

| Concern | Owner |
|---|---|
| URL pattern | `core/routing/registry/routeRegistry.ts` |
| Auth / Role check | `core/routing/guards/*` |
| Layout chrome | `core/layout/*` |
| Workspace chrome | `core/layout/workspace-layout/*` |
| Page content | `modules/<role>/<feature>/pages/*` |
| Permission strings | Future: `common/permissions/*` |
| API enforcement | Backend gateway |
| Sidebar items | `core/navigation/registry/*` |

---

## 7. Implementation Plan

### Order of implementation

1. **Phase 2.1 — Foundation**: types, helpers, guards (AuthGuard, GuestGuard, RoleGuard, SessionGuard, MaintenanceGuard).
2. **Phase 2.2 — Registry**: central route tree + guards composition.
3. **Phase 2.3 — Workspaces**: lazy chunks for `/student/*`, `/teacher/*`, `/admin/*` + nested sub-routes (placeholders for unfilled pages).
4. **Phase 2.4 — Public routes**: `/login`, `/forgot-password`, `/otp`, `/unauthorized`, `/404`, `/500`, `/maintenance`.
5. **Phase 2.5 — Error & Recovery**: `<ErrorBoundary>` per workspace, `/maintenance`, session-expired dialog.
6. **Phase 2.6 — Transitions & Reset**: `<RouteTransition>` cross-fade; `<useScrollRestoration>`; focus restoration; `<useDocumentRoute>`.
7. **Phase 2.7 — Utilities**: `searchParams.ts`, `useTypedParams.ts`, `redirectSafety.ts`, `useFocusRoute.ts`, `useDocumentRoute.ts`.
8. **Phase 2.8 — Migration**: update `core/providers/App.tsx` to consume the new `routes.ts`; delete duplicate guard files in `core/layout/utils/` and `modules/authentication/route-guards/`; verify typecheck.
9. **Phase 2.9 — A11y pass**: route focus announcement; breadcrumb aria-current; skip-link target check.
10. **Phase 2.10 — Performance pass**: Suspense boundaries, chunk verification via `vite build --analyze` (advisory).

### Files to create (Phase 2)

```
src/core/routing/index.ts
src/core/routing/registry/types.ts
src/core/routing/registry/routeRegistry.ts
src/core/routing/registry/helpers.ts
src/core/routing/guards/AuthGuard.tsx
src/core/routing/guards/GuestGuard.tsx
src/core/routing/guards/RoleGuard.tsx
src/core/routing/guards/SessionGuard.tsx
src/core/routing/guards/MaintenanceGuard.tsx
src/core/routing/guards/GuardComposer.tsx
src/core/routing/workspaces/StudentWorkspace.tsx
src/core/routing/workspaces/TeacherWorkspace.tsx
src/core/routing/workspaces/AdminWorkspace.tsx
src/core/routing/workspaces/SharedWorkspace.tsx
src/core/routing/workspaces/WorkspaceLoader.tsx
src/core/routing/transitions/RouteTransition.tsx
src/core/routing/error/NotFound.tsx
src/core/routing/error/ServerError.tsx
src/core/routing/error/Unauthorized.tsx
src/core/routing/error/NetworkError.tsx
src/core/routing/error/SessionExpired.tsx
src/core/routing/error/Maintenance.tsx
src/core/routing/utils/searchParams.ts
src/core/routing/utils/redirectSafety.ts
src/core/routing/utils/useTypedParams.ts
src/core/routing/utils/useDocumentRoute.ts
src/core/routing/utils/useFocusRoute.ts
src/core/routing/routes.ts
```

### Files to modify

| File | Change |
|---|---|
| `src/core/providers/App.tsx` | Replace inline `<Routes>` with `<AppRouter />` that consumes `routes.ts` |
| `src/core/providers/Providers.tsx` | No change (BrowserRouter stays) |

### Files to remove (Phase 2)

| File | Reason |
|---|---|
| `src/core/layout/utils/RoleRouteGuard.tsx` | Duplicate — `core/routing/guards/RoleGuard.tsx` is canonical |
| `src/core/layout/utils/ProtectedRoute.tsx` | Duplicate — `core/routing/guards/AuthGuard.tsx` is canonical |
| `src/core/layout/utils/GuestRoute.tsx` | Duplicate — `core/routing/guards/GuestGuard.tsx` is canonical |
| `src/modules/authentication/route-guards/` (whole folder) | Replaced by canonical `core/routing/guards/` |

The `useRequireAuth` hook may stay in `modules/authentication/route-guards/` for backward-compat (it was already in the navigation barrel) — but a canonical version lives in `core/routing/guards/useRequireAuth.ts`. Phase 2 will verify imports and update consumers.

### Dependencies (no new third-party packages)
- `react-router-dom@6.x` — already installed
- All transitions done with CSS keyframes (Foundation tokens already in `core/design-system/`)
- No new npm installs required

### Integration Points

1. **`core/providers/App.tsx`** consumes `<AppRouter>` from `core/routing`.
2. **`core/navigation/registry/workspaceNavRegistry`** cross-references routes for breadcrumbs.
3. **`core/layout/SkipLink`** jumps to `#spandan-main-content` (already wired).
4. **`core/api/client.ts`** refresh-on-401 interceptor calls `useAuthStore.clear()` + `navigate('/login', { replace: true, state: { from: ... } })`.
5. **`core/layout/hooks/useLayoutState`** persists sidebar collapse (already wired).
6. **`modules/authentication/hooks/useLogout`** redirects to `/login` (already wired).

---

## 8. Backend Compatibility Strategy

| Backend service | Frontend impact | Action |
|---|---|---|
| **Auth Service** (8081) | JWT + role | `core/routing/guards/RoleGuard` reads `useAuthStore.user.role` |
| **Auth Service 401** | Token rejected | `core/api/client.ts` interceptor → `useAuthStore.clear()` → redirect `/login` |
| **Auth Service 423** | Account locked | Login form shows `ErrorBanner`; no route change |
| **API Gateway 403** | Forbidden | `<RoleGuard>` redirects to `/unauthorized` (logged-in) or `/login` (anon) |
| **API Gateway 404** | Resource not found | Per-feature empty-state fallback (no route change) |
| **API Gateway 5xx** | Server error | `<ErrorBoundary>` per workspace renders fallback |
| **Notification Service** (8087) | In-app notifications | Realtime consumption (out of routing scope) |
| **RTC Service** (8090) | WebSocket events | Realtime consumption (out of routing scope) |
| **`SpandanRole` enum** | `'ADMIN' \| 'TEACHER' \| 'STUDENT'` | Frontend mirrors exactly (already enforced via `useAuthStore.types.ts`) |

**Compatibility preserved** — no backend contract changes are required for Phase 2.

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| **Bundle re-splitting** changes caching | Keep workspace lazy boundaries aligned with backend service boundaries |
| **Auth state race** on hard refresh | `AuthGuard` always reads from `useAuthStore.getState()` (synchronous) |
| **Open redirect via `?from=`** | Allowlist via `redirectSafety.ts` (only same-origin paths starting with `/`) |
| **Browsers not supporting lazy import**: legacy | Modern browsers only — Spandan ships modern target |
| **Suspended boundary state lost on navigation** | Wrap error boundary inside Suspense fallback |
| **Sidebar / route registry drift** | Cross-link via `findNavItemByPath`; tested via integration |
| **Workspace chunks share code via `Avatar`, `Button`** | All live in `core/design-system/` (vendored via webpack chunk graph) |
| **Token expiration race** | `core/api/client.ts` already handles 401→refresh→retry/redirect |
| **Roles added in backend without frontend update** | `SpandanRole` union types are tight; adding a backend role is a frontend release |

---

## 10. Future Improvements

- **Type-safe search params** via Zod / Valibot schemas (when the codebase wants the dependency).
- **Nested route loaders** (React Router v6.4+) when SSR is introduced.
- **Persistent Tabs / Keep Alive Routes** via `react-router-keepalive` (third-party).
- **Suspense streaming** with `defer` for data loading.

---

## 11. Recommended Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

| ID | Enhancement | Problem | Recommendation | Benefits | Trade-offs | Impact |
|---|---|---|---|---|---|---|
| **RE-RT-1** | Route prefetching | Routes load only on click | Use `<link rel="prefetch">` on hover/focus via a Link wrapper | Faster perceived nav | Extra bandwidth | Medium |
| **RE-RT-2** | Smart redirects | Login then `/student/home` is hard-coded | `redirectAfterLogin(from, role)` resolves to nearest allowed route | Friendlier login | Edge cases for nested roles | Medium |
| **RE-RT-3** | Navigation history | Repeat visits need manual bookmarks | Keep last-20 routes in `localStorage`; expose "recent" in workspace | Repeat-traffic UX | Privacy | Medium |
| **RE-RT-4** | Workspace bookmarks | Power users want quick access | Star icon next to nav items, surfaced in a "Pinned" rail | Productivity | Sync across devices | Medium |
| **RE-RT-5** | Feature-flag routing | New features need server-side toggle | `flagRoutesFromConfig()` reads `/api/v1/config/features` | Decouple rollout | One round trip | High |
| **RE-RT-6** | Route analytics | No data on route popularity | `onRouteChange` pushes to `/api/v1/analytics/routes` (or batched) | Data for design | Cost | Medium |
| **RE-RT-7** | Route transition animations | Currently instant | `<RouteTransition>` cross-fade | Polished feel | Reduced-motion respect needed | Low |
| **RE-RT-8** | History-aware breadcrumbs | Breadcrumbs are path-based | Show "where I came from" on hover | Contextual UX | Privacy concerns | Low |
| **RE-RT-9** | Per-workspace error sink | Different errors per role | Toast sink + role-specific message catalog | Clearer recovery | More strings to manage | Medium |
| **RE-RT-10** | Suspense on hover | Cold load is jarring | Prefetch chunk on `<Link onMouseEnter>` | Instant feel | Bandwidth | High |

---

## 12. Validation Checklist (criteria for Phase 3)

- ✓ Frontend architecture respected (`core/routing/` lives under `src/core/`)
- ✓ Folder structure respected
- ✓ Routing remains platform infrastructure (zero business logic in guards/registry)
- ✓ No business logic introduced (correct streak, evaluation profiles, etc. are not referenced)
- ✓ Backend compatibility preserved (no API contracts, roles, JWT shape changes)
- ✓ Workspace isolation maintained (Student/Teacher/Admin wildcards)
- ✓ Authentication architecture preserved (`useAuthStore` is the source)
- ✓ Authorization respected (frontend ≠ security; backend gateway is authority)
- ✓ Accessibility considered (skip-link, focus-on-route-change, aria-current)
- ✓ Responsive behavior maintained (routes work the same on every viewport; layouts adapt)
- ✓ No duplicate routing logic (single registry; one set of guards)
- ✓ No architectural violations (no module files referenced from `core/routing/`)

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
