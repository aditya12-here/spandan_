# Module 42: Admin Module — Context

> Phase 1 deliverable — Architecture analysis, registry analysis, backend
> compatibility, engineering decisions, files to create/modify, dependencies,
> risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Admin Module — current state

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/admin/pages/Dashboard.tsx` | 17 | Placeholder card |

| `src/modules/admin/pages/QuestionEditor.tsx` | 17 | Placeholder card |
| `src/modules/admin/pages/QuestionLibrary.tsx` | 17 | Placeholder card |
| `src/modules/admin/pages/Publish.tsx` | 17 | Placeholder card |
| `src/modules/admin/pages/LiveControl.tsx` | 17 | Placeholder card |
| `src/modules/admin/pages/EvaluationProfiles.tsx` | 17 | Placeholder card |
| `src/modules/admin/pages/Notifications.tsx` | 17 | Placeholder card |
| `src/modules/admin/api/index.ts` | 4 | Barrel: analyticsService, queries |
| `src/modules/admin/api/analyticsService.ts` | 41 | REST calls to Analytics Service |
| `src/modules/admin/api/queries.ts` | 12 | `usePlatformMetrics` hook |
| `src/modules/admin/workspace/index.ts` | 3 | Re-exports `AdminWorkspace` from `@/core/routing` |

**All nine feature pages are 17-21 line placeholders** — the admin routes are already wired and reachable via the sidebar. There is no shared state at the admin module level today; each page would fetch independently.

### 1.2 Admin workspace root (current)

`src/core/routing/workspaces/AdminWorkspace.tsx` is the root wrapper for `/admin/*`:

```tsx
<ErrorBoundary>
  <WorkspaceLoader>
    <WorkspaceLayout role="ADMIN" title="Admin">
      <Outlet />
    </WorkspaceLayout>
  </WorkspaceLoader>
</ErrorBoundary>
```

Composes Suspense (WorkspaceLoader), error boundary, role-scoped layout, and child outlet. **No admin-specific providers, no preload logic, no shared state** — just the generic role wrapper.

### 1.3 Routing wiring

`src/core/routing/registry/routeRegistry.ts` registers the admin subtree at `/admin` with these children:

| Path | Element | Title | Icon |
|---|---|---|---|
| `/admin/dashboard` | lazy `AdminDashboard` | Dashboard | Home |

| `/admin/question-editor` | lazy `AdminQuestionEditor` | Question Editor | FileText |
| `/admin/publish` | lazy `AdminPublish` | Publish Quiz | Send |
| `/admin/live-control` | lazy `AdminLiveControl` | Live Quiz Control | Activity |
| `/admin/question-library` | lazy `AdminQuestionLibrary` | Question Library | Library |
| `/admin/evaluation-profiles` | lazy `AdminEvaluationProfiles` | Evaluation Profiles | BookOpen |
| `/admin/notifications` | lazy `AdminNotifications` | Notifications | Bell |

Guards: `[{ kind: 'maintenance' }, { kind: 'auth' }, { kind: 'session' }, { kind: 'role', allow: ['ADMIN'] }]`.

### 1.4 Navigation wiring

Admin nav tree (id `ADMIN`) from `workspaceNavRegistry.ts`:

```
group: "Administer"
  - Dashboard          /admin/dashboard
  - Question Editor    /admin/question-editor
  - Publish Quiz       /admin/publish
  - Live Quiz Control  /admin/live-control

group: "Library"
  - Question Library      /admin/question-library
  - Evaluation Profiles   /admin/evaluation-profiles
  - Notifications         /admin/notifications
```

The Sidebar reads from this registry. The admin module does not own the sidebar item definitions.

### 1.5 Existing admin-related providers (top-level)

`src/core/providers/Providers.tsx` composes (outermost to innermost):

```
ErrorBoundary → Suspense → Theme → Localization → AppConfig
  → QueryClient → Accessibility → BrowserRouter
  → RealtimeProvider → NotificationProvider
```

All providers are app-wide. No workspace-scoped providers exist for any role.

### 1.6 Existing admin-related state

| State | Owner | Admin usage |
|---|---|---|
| Auth (user, tokens) | `useAuthStore` (Zustand persisted) | source of `userId`, `role=ADMIN`, `accessToken` |
| UI toasts / modals | `useUiStore` | admin pages may push toasts |
| Layout (sidebar collapse, search open) | `useLayoutStore` | applies to all roles |
| WebSocket connection | `useWebSocketStore` | app-wide; admin subscribes via `useStompTopic` |
| Analytics cache | TanStack Query (keyed by `queryKeys.analytics.*`) | admin reads via `usePlatformMetrics` |
| Notifications cache | TanStack Query (keyed by `queryKeys.notifications.*`) | shared by all roles |

**No admin-scoped state exists today.** All admin data is fetched per-page.

---

## 2. Registry Analysis

### 2.1 Module Registry drift

| Source | Registry claims | Actual |
|---|---|---|
| Module count | 13 files | 12 page files + 3 api files + 1 workspace re-export = 16 files (drift: +3) |
| Hooks/Components | Not listed | No hooks/component folders exist |

**Drift Notice:** Registry undercounts by 3 files and omits hooks/components folders. Source is ground truth; Phase 2 will update the registry.

### 2.2 API Registry — services consumed

| Service | Port | Gateway prefix | Admin relevance |
|---|---|---|---|
| Auth Service | 8081 | `/api/v1/auth/...` | `GET /me` for profile |
| Question Generation | 8086 | `/api/v1/question-generation/...` | Question editor, library, publish |
| Analytics Service | 8086 | `/api/v1/analytics/...` | Platform metrics, user activity |
| Notification Service | 8087 | `/api/v1/notifications/...` | Admin notifications |

### 2.3 WebSocket topics subscribed by admin

| Topic | Emitter | Purpose | Status |
|---|---|---|---|
| `/user/{userId}/queue/notifications` | Notification Service | Admin notifications | Wired in future module |
| `/topic/quiz/{quizId}` | RTC Service | Live quiz state | Future (LiveControl) |

### 2.4 Route Registry

| Concern | Detail |
|---|---|
| Route id | `admin-root` |
| Path | `/admin` |
| Lazy import | `@/modules/admin/workspace` → `AdminWorkspace` |
| Guards | `[{ maintenance }, { auth }, { session }, { role, allow: ['ADMIN'] }]` |
| Re-export path | `src/modules/admin/workspace/index.ts` → `@/core/routing` |

The route is fully wired. The re-export will be updated to point to the module-owned `AdminWorkspaceRoot`.

---

## 3. Baseline Analysis (Teacher Module — Module 30)

The Teacher module (Phase 2 complete) is the architectural baseline. The Admin module follows the same pattern with admin-specific differences.

### 3.1 Teacher module composition (baseline pattern)

```
TeacherWorkspaceRoot (module-owned)
├── useTeacherNotificationsBridge()   — STOMP subscription + invalidation
├── useEffect → prefetch()            — queryClient.prefetchQuery
├── ErrorBoundary                     — workspace-scoped fallback
│   └── WorkspaceLoader               — Suspense fallback
│       └── WorkspaceLayout           — role-scoped layout chrome
│           └── Outlet                — child route pages
```

Three hooks compose the shared state shape:
- `useTeacherSession()` — facade over `useAuthStore` + `useLocation()`
- `useTeacherPrefetch()` — warms analytics + unread count cache
- `useTeacherNotificationsBridge()` — STOMP subscription + invalidation

Plus `TeacherWorkspaceErrorFallback` — workspace-level error UI.

### 3.2 Admin delta from teacher baseline

| Aspect | Teacher | Admin |
|---|---|---|
| Role guard allow | `['TEACHER', 'ADMIN']` | `['ADMIN']` |
| Layout title | `"Teacher"` | `"Admin"` |
| Session hook | `useTeacherSession` | `useAdminSession` (same pattern, different role) |
| Prefetch | Teacher dashboard + sessions + unread count | Admin dashboard + unread count |
| Notifications bridge | Teacher-specific (teacher topics) | Admin-specific (admin topics) |
| Error fallback | `TeacherWorkspaceErrorFallback` | `AdminWorkspaceErrorFallback` (same pattern) |
| Workspace root | `TeacherWorkspaceRoot` | `AdminWorkspaceRoot` |

### 3.3 What does NOT change

- Provider composition strategy (no new provider layer)
- Auth consumption (read-only via `useAuthStore`)
- TanStack Query caching strategy
- WebSocket infrastructure (`core/websocket/`)
- Error boundary pattern
- Lazy loading strategy
- Route guard composition
- Workspace layout rendering
- Navigation registry (already wired for ADMIN)

---

## 4. Backend Compatibility Analysis

### 4.1 Endpoints used by the admin module (Phase 2)

| Method | Path | Used by | Notes |
|---|---|---|---|
| `GET` | `/api/v1/auth/me` | `useProfile` from auth module | Admin identity |
| `GET` | `/api/v1/question-generation/generate` | `useGenerateQuestionsMutation` | Async generation |
| `GET` | `/api/v1/question-generation/{setId}/status` | `useQuestionGenerationStatus` | Poll generation status |
| `GET` | `/api/v1/question-generation/{setId}` | `useQuestionGenerationSet` | Full QuestionSetDTO |
| `POST` | `/api/v1/question-generation/{setId}/save` | `useSaveQuestionSetMutation` | Persist generated set |
| `POST` | `/api/v1/question-generation/{setId}/regenerate` | `useRegenerateQuestionSetMutation` | Re-request generation |
| `DELETE` | `/api/v1/question-generation/{setId}` | `useDeleteQuestionSetMutation` | Remove set |
| `GET` | `/api/v1/analytics/admin/platform` | `usePlatformMetrics` | Platform metrics |
| `GET` | `/api/v1/analytics/admin/user-activity` | `useUserActivity` | User activity |
| `GET` | `/api/v1/notifications` | `useNotifications` from notifications module | Paginated history |
| `GET` | `/api/v1/notifications/unread-count` | `useUnreadCount` | Badge count |
| `PATCH` | `/api/v1/notifications/{id}/read` | `useMarkReadMutation` | Mark single read |
| `POST` | `/api/v1/notifications/mark-all-read` | `useMarkAllReadMutation` | Mark all read |

No new endpoints are consumed by Phase 2. The admin module's workspace initialization reuses the same notification API layer as the teacher module.

### 4.2 Backend compatibility verdict

**Fully compatible.** No backend contract changes required. All endpoints are already wrapped in production-ready modules.

---

## 5. Engineering Decisions

### 5.1 Workspace initialization — module-owned composition

**Decision: create `AdminWorkspaceRoot` in `src/modules/admin/` as the single composition root for `/admin/*`. Update the workspace re-export to point to the module-owned component.**

Following the same pattern as `StudentWorkspaceRoot` and `TeacherWorkspaceRoot`:

```tsx
<ErrorBoundary fallback={<AdminWorkspaceErrorFallback />}>
  <WorkspaceLoader>
    <WorkspaceLayout role="ADMIN" title="Admin">
      <Outlet />
    </WorkspaceLayout>
  </WorkspaceLoader>
</ErrorBoundary>
```

With admin-specific initialization:
- `useAdminNotificationsBridge()` — STOMP subscription for `/user/{userId}/queue/notifications`
- `useEffect → prefetch()` — warm admin dashboard cache

| Alternative | Considered | Rejected because |
|---|---|---|
| Keep `AdminWorkspace` in `core/routing/workspaces/` | considered | Breaks consistency with student/teacher pattern; no place for initialization hooks |
| Create a separate provider layer | considered | No admin-specific providers needed for v1 |
| Inline initialization in each page | considered | Duplicates STOMP subscription across 9 pages |

### 5.2 Shared state — `useAdminSession()` hook

**Decision: introduce a `useAdminSession()` hook with the same shape as `useTeacherSession()` — facade over `useAuthStore` + `useLocation()`. No new Zustand store, no persistence.**

Returns:
- `userId` — from `useAuthStore.user.userId`
- `role` — from `useAuthStore.user.role` (always `ADMIN`)
- `fullName` — from `useAuthStore.user.fullName` or `useProfile`
- `email` — from `useAuthStore.user.email`
- `currentPath` — from `useLocation().pathname`
- `isLiveControlActive` — derived from path match `/admin/live-control`

| Alternative | Considered | Rejected |
|---|---|---|
| New `useAdminStore` (Zustand) | considered | All data derivable from existing stores |
| React Context | considered | Re-render storms; selectors don't help |
| Module-level singleton | considered | Breaks tests; side effect at import time |

### 5.3 Data preloading — `useAdminPrefetch()`

**Decision: prefetch the admin dashboard summary (platform metrics + unread count) on `AdminWorkspaceRoot` mount, after auth and session are ready.**

```ts
prefetch();
// → queryClient.prefetchQuery({ queryKey: queryKeys.analytics.platform({ from, to }) })
// → queryClient.prefetchQuery({ queryKey: queryKeys.notifications.unreadCount() })
```

| Alternative | Considered | Rejected |
|---|---|---|
| No preloading | rejected | First paint shows skeleton on every navigation |
| Aggressive prefetch (all admin pages) | rejected | Wastes bandwidth |

### 5.4 Notification integration — `useAdminNotificationsBridge()`

**Decision: subscribe to `/user/{userId}/queue/notifications` on `AdminWorkspaceRoot` mount; unsubscribe on unmount. Invalidate `queryKeys.notifications.*` on every event.**

Identical pattern to `useTeacherNotificationsBridge` with admin-specific typing. Uses existing `useStompTopic` from `core/websocket`.

### 5.5 Error handling — `AdminWorkspaceErrorFallback`

**Decision: workspace-scoped error UI with "Try again" and "Back to dashboard" link. Same pattern as student's `StudentWorkspaceErrorFallback` with admin-specific copy.**

### 5.6 Auth context — read-only consumption

**Decision: the admin module never directly reads the access token. Uses shared hooks (`useProfile`, `useRealtimeConnection`).**

### 5.7 Provider composition — no new providers

**Decision: all providers remain in `core/providers/Providers.tsx`. The admin module does not add a new provider layer.**

### 5.8 Cache strategy — TanStack Query (existing)

**Decision: no new caching layer. All admin data flows through TanStack Query with existing configuration.**

---

## 6. Workspace Initialization Strategy

### 6.1 Order of operations on workspace mount

1. **Auth check** (already done by `<AuthGuard>`)
2. **Session check** (already done by `<SessionGuard>`)
3. **Role check** (already done by `<RoleGuard allow={['ADMIN']}>`)
4. **Maintenance check** (already done by `<MaintenanceGuard>`)
5. **`<AdminWorkspaceRoot>` mounts:**
   - `useAdminNotificationsBridge()` — subscribes to notification events
   - `useEffect → prefetch()` — warms platform metrics + unread count cache
   - Renders `ErrorBoundary > WorkspaceLoader > WorkspaceLayout role="ADMIN" > Outlet`
6. **Child pages mount** and trigger their own queries

### 6.2 Hooks and components added

- `useAdminSession()` — typed facade for admin session
- `useAdminPrefetch()` — prefetch helper
- `useAdminNotificationsBridge()` — STOMP subscription + invalidation
- `AdminWorkspaceRoot.tsx` — workspace composition
- `AdminWorkspaceErrorFallback.tsx` — error UI

---

## 7. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/admin/AdminWorkspaceRoot.tsx` | Admin workspace composition | 50 |
| `src/modules/admin/AdminWorkspaceErrorFallback.tsx` | Workspace error UI | 65 |
| `src/modules/admin/hooks/useAdminSession.ts` | Typed facade: userId, role, currentPath, isLiveControlActive | 30 |
| `src/modules/admin/hooks/useAdminPrefetch.ts` | Prefetch helper | 35 |
| `src/modules/admin/hooks/useAdminNotificationsBridge.ts` | STOMP subscription + invalidation | 30 |
| `src/modules/admin/__tests__/useAdminSession.test.tsx` | Hook tests | 80 |
| `src/modules/admin/__tests__/useAdminPrefetch.test.tsx` | Prefetch tests | 60 |
| `src/modules/admin/__tests__/useAdminNotificationsBridge.test.tsx` | Bridge tests | 65 |

### Files to modify

| Path | Change |
|---|---|
| `src/modules/admin/workspace/index.ts` | Re-export `AdminWorkspaceRoot` as `AdminWorkspace` |
| `docs/constitution/06-module-registry.md` | Update file count; add hooks dir; fix drift |

### Files to create at the end (per BARREL FILE RULE)

| Path | Action |
|---|---|
| `src/modules/admin/index.ts` (update barrel) | Add exports: `AdminWorkspaceRoot`, hooks |

### No files to remove

The original `core/routing/workspaces/AdminWorkspace.tsx` remains as-is (it's the fallback composition used by other workspaces; the admin module overrides via the re-export path).

---

## 8. Dependencies

**Zero new npm dependencies.** All needed packages are already in `package.json`.

---

## 9. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| STOMP subscription leak on unmount | `useStompTopic` cleanup verified; ref-counted at subscriptionManager | Low |
| Prefetch on slow networks | `staleTime` preserved; page re-fetches on demand if prefetch times out | Low |
| User role check skipped (route guard bypass) | RoleGuard in route registry; workspace layout re-checks `role === 'ADMIN'` | Low |
| Unread count goes stale | STOMP invalidation on every notification event; 30s staleTime | Low |
| Bridge subscription double-mount (StrictMode) | `useStompTopic` is idempotent; subscription ref-counted | Low |
| `AdminWorkspace` name conflict with core | Module re-export shadows core; existing imports continue to work via aliased re-export | Low |

---

## 10. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-ADM-1 — Admin dashboard prefetch with analytics

When the admin dashboard page is implemented, extend `useAdminPrefetch` to warm analytics data.

### RE-ADM-2 — Reconnection refresh

When WebSocket reconnects, re-fetch admin data (platform metrics, notifications).

### RE-ADM-4 — Workspace-scoped error telemetry

Post to `/v1/telemetry/error` when workspace error fallback fires.

### RE-ADM-5 — Notification preferences UI

Admin profile page surfaces notification preferences (email, in-app, push).

---

## 11. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: all imports follow approved directions
- [ ] Workspace initialization: `AdminWorkspaceRoot` mounts cleanly
- [ ] Navigation integration: sidebar shows admin items (already wired)
- [ ] Shared state: `useAdminSession` returns expected shape
- [ ] Backend compatibility: no new endpoints
- [ ] Security: role guard allows ADMIN only
- [ ] Accessibility: workspace error fallback has `role="alert"`
- [ ] Performance: workspace mount time unaffected
- [ ] Testing: hook tests pass
- [ ] Maintainability: zero duplication with student/teacher patterns (shared base pattern, role-specific data)

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.