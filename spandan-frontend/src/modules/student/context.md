# Spandan Frontend — Student Module (Context)

> Phase 1 deliverable — existing frontend analysis, existing
> architecture analysis, student workspace analysis, backend
> compatibility analysis, implementation strategy, engineering
> decisions, workspace initialization strategy, shared state strategy,
> provider composition strategy, data loading strategy, files to
> create, files to modify, dependencies, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Student module — current state

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/student/api/analyticsService.ts` | 57 | `studentAnalyticsService`: `metrics()`, `leaderboard()`, `historical()` over `/v1/analytics/students/{id}/metrics`, `/v1/analytics/leaderboard`, `/v1/analytics/historical` |
| `src/modules/student/api/queries.ts` | 32 | `useStudentMetrics()`, `useLeaderboard()` — TanStack Query wrappers keyed by `queryKeys.analytics.*` |
| `src/modules/student/api/index.ts` | 4 | Public surface re-export |
| `src/modules/student/pages/Home.tsx` | 17 | Placeholder card with "Welcome back" copy |
| `src/modules/student/pages/LiveSession.tsx` | 17 | Placeholder card |
| `src/modules/student/pages/Analytics.tsx` | 17 | Placeholder card |
| `src/modules/student/pages/Leaderboard.tsx` | 17 | Placeholder card |
| `src/modules/student/pages/LearningSupport.tsx` | 17 | Placeholder card |
| `src/modules/student/pages/Notifications.tsx` | 17 | Placeholder card |
| `src/modules/student/pages/Profile.tsx` | 17 | Placeholder card |
| `src/modules/student/workspace/index.ts` | 3 | Re-export of `StudentWorkspace` from `@/core/routing` |

**All seven feature pages are present-card placeholders** — the student routes are already wired and reachable. There is no shared state at the student module level today; each page fetches independently through its own hook.

### 1.2 Student workspace root

`src/core/routing/workspaces/StudentWorkspace.tsx` is the root wrapper for `/student/*`:

```tsx
<ErrorBoundary>
  <WorkspaceLoader>
    <WorkspaceLayout role="STUDENT" title="Student">
      <Outlet />
    </WorkspaceLayout>
  </WorkspaceLoader>
</ErrorBoundary>
```

Composes Suspense (WorkspaceLoader), error boundary, role-scoped layout, and child outlet. **No student-specific providers, no preload logic, no shared state** — just the generic role wrapper.

### 1.3 Routing wiring

`src/core/routing/registry/routeRegistry.ts` registers the student subtree at `/student` with these children:

| Path | Element | Title | Icon |
|---|---|---|---|
| `/student/home` | lazy `StudentHome` | Home | Home |
| `/student/live-session/:sessionId` | lazy `StudentLiveSession` | Live Session | Activity |
| `/student/analytics` | lazy `StudentAnalytics` | My Analytics | BarChart3 |
| `/student/leaderboard` | lazy `StudentLeaderboard` | Leaderboard | Award |
| `/student/learning-support` | lazy `StudentLearningSupport` | Learning Support | BookOpen |
| `/student/notifications` | lazy `StudentNotifications` | Notifications | Bell |
| `/student/profile` | lazy `StudentProfile` | Profile | Settings |

Guards: `[{ kind: 'maintenance' }, { kind: 'auth' }, { kind: 'session' }, { kind: 'role', allow: ['STUDENT'] }]`. The student module owns none of these.

### 1.4 Navigation wiring

`src/core/navigation/registry/workspaceNavRegistry.ts` already defines the student nav tree (id `STUDENT`):

```ts
groups: [
  { id: 'student-main', title: 'Learn', defaultOpen: true, items: [home, live, analytics, leaderboard, learning-support] },
  { id: 'student-account', title: 'Account', items: [notifications, profile] },
]
```

The Sidebar reads from this registry. The student module does not own the sidebar item definitions.

### 1.5 Existing student-related providers (top-level)

`src/core/providers/Providers.tsx` composes (outermost to innermost):

```
ErrorBoundary → Suspense → Theme → Localization → AppConfig
  → QueryClient → Accessibility → BrowserRouter
  → RealtimeProvider → NotificationProvider
```

`RealtimeProvider` and `NotificationProvider` are app-wide, not student-specific. The student module does not currently add any workspace-scoped providers.

### 1.6 Existing student-related state

| State | Owner | Student usage |
|---|---|---|
| Auth (user, tokens) | `useAuthStore` (Zustand persisted) | source of `userId`, `role=STUDENT`, `accessToken` |
| UI toasts / modals | `useUiStore` | student pages may push toasts (e.g. "session ended") |
| Layout (sidebar collapse, search open) | `useLayoutStore` | applies to all roles |
| WebSocket connection | `useWebSocketStore` | app-wide; student subscribes via `useStompTopic` |
| Analytics cache | TanStack Query (keyed by `queryKeys.analytics.*`) | student reads via `useStudentMetrics` / `useLeaderboard` |
| Notifications cache | TanStack Query (keyed by `queryKeys.notifications.*`) | shared by all roles |

**No student-scoped state exists today.** All student data is fetched per-page.

---

## 2. Existing Architecture Analysis

### 2.1 Fixed decisions (mandatory, not subject to agent discretion)

Per the approved contexts:

- Folder structure `src/{common,core,modules}/` — student module lives at `src/modules/student/`.
- Backend-driven authentication — `useAuthStore` is the only source of session.
- Routing architecture — central `routeRegistry` + per-workspace `Workspace` component + lazy chunks.
- Navigation architecture — central `workspaceNavRegistry` + per-role items.
- State architecture — Zustand + persist middleware; single source of truth per fact.
- API architecture — `apiClient` is the only Axios instance; refresh-on-401 interceptor.
- Design System — `core/design-system/components/*` reused.
- Student workspace responsibilities — own navigation/state/init, never own auth or business logic.
- Three-phase workflow — context.md, then implementation, then validation-report.md.

### 2.2 What the student module already owns

| Concern | Status | Notes |
|---|---|---|
| 7 placeholder pages (Home, LiveSession, Analytics, Leaderboard, LearningSupport, Notifications, Profile) | ✅ Exists | All route-resolvable; no business logic yet |
| `useStudentMetrics`, `useLeaderboard` (TanStack Query) | ✅ Exists | Backed by `studentAnalyticsService` over `/v1/analytics/...` |
| `studentAnalyticsService` (axios wrapper) | ✅ Exists | Normalizes `ApiError` |
| Student route entry in `routeRegistry` | ✅ Exists | Lazy chunk |
| Student nav tree in `workspaceNavRegistry` | ✅ Exists | Sidebar reads from it |
| `StudentWorkspace` (root component) | ✅ Exists | Lives in `core/routing/workspaces/` |

### 2.3 What the student module does NOT own

- **Authentication** — owned by the auth module.
- **Authorization** — gateway is the source of truth.
- **Backend business logic** — analytics calculations, notification generation live on backend.
- **The shared providers tree** — `Providers.tsx` is the only nesting file.

---

## 3. Student Workspace Analysis

### 3.1 Today's flow

1. User logs in → `useAuthStore` updated → redirect to `WORKSPACE_LANDING[STUDENT] = '/student/home'`.
2. `<StudentWorkspace>` renders → `<WorkspaceLayout role="STUDENT" title="Student">` wraps `<Outlet>`.
3. Route matches `/student/home` → `<StudentHome>` renders.
4. Sidebar reads from `workspaceNavRegistry.STUDENT` and shows the 7 student items.
5. Header shows avatar, notifications, profile menu — all app-wide.
6. Notifications count comes from `useUnreadCount()` which calls `/v1/notifications/unread-count`.
7. WebSocket connection is bootstrapped by `<RealtimeProvider>` (app-wide) at login.

**No student-specific initialization happens between auth and the first page render.** Each student page fetches its own data on mount.

### 3.2 Gaps

1. **No student-scoped shared state.** Pages that conceptually need the student id (Home, Profile) all re-derive it from `useAuthStore.user.userId`. If a future feature requires prefetching the student profile (name, avatar URL, cohort, etc.) once per workspace mount, there's no current place to put it.
2. **No student data preloading.** The user lands on `/student/home` and the home page fires its own queries. A 100-200ms window of "loading" is visible every navigation.
3. **No student notifications initialization.** Notifications count badge uses `useUnreadCount`, but there's no "subscribe to live notification events on student workspace mount" — STOMP is up but not wired to invalidate the badge.
4. **No workspace-scoped providers.** All providers are app-wide. There's no place for student-specific context (e.g. active live session id, current classroom id).
5. **No reconnection refresh.** When the WebSocket reconnects, no student data is re-fetched.
6. **No workspace-level error UI.** If student data load fails, only the page's own `<ErrorBoundary>` shows an error; there's no workspace-wide recovery affordance.

---

## 4. Backend Compatibility Analysis

### 4.1 Endpoints used by the student module

Per the existing `studentAnalyticsService` and `notificationsService`:

| Method | Path | Used by | Notes |
|---|---|---|---|
| GET | `/v1/analytics/students/{id}/metrics` | `useStudentMetrics` | Returns `StudentMetricsDTO` |
| GET | `/v1/analytics/leaderboard` | `useLeaderboard` | Cursor pagination |
| GET | `/v1/analytics/historical?studentId=&from=&to=` | (not yet wired from student module) | Future |
| GET | `/v1/notifications` | `useNotifications` | Cursor pagination |
| GET | `/v1/notifications/unread-count` | `useUnreadCount` | Used by badge |
| PATCH | `/v1/notifications/{id}/read` | `useMarkReadMutation` | (not yet used by student module) |
| POST | `/v1/notifications/mark-all-read` | `useMarkAllReadMutation` | (not yet used by student module) |

### 4.2 Backend compatibility verdict

**Fully compatible.** All endpoints used by the student module are correctly wrapped. No backend contract changes are required.

---

## 5. Engineering Decisions

### 5.1 Workspace initialization — done by `StudentWorkspace` already

**Decision: keep `StudentWorkspace` as the single composition root for `/student/*`.**

The existing composition (`<ErrorBoundary><WorkspaceLoader><WorkspaceLayout role="STUDENT"><Outlet /></WorkspaceLayout></WorkspaceLoader></ErrorBoundary>`) is the right shape. Phase 2 does not change it.

| Alternative | Considered | Rejected because |
|---|---|---|
| Move `StudentWorkspace` to `src/modules/student/StudentWorkspace.tsx` | considered | Breaks `routeRegistry` lazy import; `core/routing/workspaces/` is the architectural location |
| Add new provider layer between `WorkspaceLayout` and `<Outlet />` | considered | Workspace-scoped providers are not in the approved architecture; deferred to v2 if real cross-page state emerges |

**Why:** Workspace-scoped providers are not in the approved architecture. The student module's job is to compose the existing infrastructure (TanStack Query, WebSocket, Notification) — which is already done in `core/providers/Providers.tsx`. No new provider layer.

### 5.2 Shared state — student-specific, opt-in, minimal

**Decision: introduce a `useStudentSession()` hook that exposes the student id, the current page, and a derived "is live session active" flag. Backed by the existing `useAuthStore` and `useLocation()`. No new store, no persistence.**

| Alternative | Considered | Rejected because |
|---|---|---|
| New `useStudentStore` (Zustand) | considered | The data the student module would store is derivable from `useAuthStore` + `useLocation()`; a new store creates a second source of truth and a new lifecycle concern (persistence, hydration) |
| React Context for student | considered | Context causes re-render storms; selectors don't help; same as before |
| Module-level singleton | considered | Couples the module to a side effect at import time; breaks tests |

**Why:** Every piece of state the student pages need is already a derived value:
- Student id → `useAuthStore.user.userId`
- Current page → `useLocation().pathname`
- WebSocket status → `useRealtimeConnection()`
- Auth role → `useAuthStore.user.role`

A `useStudentSession()` hook is a thin facade that re-exports these with a stable, typed surface for student pages. **It does not introduce new state.** It centralizes the "what is the student session" concept for future student-specific queries.

### 5.3 Data preloading — `queryClient.prefetchQuery` on workspace mount

**Decision: prefetch the student dashboard summary (analytics metrics + unread count + leaderboard) on `StudentWorkspace` mount, after auth and session are ready.**

| Alternative | Considered | Rejected because |
|---|---|---|
| No preloading | rejected | First paint shows skeleton; user pays a 100-200ms wait on every navigation |
| Server-side prefetch via router loader (RR6.4+) | considered | Architecture uses RR6 standard; loaders would require upgrade |
| Aggressive prefetch (every student page) | considered | Wastes bandwidth; analytics queries are heavy |

**Why:** `StudentWorkspace` knows the user just arrived. Prefetching the two most-likely next views (analytics and leaderboard) hides a perceived-loading round trip. The home page itself still does its own fetch; the prefetch is a warm cache for the next navigation.

### 5.4 Cache strategy — TanStack Query (existing), no change

**Decision: the student module does not introduce a new caching layer.** All student data flows through TanStack Query, which is already configured at `core/state/queryClient.ts`.

`staleTime: 30_000` (default) covers the common case of re-entering a page within 30 s. `gcTime: 5 * 60_000` (default) covers a 5-minute session break.

| Concern | Strategy | Why |
|---|---|---|
| Student metrics | `staleTime: 30_000` (default) | Fresh for typical session |
| Leaderboard | `staleTime: 10_000` (existing) | High churn, needs fresher data |
| Notifications list | `staleTime: 60_000` (existing) | List is slow-changing |
| Unread count | `staleTime: 30_000` (existing) | Badges need fresh data |
| STOMP invalidation | `queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all })` on `'notifications.new'` event | Invalidate on push, not on a timer |

### 5.5 Notification integration — STOMP wiring on workspace mount

**Decision: subscribe to `/user/{userId}/queue/notifications` and `/topic/.../student/...` on `StudentWorkspace` mount; unsubscribe on unmount. Invalidate `queryKeys.notifications.*` on every event.**

| Alternative | Considered | Rejected because |
|---|---|---|
| Subscribe at app level (`RealtimeProvider`) | considered | "All notifications" is too broad; student gets only student-relevant events |
| Subscribe at the badge component | rejected | Subscription per page; risks multiple subscriptions + leaks |
| No subscription; rely on polling | rejected | Defeats realtime |

**Why:** Notifications are workspace-scoped data — the student workspace is the right subscription boundary. The hook lives in the student module because student is the only role that gets the full notification stream (teacher gets teacher-relevant; admin gets admin-relevant). Notification events that touch a student's data (e.g. "your submission was graded") invalidate the student-specific query keys.

### 5.6 Lazy loading — already correct

**Decision: do not change existing lazy strategy.** Each student page is already a separate Vite chunk via the `routeRegistry`. Phase 2 does not change the loader strategy.

### 5.7 Error handling — workspace-level `ErrorFallback`

**Decision: introduce `<StudentWorkspaceErrorFallback>` that renders inside the existing `<ErrorBoundary>`. Reusable across all student pages.**

| Alternative | Considered | Rejected because |
|---|---|---|
| Page-level error UI | already in place | Doesn't help when a page-level boundary is missing or the failure is in a shared component |
| App-level `ErrorBoundaryProvider` | already in place | Too coarse — one error takes down the whole app |

**Why:** A workspace-scoped fallback gives the user a "this student page failed" message with a "try again" button and a "back to dashboard" link. The error doesn't propagate to the app shell.

### 5.8 Auth context — read-only, no duplication

**Decision: the student module never re-reads the access token. It calls `useRealtimeConnection()` (which already uses the token internally) and `useUnreadCount()` (which uses the shared `apiClient`).**

| Alternative | Considered | Rejected because |
|---|---|---|
| Read the token directly | rejected | Bypasses the refresh-on-401 interceptor; bypasses the WebSocket auth integration |

**Why:** The auth module owns the token. Every other module consumes auth via shared hooks. Same pattern as the rest of the codebase.

### 5.9 Backend compatibility — surface only what exists

**Decision: the student module does NOT add new endpoints.** It uses only the four existing endpoints listed in §4.1. If the backend adds new endpoints, the student module will adopt them in a follow-up.

---

## 6. Workspace Initialization Strategy

### 6.1 Order of operations on workspace mount

1. **Auth check** (already done by `<AuthGuard>` in the route registry — runs before `StudentWorkspace` mounts).
2. **Session check** (already done by `<SessionGuard>` — checks for `useSessionExpiry()`).
3. **Role check** (already done by `<RoleGuard allow={['STUDENT']}>`).
4. **Maintenance check** (already done by `<MaintenanceGuard>`).
5. **Workspace renders** (this is where the student module's initialization lives).
6. **`<StudentWorkspace>` does** (Phase 2 additions):
   - Subscribes to notification events on the user's queue.
   - Prefetches the dashboard summary (analytics metrics + unread count + leaderboard).
   - Renders the workspace shell + `<Outlet />`.
   - Wraps children in a workspace-level error fallback.
7. **Child pages mount** and trigger their own queries (already wired).

### 6.2 Hooks and components added by Phase 2

- `src/modules/student/hooks/useStudentSession.ts` — typed facade for the student session.
- `src/modules/student/hooks/useStudentPrefetch.ts` — prefetch helper (used by `StudentWorkspace`).
- `src/modules/student/hooks/useStudentNotificationsBridge.ts` — STOMP subscription + invalidation.
- `src/modules/student/StudentWorkspaceRoot.tsx` — workspace composition (replaces the `StudentWorkspace` import from `core/routing/workspaces/`).

`StudentWorkspaceRoot` is the new composition; the `core/routing/workspaces/StudentWorkspace.tsx` re-exports it (or imports it directly) to keep the registry lazy import path stable.

---

## 7. Shared State Strategy

The student module exposes three hooks:

| Hook | Returns | Source |
|---|---|---|
| `useStudentSession()` | `{ userId, role, currentPath, isLiveSessionActive }` | `useAuthStore` + `useLocation` |
| `useStudentPrefetch()` | `{ prefetch(): void }` | `queryClient.prefetchQuery` against `queryKeys.analytics.*` and `queryKeys.notifications.*` |
| `useStudentNotificationsBridge()` | `void` (side effect: STOMP subscribe + invalidate) | `useStompTopic` + `queryClient.invalidateQueries` |

None of these hooks introduces a new store. All three are thin facades over existing infrastructure. Pages compose them as needed.

---

## 8. Provider Composition Strategy

**No new provider layer.** All providers are already in `core/providers/Providers.tsx`. The student module does not modify the provider tree.

If a future student-specific provider is needed (e.g. an active-live-session context), it will be added at that time, gated by a workspace-scoped composition pattern documented in a follow-up. For v1, the existing provider tree is sufficient.

---

## 9. Data Loading Strategy

| Data | Hook | Strategy | Why |
|---|---|---|---|
| Student metrics | `useStudentMetrics` | TanStack Query; `staleTime: 30_000` | Default freshness covers session |
| Leaderboard | `useLeaderboard` | TanStack Query; `staleTime: 10_000` | High churn |
| Notifications list | `useNotifications` | TanStack Query; `staleTime: 60_000` | Slow-changing |
| Unread count | `useUnreadCount` | TanStack Query; `staleTime: 30_000` | Badge freshness |
| Notification push events | `useStudentNotificationsBridge` | STOMP `/user/{id}/queue/notifications`; invalidate on receive | Real-time |

### Preloading on workspace mount

On `StudentWorkspace` mount, after the workspace shell is visible:

```ts
prefetch();
// → queryClient.prefetchQuery({ queryKey: queryKeys.analytics.studentSummary(userId) })
// → queryClient.prefetchQuery({ queryKey: queryKeys.analytics.leaderboard({}) })
// → queryClient.prefetchQuery({ queryKey: queryKeys.notifications.unreadCount() })
```

The prefetch is fire-and-forget; it does not block the workspace render. When the user navigates to `/student/analytics`, the data is already in cache and renders synchronously.

### Cache invalidation on STOMP event

On every notification event received via STOMP:

```ts
queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
```

This is the only invalidation pattern the student module adds. The same pattern is recommended for other roles' notifications modules in their own follow-ups.

---

## 10. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/student/StudentWorkspaceRoot.tsx` | Student workspace composition (notifications bridge + prefetch + error fallback) | 60 |
| `src/modules/student/hooks/useStudentSession.ts` | Typed facade: userId, role, currentPath, isLiveSessionActive | 30 |
| `src/modules/student/hooks/useStudentPrefetch.ts` | Prefetch helper for analytics + notifications | 35 |
| `src/modules/student/hooks/useStudentNotificationsBridge.ts` | STOMP subscription + invalidation | 30 |
| `src/modules/student/StudentWorkspaceErrorFallback.tsx` | Workspace-level error UI | 30 |
| `src/modules/student/__tests__/useStudentSession.test.tsx` | Hook tests | 80 |
| `src/modules/student/__tests__/useStudentPrefetch.test.tsx` | Prefetch tests | 60 |
| `src/modules/student/__tests__/useStudentNotificationsBridge.test.tsx` | Bridge tests (invalidation) | 80 |

### Files to modify

| Path | Change |
|---|---|
| `src/modules/student/workspace/index.ts` | Re-export the new `StudentWorkspaceRoot` instead of (or in addition to) the routing-level `StudentWorkspace` |

### Files to create or modify at the end (per BARREL FILE RULE)

| Path | Action |
|---|---|
| `src/modules/student/index.ts` (new) | Barrel exporting hooks + `StudentWorkspaceRoot` |

The barrel is **created last** after every student file is in place.

---

## 11. Dependencies

**Zero new npm dependencies.** All needed packages are already in `package.json`:

```json
"react": "^18.3.1",
"react-router-dom": "^6.27.0",
"@tanstack/react-query": "^5.59.0",
"zustand": "^4.5.5",
"@stomp/stompjs": "^7.3.0"
```

---

## 12. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| STOMP subscription leak on unmount | `useStompTopic` cleanup verified; ref-counted at `subscriptionManager.ts` | Low |
| Prefetch on slow networks | `staleTime` is preserved; if network is slow, prefetch times out and the page re-fetches on demand | Low |
| User role check skipped (route guard bypass) | `<RoleGuard>` is in the route registry; the workspace also re-checks `user.role === 'STUDENT'` (defense in depth) | Low |
| Unread count goes stale | STOMP invalidation on every notification event; 30 s `staleTime` covers normal use | Low |
| New student endpoints needed | Out of scope — followed up in a separate prompt | Low |
| Bridge subscription double-mount (StrictMode) | `useStompTopic` is idempotent; subscription ref-counted | Low |
| `useStudentSession` re-renders on path change | Acceptable; the hook reads `useLocation()` which only re-renders on path change | Low |

---

## 13. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-STU-1 — Active live session context

When a student joins a live session, the workspace could lift `sessionId` into a context. The Live Session page would set it; the Home page would render an "active session" banner.

- **Benefits:** Cross-page context without prop-drilling.
- **Trade-offs:** New context + provider layer.
- **Estimated impact:** Medium.

### RE-STU-2 — Notification preferences UI

The student profile page could surface notification preferences (email, in-app, push).

- **Benefits:** Self-service.
- **Trade-offs:** New form + endpoint.
- **Estimated impact:** Medium.

### RE-STU-3 — Workspace-scoped error telemetry

When the workspace error fallback fires, post to `/v1/telemetry/error` (when backend exists).

- **Benefits:** Ops visibility.
- **Trade-offs:** Privacy + backend.
- **Estimated impact:** Low.

### RE-STU-4 — Background prefetching on idle

Use `requestIdleCallback` to prefetch the next-likely page based on the current route (e.g. on `/student/home`, prefetch `/student/analytics` and `/student/leaderboard`).

- **Benefits:** Even snappier nav.
- **Trade-offs:** Slightly more complex.
- **Estimated impact:** Low.

### RE-STU-5 — Optimistic score updates

When a student submits an answer, optimistically update the leaderboard query cache so the Live Session page reflects the new score before the server confirms.

- **Benefits:** Snappy UI.
- **Trade-offs:** Rollback logic required.
- **Estimated impact:** Medium.

---

## 14. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: all imports follow approved directions
- [ ] Workspace initialization: `StudentWorkspaceRoot` mounts cleanly
- [ ] Navigation integration: sidebar shows student items
- [ ] Shared state: `useStudentSession` returns expected shape
- [ ] Backend compatibility: no new endpoints
- [ ] Security: role guard verified
- [ ] Accessibility: workspace error fallback has `role="alert"`
- [ ] Performance: workspace mount time unaffected
- [ ] Testing: hook tests pass
- [ ] Maintainability: zero duplication with teacher/admin patterns

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
