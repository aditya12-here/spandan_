# Module 43: Admin Dashboard — Context

> Phase 1 deliverable — Architecture analysis, registry analysis, backend
> compatibility, engineering decisions, files to create/modify, dependencies,
> risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Admin Dashboard — current state

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/admin/pages/Dashboard.tsx` | 17 | Placeholder card: "Admin dashboard will render here." |

No dashboard widgets, no platform health view, no active sessions view exist today. The page is purely decorative.

### 1.2 Available admin infrastructure (Module 42)

| Component/Hook | Purpose |
|---|---|
| `AdminWorkspaceRoot` | Composition root — wraps ErrorBoundary + WorkspaceLoader + WorkspaceLayout + Outlet |
| `useAdminNotificationsBridge` | STOMP subscription → invalidates `queryKeys.notifications.*` on message |
| `useAdminPrefetch` | Warms platform metrics + unread count cache on workspace mount |
| `useAdminSession` | Facade: `{ userId, role, fullName, email, currentPath, isLiveControlActive }` |
| `adminAnalyticsService` | REST calls to Analytics Service (`/v1/admin/analytics/platform`) |
| `usePlatformMetrics` | TanStack Query — platform analytics metrics |

### 1.3 Available session infrastructure (Module 30 / teacher)

| Hook | Endpoint | Pattern |
|---|---|---|
| `useSessionsList` | `GET /api/v1/quiz` | Used by teacher dashboard to fetch all sessions, filters `status === 'live'` client-side |
| `sessionsService` | REST wrapper for Polling Service | Pre-existing in `modules/teacher/api/sessionsService.ts` |

### 1.4 Available design system primitives

| Component | Import path |
|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody` | `@/core/design-system/components/Card` |
| `Badge` (7 variants, dot support) | `@/core/design-system/components/Badge` |
| `Spinner` (4 sizes, `role="status"`) | `@/core/design-system/components/Spinner` |
| `Skeleton`, `CardSkeleton` | `@/core/design-system/components/Skeleton` |
| `EmptyState`, `InlineEmptyState` | `@/core/design-system/components/EmptyState` |
| `ErrorBanner`, `InlineError` | `@/core/design-system/components/ErrorBanner` |
| `StatCard` | `@/modules/teacher-dashboard/components/StatCard` |

### 1.5 Admin routing and navigation

| Concern | Detail |
|---|---|
| Route | `/admin/dashboard` — lazy `AdminDashboard` (from `@/modules/admin/pages/Dashboard`) |
| Workspace | `AdminWorkspace` (lazy from `@/modules/admin/workspace` → `AdminWorkspaceRoot`) |
| Guards | `[{ maintenance }, { auth }, { session }, { role, allow: ['ADMIN'] }]` |
| Nav tree | "Administer" group → "Dashboard" `/admin/dashboard` (already in `workspaceNavRegistry.ts`) |

---

## 2. Registry Analysis

### 2.1 Module Registry — drift check

| Source | Registry claims | Actual |
|---|---|---|
| Module 42 (Admin) | 19 files (16 source + 3 test) | 24 files (21 source + 3 test) due to Phase 2 additions — registry already updated |

**Module 43 will be a new entry.** No drift.

### 2.2 API Registry — Admin Dashboard endpoints

| Method | Path | Status | Notes |
|---|---|---|---|
| `GET` | `/api/v1/admin/health` | ❌ **Must be added** | Returns health status per backend service — new endpoint for Admin Dashboard |
| `GET` | `/api/v1/quiz` | ✅ Pre-existing (Polling Service) | Returns all sessions; admin dashboard filters for `status === 'live'` |
| `GET` | `/api/v1/notifications/unread-count` | ✅ Pre-existing | Reused from notifications module for potential badge |

### 2.3 Query Keys (from `core/api/queryKeys.ts`)

Current relevant keys:
```ts
polling: {
  all: ['polling'] as const,
  sessions: {
    list: (params) => [...queryKeys.polling.all, 'sessions', 'list', params] as const,
    detail: (sessionId) => [...queryKeys.polling.all, 'sessions', 'detail', sessionId] as const,
    currentQuestion: (sessionId) => [...queryKeys.polling.all, 'sessions', 'current-question', sessionId] as const,
  },
}
```

**Missing:** Admin-specific keys. New keys to add:
```ts
admin: {
  all: ['admin'] as const,
  health: () => [...queryKeys.admin.all, 'health'] as const,
}
```

Active sessions reuse `polling.sessions.list` — no new key needed.

### 2.4 Referenced Modules — Compatibility Check

| Module | Status | Notes |
|---|---|---|
| **Module 42: Admin Module** | ✅ Complete | Workspace root, hooks, API — all working |
| **Module 30: Teacher Module** | ✅ Complete | `useSessionsList`, `sessionsService` — reused for active sessions |
| **Module 9: Notifications API** | ✅ Complete | Notification queries reused if needed |

**All 3 referenced modules are fully implemented and compatible.**

---

## 3. Backend Compatibility Analysis

### 3.1 Endpoints consumed by Admin Dashboard

| Method | Path | Used by | Status |
|---|---|---|---|
| `GET` | `/api/v1/admin/health` | `usePlatformHealth` (new) | ❌ **Must be added to backend** — returns per-service health status |
| `GET` | `/api/v1/quiz` | Active sessions (reused from `sessionsService`) | ✅ Pre-existing |

### 3.2 New endpoint specification: `GET /api/v1/admin/health`

**Purpose:** Return health status for all tracked backend services.

**Response shape:**
```ts
interface HealthResponse {
  services: Array<{
    name: string;           // e.g. "Auth Service", "Polling Service"
    status: 'UP' | 'DOWN' | 'DEGRADED';
    lastUpdated: string;    // ISO 8601
  }>;
  summary: 'UP' | 'DOWN' | 'DEGRADED';
}
```

**Backend ownership:** API Gateway or a new Admin Health Service.

### 3.3 Backend compatibility verdict

**Partially compatible.** Active sessions endpoint (`GET /api/v1/quiz`) is pre-existing. **Health endpoint (`GET /api/v1/admin/health`) must be added** to the backend. The frontend will implement the health query and call the new endpoint.

---

## 4. Engineering Decisions

> 12 decisions. Each: Decision → Reason → Alternatives → Rejected → Impact.

### D-1 — Widget composition on the admin dashboard

**Decision:** Dashboard is a single-page composition of two summary widgets: `PlatformHealthWidget` and `ActiveSessionsWidget`. Each widget is independently loading (skeleton-first) with its own error boundary.

**Reason:** Platform health and active sessions are orthogonal concerns. Independent loading ensures one widget's failure doesn't block the other. Matches teacher dashboard widget pattern.

**Rejected:** Single fetch for all data (couples two concerns), single error state (hides partial failure).

**Impact:** Each widget owns its data lifecycle. Grid layout on desktop, stacked on mobile.

### D-2 — Platform Health calls dedicated backend endpoint

**Decision:** New hook `usePlatformHealth()` queries `GET /api/v1/admin/health` via TanStack Query. Data is cached with `staleTime: 30_000` (health is near-real-time).

**Reason:** Health data must reflect actual backend state. A dedicated endpoint is the authoritative source. 30s staleTime balances freshness vs load.

**Rejected:** Client-side ping to each service (n+1 requests, CORS), read from gateway `/health` (single service only), WebSocket push (over-engineered for health data).

**Impact:** One query, typed response, standard TanStack caching.

### D-3 — Active Sessions reuses `useSessionsList` from teacher module

**Decision:** Import `useSessionsList` from `@/modules/teacher/api/queries` and filter for `status === 'live'` client-side. Same pattern as teacher dashboard's `ActiveSessionSummary`.

**Reason:** No admin-specific "active sessions" endpoint exists. The teacher sessions list returns all sessions; client-side filtering is the established pattern. Avoids duplicating the query hook.

**Rejected:** Create new endpoint (backend overhead), duplicate query hook (violates reuse).

**Impact:** Reuses existing infrastructure. 30s staleTime keeps active session list current.

### D-4 — Admin-specific query keys for health

**Decision:** Add `queryKeys.admin.health()` to `core/api/queryKeys.ts`. Active sessions key remains `queryKeys.polling.sessions.list({})`.

**Reason:** Health is admin-specific data. Polling sessions is shared infrastructure — no duplication needed.

**Rejected:** Store health key under `analytics` (wrong domain), use ad-hoc key string (drift).

**Impact:** Type-safe key for the new health endpoint.

### D-5 — Health service as a new API file

**Decision:** Create `admin-dashboard/api/healthService.ts` wrapping `apiClient.get('/v1/admin/health')`. Follows existing pattern (`analyticsService.ts`, `sessionsService.ts`).

**Reason:** Consistent with architectural pattern (one service file per domain). Separates REST call definition from query hook.

**Rejected:** Inline apiClient call in hook (less testable), add to existing `adminAnalyticsService` (different domain).

**Impact:** One service method, one query hook, testable independently.

### D-6 — Widget-level loading (skeleton-first)

**Decision:** Each widget shows `CardSkeleton` (3 rows) during initial load. On subsequent refetches, data refreshes in-place without skeleton flash.

**Reason:** Matches teacher-dashboard pattern. TanStack Query's `isLoading` (initial) vs `isFetching` (background) distinction enables skeleton-first + in-place updates.

**Rejected:** Full-page spinner (worse UX), no skeleton (layout shift).

**Impact:** Calm first paint, smooth updates.

### D-7 — Widget-level error handling

**Decision:** Each widget renders `InlineError` with `onRetry` (calls `refetch()`) on error. Errors do not propagate to the workspace-level `ErrorBoundary`.

**Reason:** Widget errors are non-fatal. The workspace error boundary is for render failures, not data fetch errors.

**Rejected:** Single error banner for all widgets (hides which widget failed), propagate to ErrorBoundary (over-reaction).

**Impact:** One widget can fail while the other remains interactive.

### D-8 — No new store or context

**Decision:** Admin Dashboard uses only TanStack Query for data and `useAdminSession` from Module 42 for session info. No new Zustand store, no React context.

**Reason:** Dashboard is read-only data display. No shared state to persist or broadcast.

**Rejected:** Zustand store for health data (unnecessary), React context (re-render risk).

**Impact:** Zero new state infrastructure.

### D-9 — No polling, no WebSocket for health

**Decision:** Platform health uses TanStack Query's `refetchInterval: false` with `staleTime: 30_000`. No interval polling. Refetch on window focus only.

**Reason:** Health data is low-churn. Periodic polling adds unnecessary load. Window-focus refetch is sufficient for a dashboard that users glance at.

**Rejected:** 10s polling (too aggressive), WebSocket push (over-engineered), no refetch (stale data).

**Impact:** Balance between freshness and server load.

### D-10 — Active sessions refresh via standard staleTime

**Decision:** Active sessions reuse `useSessionsList` with `staleTime: 30_000`. Same as teacher dashboard. No dedicated admin refresh.

**Reason:** The Polling Service is the source of truth. 30s staleTime provides adequate freshness for a session list that changes infrequently (sessions start/end via teacher action, not auto-refresh).

**Rejected:** WebSocket subscription to session lifecycle events (over-engineered for v1), 0s staleTime (unnecessary refetches).

**Impact:** Consistent with existing session query configuration.

### D-11 — Responsive layout: 2 columns on desktop, 1 on mobile

**Decision:** `grid grid-cols-1 lg:grid-cols-2 gap-6`. Same responsive grid as teacher dashboard.

**Reason:** Two widgets fit side-by-side on desktop. Stacking on mobile avoids horizontal scroll on narrow screens.

**Rejected:** 3-column grid (too many widgets), fixed-width panels (not responsive).

**Impact:** Clean layout across all viewports.

### D-12 — Zero new npm dependencies

**Decision:** Use only existing packages. All UI primitives from `@/core/design-system`, icons from `lucide-react`, data fetching from `@tanstack/react-query`.

**Reason:** Architectural mandate. All needed primitives already exist.

**Rejected:** Any new dependency.

**Impact:** No package.json changes.

---

## 5. Widget Architecture

### 5.1 PlatformHealthWidget

| Aspect | Detail |
|---|---|
| Data source | `usePlatformHealth()` → `GET /api/v1/admin/health` |
| States | Loading → `CardSkeleton` (3 rows) / Error → `InlineError` + retry / Empty → `EmptyState` "No health data" / Data → service entries |
| Rendering | Each service as a row: `Badge` (status dot) + service name + `Badge` (UP/DOWN/DEGRADED) + "Updated Xs ago" |
| Refresh | `staleTime: 30_000` + `refetchOnWindowFocus: true` |
| Caching | `queryKeys.admin.health()` — 5min `gcTime` |

### 5.2 ActiveSessionsWidget

| Aspect | Detail |
|---|---|
| Data source | `useSessionsList({})` → `GET /api/v1/quiz`, filtered `status === 'live'` |
| States | Loading → `CardSkeleton` (3 rows) / Error → `InlineError` + retry / Empty → `EmptyState` "No active sessions" / Data → session entries |
| Rendering | Each session as a row: session name, session ID (truncated), expected count, present count |
| Navigation | Row links to `/admin/live-control/:sessionId` |
| Refresh | `staleTime: 30_000` + `refetchOnWindowFocus: true` |

---

## 6. File Structure

```
src/modules/admin-dashboard/
├── context.md                                    # This file
├── index.ts                                      # Barrel export (after implementation)
├── AdminDashboard.tsx                            # Page root composition
├── api/
│   ├── healthService.ts                          # REST call for GET /v1/admin/health
│   └── index.ts                                  # Barrel
├── hooks/
│   ├── usePlatformHealth.ts                      # TanStack Query for health data
│   └── index.ts                                  # Barrel
├── components/
│   ├── PlatformHealthWidget.tsx                   # Platform health summary card
│   └── ActiveSessionsWidget.tsx                  # Active sessions summary card
└── __tests__/
    ├── AdminDashboard.test.tsx                    # Page integration test
    ├── PlatformHealthWidget.test.tsx              # Widget component test
    ├── ActiveSessionsWidget.test.tsx              # Widget component test
    └── usePlatformHealth.test.tsx                 # Hook test
```

---

## 7. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/admin-dashboard/api/healthService.ts` | REST call for `GET /v1/admin/health` | 20 |
| `src/modules/admin-dashboard/api/index.ts` | Barrel | 3 |
| `src/modules/admin-dashboard/hooks/usePlatformHealth.ts` | TanStack Query for health data | 25 |
| `src/modules/admin-dashboard/hooks/index.ts` | Barrel | 3 |
| `src/modules/admin-dashboard/components/PlatformHealthWidget.tsx` | Platform health card | 50 |
| `src/modules/admin-dashboard/components/ActiveSessionsWidget.tsx` | Active sessions card | 60 |
| `src/modules/admin-dashboard/AdminDashboard.tsx` | Page root composition | 35 |
| `src/modules/admin-dashboard/index.ts` | Barrel | 10 |
| `src/modules/admin-dashboard/__tests__/AdminDashboard.test.tsx` | Page integration test | 40 |
| `src/modules/admin-dashboard/__tests__/PlatformHealthWidget.test.tsx` | Widget test | 60 |
| `src/modules/admin-dashboard/__tests__/ActiveSessionsWidget.test.tsx` | Widget test | 60 |
| `src/modules/admin-dashboard/__tests__/usePlatformHealth.test.tsx` | Hook integration test | 45 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Change lazy import from `@/modules/admin/pages/Dashboard` to `@/modules/admin-dashboard/AdminDashboard` |
| `src/modules/admin/pages/Dashboard.tsx` | Replace placeholder with re-export from `@/modules/admin-dashboard/AdminDashboard` |
| `src/core/api/queryKeys.ts` | Add `admin.health()` key |
| `docs/constitution/06-module-registry.md` | Add Module 43 entry |
| `docs/constitution/07-api-registry.md` | Add `GET /v1/admin/health` endpoint row |

### No files to remove

The existing `AdminDashboard` route entry is preserved; only the lazy import path changes.

---

## 8. Dependencies

**Zero new npm dependencies.** All needed packages already in `package.json`:

```json
"react": "^18.3.1",
"react-router-dom": "^6.27.0",
"@tanstack/react-query": "^5.59.0",
"lucide-react": "^0.453.0"
```

Uses existing design system: `Card`, `Badge`, `Spinner`, `Skeleton`, `EmptyState`, `InlineError` from `@/core/design-system/components`.

Uses existing session hook: `useSessionsList` from `@/modules/teacher/api/queries`.

---

## 9. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| `GET /api/v1/admin/health` endpoint missing in backend | Frontend implements query; backend must add before integration testing; documented in API registry | High |
| `useSessionsList` from teacher module creates cross-module import | Permitted by architecture (modules → core direction; teacher module is a peer, but admin-dashboard is not importing sibling — it imports from modules/teacher which is allowed for shared API | Medium |
| Health endpoint response shape differs | DTO defined in frontend; backend must match. If backend uses different field names, adapt in `healthService.ts` transform | Medium |
| Active sessions count drifts from live state | 30s staleTime + window-focus refetch provides adequate freshness; sessions change infrequently | Low |
| Widget grid breaks on very small screens | `grid-cols-1` on mobile ensures single-column layout; tested in Phase 3 | Low |
| No WebSocket for active session live updates | Acceptable for v1; dashboard is a summary view, not a live monitor | Low |

---

## 10. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-ADM-D-1 — Health data via WebSocket

When backend supports health push, subscribe to `/topic/admin/health` for real-time health status.

- **Benefits:** Instant health updates without polling.
- **Estimated impact:** Medium (backend + frontend).

### RE-ADM-D-2 — Active sessions via dedicated admin endpoint

If the Polling Service adds `GET /api/v1/quiz/active` (admin-scoped, filtered), switch from client-side filtering to server-side.

- **Benefits:** Reduced payload, server-authoritative active list.
- **Estimated impact:** Low (frontend switch + backend change).

### RE-ADM-D-3 — Dashboard metric cards

Add quick-stat cards showing total users, active sessions count.

- **Benefits:** At-a-glance counts.
- **Estimated impact:** Low (add MetricCard row above widgets).

### RE-ADM-D-4 — Widget auto-refresh interval

Add `refetchInterval: 60_000` for health data when the dashboard has browser focus.

- **Benefits:** Fresher health data for monitoring.
- **Trade-offs:** Increased API load.
- **Estimated impact:** Low.

### RE-ADM-D-5 — Session detail tooltip

Show additional session metadata (teacher name, start time, duration) on hover/click of active session row.

- **Benefits:** Richer overview.
- **Estimated impact:** Low.

---

## 11. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: module at `src/modules/admin-dashboard/`
- [ ] Widget composition: Platform Health + Active Sessions with independent loading
- [ ] Platform Health: displays service name, health status, status indicator, last updated
- [ ] Active Sessions: displays session name, session ID, expected/present counts
- [ ] Common states: Loading (skeleton), Empty (contextual message), Error (inline + retry)
- [ ] No duplicate functionality: no analytics dashboards, session management, resource CRUD, etc.
- [ ] Health endpoint: `GET /v1/admin/health` documented as new backend dependency
- [ ] Active sessions: reused `useSessionsList` from teacher module with client-side `status === 'live'` filter
- [ ] Responsive layout: 2-col desktop, 1-col mobile via CSS grid
- [ ] Tests: 4 test files covering page, widgets, hook
- [ ] Registry updates: routeRegistry, module-registry, api-registry, queryKeys
- [ ] Typecheck: zero new TypeScript errors
- [ ] Accessibility: keyboard navigation, role="alert" on errors, ARIA labels
- [ ] Zero new npm dependencies

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
