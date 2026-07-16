# Spandan Frontend — Teacher Module (Context)

> Phase 1 deliverable — architecture analysis, registry analysis, backend
> compatibility, engineering decisions, files to create, files to modify,
> dependencies, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Teacher module — current state

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/teacher/pages/Dashboard.tsx` | 17 | Placeholder card |
| `src/modules/teacher/pages/Sessions.tsx` | 17 | Placeholder card |
| `src/modules/teacher/pages/SessionDetail.tsx` | 21 | Placeholder card |
| `src/modules/teacher/pages/Analytics.tsx` | 17 | Placeholder card |
| `src/modules/teacher/pages/Students.tsx` | 17 | Placeholder card |
| `src/modules/teacher/pages/QuestionGeneration.tsx` | 17 | Placeholder card |
| `src/modules/teacher/pages/Transcript.tsx` | 17 | Placeholder card |
| `src/modules/teacher/pages/LiveMonitoring.tsx` | 17 | Placeholder card |
| `src/modules/teacher/pages/Interventions.tsx` | 17 | Placeholder card |
| `src/modules/teacher/pages/Resources.tsx` | 17 | Placeholder card |
| `src/modules/teacher/pages/ResourcesHistory.tsx` | 17 | Placeholder card |
| `src/modules/teacher/pages/Notifications.tsx` | 17 | Placeholder card |
| `src/modules/teacher/api/index.ts` | 9 | Barrel: sessionsService, queries, mutations |
| `src/modules/teacher/api/sessionsService.ts` | — | REST calls for polling service |
| `src/modules/teacher/api/queries.ts` | 32 | `useSessionsList`, `useSessionDetail`, `useCurrentQuestion` |
| `src/modules/teacher/api/mutations.ts` | 36 | `useStartSessionMutation`, `useEndSessionMutation`, `useCreateSessionMutation` |
| `src/modules/teacher/workspace/index.ts` | 3 | Re-exports `TeacherWorkspaceRoot` as `TeacherWorkspace` (module-owned) |

**All twelve feature pages are 17-21 line placeholders** — the teacher routes are already wired and reachable via the sidebar. There is no shared state at the teacher module level today; each page fetches independently.

### 1.2 Teacher workspace root (current)

`src/modules/teacher/workspace/index.ts` re-exports the module-owned `TeacherWorkspaceRoot` as `TeacherWorkspace`, the root wrapper for `/teacher/*`:

```tsx
<ErrorBoundary>
  <WorkspaceLoader>
    <WorkspaceLayout role="TEACHER" title="Teacher">
      <Outlet />
    </WorkspaceLayout>
  </WorkspaceLoader>
</ErrorBoundary>
```

Composes Suspense (WorkspaceLoader), error boundary, role-scoped layout, and child outlet. **No teacher-specific providers, no preload logic, no shared state** — just the generic role wrapper.

### 1.3 Routing wiring

`src/core/routing/registry/routeRegistry.ts` registers the teacher subtree at `/teacher` with these children:

| Path | Element | Title | Icon |
|---|---|---|---|
| `/teacher/dashboard` | lazy `TeacherDashboard` | Dashboard | Home |
| `/teacher/sessions` | lazy `TeacherSessions` | Sessions | Calendar |
| `/teacher/sessions/:sessionId` | lazy `TeacherSessionDetail` | Session | Calendar |
| `/teacher/analytics` | lazy `TeacherAnalytics` | Analytics | BarChart3 |
| `/teacher/students` | lazy `TeacherStudents` | Students | Users |
| `/teacher/question-generation` | lazy `TeacherQuestionGeneration` | Question Generation | ClipboardList |
| `/teacher/transcript` | lazy `TeacherTranscript` | Transcript | FileText |
| `/teacher/live-monitoring` | lazy `TeacherLiveMonitoring` | Live Monitoring | Activity |
| `/teacher/interventions` | lazy `TeacherInterventions` | Interventions | Send |
| `/teacher/resources` | lazy `TeacherResources` | Resources | Library |
| `/teacher/resources/history` | lazy `TeacherResourcesHistory` | Resources History | History |
| `/teacher/notifications` | lazy `TeacherNotifications` | Notifications | Bell |

Guards: `[{ kind: 'maintenance' }, { kind: 'auth' }, { kind: 'session' }, { kind: 'role', allow: ['TEACHER', 'ADMIN'] }]`.

### 1.4 Navigation wiring

Teacher nav tree (id `TEACHER`) from `workspaceNavRegistry.ts`:

```
group: "Teach"
  - Dashboard          /teacher/dashboard
  - Sessions           /teacher/sessions
  - Live Monitoring    /teacher/live-monitoring

group: "Classroom"
  - Students           /teacher/students
  - Analytics          /teacher/analytics
  - Question Generation /teacher/question-generation
  - Transcript         /teacher/transcript
  - Interventions      /teacher/interventions
  - Resources          /teacher/resources
    - History          /teacher/resources/history
  - Notifications      /teacher/notifications
```

The Sidebar reads from this registry. The teacher module does not own the sidebar item definitions.

### 1.5 Existing teacher-related providers (top-level)

`src/core/providers/Providers.tsx` composes (outermost to innermost):

```
ErrorBoundary → Suspense → Theme → Localization → AppConfig
  → QueryClient → Accessibility → BrowserRouter
  → RealtimeProvider → NotificationProvider
```

All providers are app-wide. No workspace-scoped providers exist for any role.

### 1.6 Existing teacher-related state

| State | Owner | Teacher usage |
|---|---|---|
| Auth (user, tokens) | `useAuthStore` (Zustand persisted) | source of `userId`, `role=TEACHER`, `accessToken` |
| UI toasts / modals | `useUiStore` | teacher pages may push toasts |
| Layout (sidebar collapse, search open) | `useLayoutStore` | applies to all roles |
| WebSocket connection | `useWebSocketStore` | app-wide; teacher subscribes via `useStompTopic` |
| Sessions cache | TanStack Query (keyed by `queryKeys.polling.sessions.*`) | teacher reads via `useSessionsList` / `useSessionDetail` |
| Notifications cache | TanStack Query (keyed by `queryKeys.notifications.*`) | shared by all roles |

**No teacher-scoped state exists today.** All teacher data is fetched per-page.

---

## 2. Registry Analysis

### 2.1 Module Registry drift

| Source | Registry claims | Actual |
|---|---|---|
| Module count | 16 source files | 13 page files + 4 api files + 1 workspace re-export = 18 files (drift: +2) |
| Hooks/Components | Not listed | No hooks/component folders exist |

**Drift Notice:** Registry undercounts by 2 files and omits hooks/components folders. Source is ground truth; Phase 2 will update the registry.

### 2.2 API Registry — services consumed

| Service | Port | Gateway prefix | Teacher relevance |
|---|---|---|---|
| Auth Service | 8081 | `/api/v1/auth/...` | `GET /me` for profile |
| Polling Service | 8082 | `/api/v1/quiz/...` | Session CRUD, start/end |
| Question Generation | 8083 | `/api/v1/questions/...` | AI question generation |
| Analytics Service | 8086 | `/api/v1/analytics/...` | Classroom analytics |
| Notification Service | 8087 | `/api/v1/notifications/...` | Teacher notifications |
| Reporting Service | 8088 | `/api/v1/reports/...` | Session reports |
| Recording Service | 8091 | `/api/v1/stream/...` | Live recording |

### 2.3 WebSocket topics subscribed by teacher

| Topic | Emitter | Purpose | Status |
|---|---|---|---|
| `/user/{userId}/queue/notifications` | Notification Service | Teacher notifications | Wired in future module |
| `/topic/poll/{quizId}` | RTC Service | Live poll state | Future (LiveMonitoring) |
| `/topic/quiz/{quizId}/answers` | RTC Service | Live answer distribution | Future (LiveMonitoring) |
| `/topic/session/{sessionId}/transcript` | Recording Service | Live transcription | Future (Transcript) |

### 2.4 Route Registry

| Concern | Detail |
|---|---|
| Route id | `teacher-root` |
| Path | `/teacher` |
| Lazy import | `@/modules/teacher/workspace` → `TeacherWorkspace` |
| Guards | `[{ maintenance }, { auth }, { session }, { role, allow: ['TEACHER', 'ADMIN'] }]` |
| Re-export path | `src/modules/teacher/workspace/index.ts` → module-owned `TeacherWorkspaceRoot` (re-exported as `TeacherWorkspace`) |

The route is fully wired. The re-export was updated to point to the module-owned `TeacherWorkspaceRoot`.

---

## 3. Baseline Analysis (Student Module — Module 22)

The Student module (Phase 2 complete) is the architectural baseline. The Teacher module follows the same pattern with teacher-specific differences.

### 3.1 Student module composition (baseline pattern)

```
StudentWorkspaceRoot (module-owned)
├── useStudentNotificationsBridge()   — STOMP subscription + invalidation
├── useEffect → prefetch()            — queryClient.prefetchQuery
├── ErrorBoundary                     — workspace-scoped fallback
│   └── WorkspaceLoader               — Suspense fallback
│       └── WorkspaceLayout           — role-scoped layout chrome
│           └── Outlet                — child route pages
```

Three hooks compose the shared state shape:
- `useStudentSession()` — facade over `useAuthStore` + `useLocation()`
- `useStudentPrefetch()` — warms analytics + unread count cache
- `useStudentNotificationsBridge()` — STOMP subscription + invalidation

Plus `StudentWorkspaceErrorFallback` — workspace-level error UI.

### 3.2 Teacher delta from student baseline

| Aspect | Student | Teacher |
|---|---|---|
| Role guard allow | `['STUDENT']` | `['TEACHER', 'ADMIN']` |
| Layout title | `"Student"` | `"Teacher"` |
| Session hook | `useStudentSession` | `useTeacherSession` (same pattern, different role) |
| Prefetch | Analytics metrics + leaderboard + unread count | Teacher dashboard + sessions + unread count |
| Notifications bridge | Student-specific (student topics) | Teacher-specific (teacher topics) |
| Error fallback | `StudentWorkspaceErrorFallback` | `TeacherWorkspaceErrorFallback` (same pattern) |
| Workspace root | `StudentWorkspaceRoot` | `TeacherWorkspaceRoot` |

### 3.3 What does NOT change

- Provider composition strategy (no new provider layer)
- Auth consumption (read-only via `useAuthStore`)
- TanStack Query caching strategy
- WebSocket infrastructure (`core/websocket/`)
- Error boundary pattern
- Lazy loading strategy
- Route guard composition
- Workspace layout rendering
- Navigation registry (already wired for TEACHER)

---

## 4. Backend Compatibility Analysis

### 4.1 Endpoints used by the teacher module (Phase 2)

| Method | Path | Used by | Notes |
|---|---|---|---|
| `GET` | `/api/v1/auth/me` | `useProfile` from auth module | Teacher identity |
| `GET` | `/api/v1/notifications` | `useNotifications` from notifications module | Paginated history |
| `GET` | `/api/v1/notifications/unread-count` | `useUnreadCount` | Badge count |
| `PATCH` | `/api/v1/notifications/{id}/read` | `useMarkReadMutation` | Mark single read |
| `POST` | `/api/v1/notifications/mark-all-read` | `useMarkAllReadMutation` | Mark all read |

No new endpoints are consumed by Phase 2. The teacher module's workspace initialization reuses the same notification API layer as the student module.

### 4.2 Backend compatibility verdict

**Fully compatible.** No backend contract changes required. All endpoints are already wrapped in production-ready modules.

---

## 5. Engineering Decisions

### 5.1 Workspace initialization — module-owned composition

**Decision: create `TeacherWorkspaceRoot` in `src/modules/teacher/` as the single composition root for `/teacher/*`. Update the workspace re-export to point to the module-owned component.**

Following the same pattern as `StudentWorkspaceRoot`:

```tsx
<ErrorBoundary fallback={<TeacherWorkspaceErrorFallback />}>
  <WorkspaceLoader>
    <WorkspaceLayout role="TEACHER" title="Teacher">
      <Outlet />
    </WorkspaceLayout>
  </WorkspaceLoader>
</ErrorBoundary>
```

With teacher-specific initialization:
- `useTeacherNotificationsBridge()` — STOMP subscription for `/user/{userId}/queue/notifications`
- `useEffect → prefetch()` — warm teacher dashboard cache

| Alternative | Considered | Rejected because |
|---|---|---|
| Keep `TeacherWorkspace` in `core/routing/workspaces/` | considered | Breaks consistency with student pattern; no place for initialization hooks |
| Create a separate provider layer | considered | No teacher-specific providers needed for v1 |
| Inline initialization in each page | considered | Duplicates STOMP subscription across 12 pages |

### 5.2 Shared state — `useTeacherSession()` hook

**Decision: introduce a `useTeacherSession()` hook with the same shape as `useStudentSession()` — facade over `useAuthStore` + `useLocation()`. No new Zustand store, no persistence.**

Returns:
- `userId` — from `useAuthStore.user.userId`
- `role` — from `useAuthStore.user.role` (always `TEACHER`)
- `fullName` — from `useAuthStore.user.fullName` or `useProfile`
- `email` — from `useAuthStore.user.email`
- `currentPath` — from `useLocation().pathname`
- `isLiveSessionActive` — derived from path match `/teacher/live-monitoring/:sessionId`

| Alternative | Considered | Rejected |
|---|---|---|
| New `useTeacherStore` (Zustand) | considered | All data derivable from existing stores |
| React Context | considered | Re-render storms; selectors don't help |
| Module-level singleton | considered | Breaks tests; side effect at import time |

### 5.3 Data preloading — `useTeacherPrefetch()`

**Decision: prefetch the teacher dashboard summary (sessions list + unread count) on `TeacherWorkspaceRoot` mount, after auth and session are ready.**

```ts
prefetch();
// → queryClient.prefetchQuery({ queryKey: queryKeys.polling.sessions.list({}) })
// → queryClient.prefetchQuery({ queryKey: queryKeys.notifications.unreadCount() })
```

| Alternative | Considered | Rejected |
|---|---|---|
| No preloading | rejected | First paint shows skeleton on every navigation |
| Aggressive prefetch (all teacher pages) | rejected | Wastes bandwidth; session queries are heavy |

### 5.4 Notification integration — `useTeacherNotificationsBridge()`

**Decision: subscribe to `/user/{userId}/queue/notifications` on `TeacherWorkspaceRoot` mount; unsubscribe on unmount. Invalidate `queryKeys.notifications.*` on every event.**

Identical pattern to `useStudentNotificationsBridge` with teacher-specific typing. Uses existing `useStompTopic` from `core/websocket`.

### 5.5 Error handling — `TeacherWorkspaceErrorFallback`

**Decision: workspace-scoped error UI with "Try again" and "Back to dashboard" link. Same pattern as student's `StudentWorkspaceErrorFallback` with teacher-specific copy.**

### 5.6 Auth context — read-only consumption

**Decision: the teacher module never directly reads the access token. Uses shared hooks (`useProfile`, `useRealtimeConnection`).**

### 5.7 Provider composition — no new providers

**Decision: all providers remain in `core/providers/Providers.tsx`. The teacher module does not add a new provider layer.**

### 5.8 Cache strategy — TanStack Query (existing)

**Decision: no new caching layer. All teacher data flows through TanStack Query with existing configuration.**

---

## 6. Workspace Initialization Strategy

### 6.1 Order of operations on workspace mount

1. **Auth check** (already done by `<AuthGuard>`)
2. **Session check** (already done by `<SessionGuard>`)
3. **Role check** (already done by `<RoleGuard allow={['TEACHER', 'ADMIN']}>`)
4. **Maintenance check** (already done by `<MaintenanceGuard>`)
5. **`<TeacherWorkspaceRoot>` mounts:**
   - `useTeacherNotificationsBridge()` — subscribes to notification events
   - `useEffect → prefetch()` — warms sessions + unread count cache
   - Renders `ErrorBoundary > WorkspaceLoader > WorkspaceLayout role="TEACHER" > Outlet`
6. **Child pages mount** and trigger their own queries

### 6.2 Hooks and components added

- `useTeacherSession()` — typed facade for teacher session
- `useTeacherPrefetch()` — prefetch helper
- `useTeacherNotificationsBridge()` — STOMP subscription + invalidation
- `TeacherWorkspaceRoot.tsx` — workspace composition
- `TeacherWorkspaceErrorFallback.tsx` — error UI

---

## 7. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/teacher/TeacherWorkspaceRoot.tsx` | Teacher workspace composition | 50 |
| `src/modules/teacher/TeacherWorkspaceErrorFallback.tsx` | Workspace error UI | 65 |
| `src/modules/teacher/hooks/useTeacherSession.ts` | Typed facade: userId, role, currentPath, isLiveSession | 30 |
| `src/modules/teacher/hooks/useTeacherPrefetch.ts` | Prefetch helper | 35 |
| `src/modules/teacher/hooks/useTeacherNotificationsBridge.ts` | STOMP subscription + invalidation | 30 |
| `src/modules/teacher/__tests__/useTeacherSession.test.tsx` | Hook tests | 80 |
| `src/modules/teacher/__tests__/useTeacherPrefetch.test.tsx` | Prefetch tests | 60 |
| `src/modules/teacher/__tests__/useTeacherNotificationsBridge.test.tsx` | Bridge tests | 65 |

### Files to modify

| Path | Change |
|---|---|
| `src/modules/teacher/workspace/index.ts` | Re-export `TeacherWorkspaceRoot` as `TeacherWorkspace` |
| `docs/constitution/06-module-registry.md` | Update file count; add hooks dir; fix drift |

### Files to create at the end (per BARREL FILE RULE)

| Path | Action |
|---|---|
| `src/modules/teacher/index.ts` (update barrel) | Add exports: `TeacherWorkspaceRoot`, hooks |

### Files removed

| Path | Reason |
|---|---|
| `src/core/routing/workspaces/TeacherWorkspace.tsx` | Replaced by module-owned `TeacherWorkspaceRoot`; no longer referenced by any import |

---

## 8. Dependencies

**Zero new npm dependencies.** All needed packages are already in `package.json`.

---

## 9. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| STOMP subscription leak on unmount | `useStompTopic` cleanup verified; ref-counted at subscriptionManager | Low |
| Prefetch on slow networks | `staleTime` preserved; page re-fetches on demand if prefetch times out | Low |
| User role check skipped (route guard bypass) | RoleGuard in route registry; workspace layout re-checks `role === 'TEACHER'` | Low |
| Unread count goes stale | STOMP invalidation on every notification event; 30s staleTime | Low |
| Bridge subscription double-mount (StrictMode) | `useStompTopic` is idempotent; subscription ref-counted | Low |
| `TeacherWorkspace` name conflict with core | Module re-export shadows core; existing imports continue to work via aliased re-export | Low |

---

## 10. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-TCH-1 — Teacher dashboard prefetch with analytics

When the teacher dashboard page (Module 31) is implemented, extend `useTeacherPrefetch` to warm analytics data.

### RE-TCH-2 — Active session context

When a teacher starts a live session, the workspace could lift `sessionId` into a context for cross-page awareness (e.g., header shows "Live session active").

### RE-TCH-3 — Reconnection refresh

When WebSocket reconnects, re-fetch teacher data (sessions list, notifications).

### RE-TCH-4 — Workspace-scoped error telemetry

Post to `/v1/telemetry/error` when workspace error fallback fires.

### RE-TCH-5 — Notification preferences UI

Teacher profile page surfaces notification preferences (email, in-app, push).

---

## 11. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: all imports follow approved directions
- [ ] Workspace initialization: `TeacherWorkspaceRoot` mounts cleanly
- [ ] Navigation integration: sidebar shows teacher items (already wired)
- [ ] Shared state: `useTeacherSession` returns expected shape
- [ ] Backend compatibility: no new endpoints
- [ ] Security: role guard allows TEACHER and ADMIN
- [ ] Accessibility: workspace error fallback has `role="alert"`
- [ ] Performance: workspace mount time unaffected
- [ ] Testing: hook tests pass
- [ ] Maintainability: zero duplication with student patterns (shared base pattern, role-specific data)

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
