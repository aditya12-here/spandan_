# Spandan Frontend — Teacher Dashboard Module (Context)

> Phase 1 deliverable — architecture analysis, registry analysis, backend
> compatibility, engineering decisions, widget composition strategy,
> files to create, files to modify, dependencies, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Teacher Dashboard — current state

The teacher landing page (`/teacher/dashboard`) is a 17-line placeholder:

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/teacher/pages/Dashboard.tsx` | 17 | Single `<Card>` with "Teacher dashboard will render here." |

**No data fetching, no dashboard widgets, no activity feed, no notification integration exist today.** The page is purely decorative.

### 1.2 Available teacher infrastructure (Module 30)

| Component/Hook | Purpose |
|---|---|
| `TeacherWorkspaceRoot` | Composition root — wraps ErrorBoundary + WorkspaceLoader + WorkspaceLayout + Outlet |
| `useTeacherNotificationsBridge` | STOMP subscription → invalidates `queryKeys.notifications.*` on message |
| `useTeacherPrefetch` | Warms sessions list + unread count cache on workspace mount |
| `useTeacherSession` | Facade: `{ userId, role, fullName, email, currentPath, isLiveSessionActive }` |
| `TeacherWorkspaceErrorFallback` | Workspace-level error UI |

### 1.3 Available teacher API

| File | Hooks | Endpoint |
|---|---|---|
| `teacher/api/queries.ts` | `useSessionsList(params)`, `useSessionDetail(id)`, `useCurrentQuestion(sessionId)` | `GET /v1/sessions` (paginated), `GET /v1/sessions/{id}`, `GET /v1/sessions/{id}/current` |
| `teacher/api/mutations.ts` | `useStartSessionMutation`, `useEndSessionMutation`, `useCreateSessionMutation` | `POST /v1/sessions/{id}/start`, `POST /v1/sessions/{id}/end`, `POST /v1/sessions` |

`SessionDTO` shape:
```ts
interface SessionDTO {
  id: string;
  title: string;
  courseId: string;
  teacherId: string;
  startsAt: Iso8601Date;
  endsAt: Iso8601Date | null;
  status: 'draft' | 'scheduled' | 'live' | 'ended';
  questionCount: number;
}
```

### 1.4 Available notification infrastructure

| Module | Hooks | Endpoint |
|---|---|---|
| `notifications/api/queries.ts` | `useNotifications(params)`, `useUnreadCount()` | `GET /v1/notifications`, `GET /v1/notifications/unread-count` |
| `notifications/api/mutations.ts` | `useMarkReadMutation`, `useMarkAllReadMutation` | `PATCH /v1/notifications/{id}/read`, `POST /v1/notifications/mark-all-read` |

### 1.5 Existing design system primitives (available for dashboard widgets)

| Component | Import path |
|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody`, `CardFooter` | `@/core/design-system/components/Card` |
| `Button` (7 variants, 3 sizes, loading state) | `@/core/design-system/components/Button` |
| `Spinner` (4 sizes, `role="status"`) | `@/core/design-system/components/Spinner` |
| `Skeleton`, `CardSkeleton` | `@/core/design-system/components/Skeleton` |
| `Badge` | `@/core/design-system/components/Badge` |
| `Avatar` | `@/core/design-system/components/Avatar` |
| `EmptyState`, `InlineEmptyState` | `@/core/design-system/components/EmptyState` |
| `ErrorBanner`, `InlineError` | `@/core/design-system/components/ErrorBanner` |
| `QuickActionButton` | `@/core/navigation/QuickActionButton` |

### 1.6 Existing teacher routing and navigation

| Concern | Detail |
|---|---|
| Route | `/teacher/dashboard` — lazy `TeacherDashboard` (from `@/modules/teacher-dashboard/TeacherDashboard` after Phase 2) |
| Workspace | `TeacherWorkspace` (lazy from `@/modules/teacher/workspace` → `TeacherWorkspaceRoot`) |
| Guards | `[{ maintenance }, { auth }, { session }, { role, allow: ['TEACHER', 'ADMIN'] }]` |
| Nav tree | "Teach" group: Dashboard (Home), Sessions (Calendar), Live Monitoring (Activity) |

---

## 2. Registry Analysis

### 2.1 Module Registry drift

| Source | Registry claims | Actual |
|---|---|---|
| Teacher module source files | 21 (from M30 Phase 2 update) | 21 — matches |
| Teacher dashboard page | Listed as Dashboard.tsx placeholder | 17-line placeholder — correct |
| API hooks | Listed as part of teacher module | Matches |

**Drift Notice:** None detected. The module registry is current after Module 30 Phase 2.

### 2.2 API Registry — services consumed by Teacher Dashboard

| Service | Port | Gateway prefix | Dashboard usage |
|---|---|---|---|
| Polling Service | 8082 | `/api/v1/quiz/...` | Session list (active + upcoming) |
| Notification Service | 8087 | `/api/v1/notifications/...` | Unread count + notification list |
| Question Generation | 8083 | `/api/v1/questions/...` | (optional) pending review count |

### 2.3 Route Registry

| Concern | Detail |
|---|---|
| Route id | `teacher-dashboard` (child of `teacher-root`) |
| Path | `/teacher/dashboard` |
| Lazy import | `@/modules/teacher/pages/Dashboard` → `TeacherDashboard` (will be updated to `@/modules/teacher-dashboard/TeacherDashboard`) |
| Guards | Inherited from `teacher-root`: maintenance → auth → session → role |

The route is fully wired. The lazy import path must be updated to point to the new module.

### 2.4 Query keys relevant to dashboard

```ts
queryKeys.polling.sessions.list(params)     // sessions list cache
queryKeys.notifications.unreadCount()        // unread badge cache
queryKeys.notifications.list(params)         // notification list cache
```

All three are already prefetched by `useTeacherPrefetch()` on workspace mount via:
- `queryClient.prefetchQuery(queryKeys.polling.sessions.list({}))` — from M30 RE-TCH-1
- `queryClient.prefetchQuery(queryKeys.notifications.unreadCount())`

---

## 3. Baseline Analysis (Student Home — Module 23)

### 3.1 Student Home composition pattern

```
StudentHome (page)
├── WelcomeBanner              → useStudentSession() → greeting + name
├── DashboardSummary           → useStudentMetrics() → 3 StatCards (accuracy, participation, streak)
├── ParticipationSnapshot      → useStudentMetrics() → detailed metrics card
├── NotificationSummary        → useUnreadCount() + useNotifications() → badge + latest 3
├── RecentActivity             → useNotifications() as proxy → timeline
└── LiveSessionShortcut        → hidden (no backend)
```

Key architectural decisions from M23:
- **Per-widget data ownership** — each widget fetches independently via TanStack Query
- **Per-widget loading** — each widget renders its own `Skeleton`
- **Per-widget error isolation** — one widget can error without affecting others
- **CSS Grid layout** — responsive grid with breakpoints
- **Zero new npm dependencies** — reuse design system

### 3.2 Teacher delta from student home baseline

| Aspect | Student Home (M23) | Teacher Dashboard (M31) |
|---|---|---|
| User data | `useStudentSession` → student metrics | `useTeacherSession` → teacher data |
| Summary | Analytics-based (accuracy, participation, streak) | Operations-based (sessions count, live sessions, pending review) |
| Activity | `useNotifications()` as activity proxy | `useNotifications()` as activity proxy |
| Live session | Hidden (no backend) | Active live session card (from session list) |
| Quick actions | None dedicated | Shortcut buttons to Create Session, Generate Questions |
| Pending review | N/A | Question sets pending review count |
| Notification summary | Same pattern | Same pattern |
| Welcome banner | Student-specific message | Teacher-specific message |

---

## 4. Backend Compatibility Analysis

### 4.1 Available endpoints for teacher dashboard widgets

| Method | Path | Returns | Used by widget | Status |
|---|---|---|---|---|
| `GET` | `/v1/sessions` | `OffsetPage<SessionDTO>` | Dashboard Summary, Active Sessions | ✅ Available |
| `GET` | `/v1/notifications/unread-count` | `{ count: number }` | Notification Summary | ✅ Available |
| `GET` | `/v1/notifications` | `CursorPage<NotificationDTO>` | Recent Activity, Notification Summary | ✅ Available |

### 4.2 Missing endpoints (documented for future)

| Endpoint needed | Business feature | Priority |
|---|---|---|
| `GET /v1/review/pending?teacherId={id}` | Pending Review Summary | **High** — no teacher-specific pending review endpoint exists |
| `GET /v1/analytics/classroom/{id}/summary` | Dashboard Summary → classroom-level operational metrics | Medium |

### 4.3 Backend compatibility verdict

**Partially compatible.** The sessions and notifications endpoints support four of the seven required business features fully. The "Pending Review Summary" widget requires a backend endpoint that does not exist — it will render as a placeholder showing "Not available yet" with documentation of the gap. The "Dashboard Summary" will use session counts (live, scheduled, ended) as operational metrics rather than analytics-based metrics.

**No backend contract changes are required for Phase 2.** Missing-feature widgets display empty/placeholder states.

---

## 5. Engineering Decisions

### 5.1 Module location

**Decision: Create a `teacher-dashboard/` module at `src/modules/teacher-dashboard/`, peer to `student-home/`. The route registry lazy import changes from `@/modules/teacher/pages/Dashboard` to `@/modules/teacher-dashboard/TeacherDashboard`.**

| Alternative | Considered | Rejected because |
|---|---|---|
| New `teacher-dashboard/` module | **Selected** | Follows the established feature-module pattern (student-home, student-profile, student-notifications, etc.); clean separation from teacher workspace infrastructure; avoids bloating the teacher module with 12 feature directories |
| In-place rewrite of `Dashboard.tsx` | considered | Teacher module would accumulate widget components, utils, and tests for 12 pages — mixing workspace infrastructure with feature code |
| New `teacher-features/` aggregate module | considered | Would become a dumping ground; modules should be single-focus |

The route registry lazy import for `/teacher/dashboard` must change from `@/modules/teacher/pages/Dashboard` to `@/modules/teacher-dashboard/TeacherDashboard`.

### 5.2 Widget composition

**Decision: Each dashboard widget is an independent, self-contained component that owns its data fetching, loading state, error state, and empty state.**

Same pattern as Student Home (M23):

```
TeacherDashboard (page)
├── TeacherWelcomeBanner         → useTeacherSession() → greeting
├── DashboardSummary             → useSessionsList() → session counts (live, scheduled, today)
├── ActiveSessionSummary         → useSessionsList() → currently live session card
├── RecentClassroomActivity      → useNotifications() proxy → activity timeline
├── PendingReviewSummary         → useSessionsList() + hidden (no endpoint) → question sets pending
├── NotificationSummary          → useUnreadCount() + useNotifications() → badge + latest
└── QuickActionShortcuts         → static links to Create Session, Generate Questions, View Notifications
```

### 5.3 Dashboard layout

```tsx
// Responsive CSS Grid
<main role="main" aria-label="Teacher dashboard">
  <TeacherWelcomeBanner />
  
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
    {/* DashboardSummary — 3 stat cards spanning grid */}
  </div>
  
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
    {/* ActiveSessionSummary — left column */}
    {/* PendingReviewSummary — right column */}
  </div>
  
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
    {/* RecentClassroomActivity — left column */}
    {/* NotificationSummary — right column */}
  </div>
  
  <div className="mt-6">
    {/* QuickActionShortcuts — horizontal row of action buttons */}
  </div>
</main>
```

Breakpoints:
- **Mobile (<768px):** Single column, all widgets stack vertically
- **Tablet (768-1023px):** 2-column for content widgets, 3-column for stat cards
- **Desktop (≥1024px):** 3-column stats row, 2-column content rows, full-width quick actions

### 5.4 Refresh strategy

| Widget | Query | staleTime | Refetch on focus | Notes |
|---|---|---|---|---|
| DashboardSummary | `useSessionsList` | 30s | Yes | Number of sessions by status changes infrequently |
| ActiveSessionSummary | `useSessionsList` | 30s | Yes | Relies on session status; 30s is acceptable |
| RecentClassroomActivity | `useNotifications({ limit: 5 })` | 60s | Yes | Notification staleTime |
| PendingReviewSummary | `useSessionsList` | 30s | Yes | Same as dashboard summary |
| NotificationSummary | `useUnreadCount` + `useNotifications({ limit: 3 })` | 30s / 60s | Yes | Uses existing notification hooks |

**WS-driven refresh:** `useTeacherNotificationsBridge()` already invalidates `queryKeys.notifications.*` on STOMP push, so notification widgets update in real time without polling.

**No new polling or interval-based refresh.** Existing TanStack Query config with focus refetch is sufficient.

### 5.5 Lazy loading

**Decision: No additional lazy loading.** The dashboard page itself is already lazy-loaded via route registry. Widgets within the page are small enough that further code splitting adds overhead without benefit.

### 5.6 Cache strategy

**Decision: No new caching layer.** All dashboard data flows through existing TanStack Query hooks:
- `useSessionsList()` — sessions cache (30s staleTime, 5min gcTime)
- `useUnreadCount()` — notification count cache (30s staleTime)
- `useNotifications()` — notification list cache (60s staleTime)

TanStack Query deduplicates identical queries across widgets (both `DashboardSummary` and `ActiveSessionSummary` use `useSessionsList()` with the same params — one HTTP request).

### 5.7 Responsive behavior

| Breakpoint | Columns | Behavior |
|---|---|---|
| `< 768px` (mobile) | 1 column | Widgets stack vertically; stat cards full width |
| `768-1023px` (tablet) | 2 columns | Stat cards in 2-col grid; content side by side |
| `≥ 1024px` (desktop) | 3+2+2+1 | Stat cards 3-col; content 2-col; quick actions full width |

### 5.8 Skeleton loading

Per-widget skeleton loading (same pattern as M23):

| Widget | Skeleton type |
|---|---|
| DashboardSummary | 3x `CardSkeleton` in a row |
| ActiveSessionSummary | `CardSkeleton` with shimmer |
| RecentClassroomActivity | `ListSkeleton` — 5 shimmer rows |
| PendingReviewSummary | `CardSkeleton` — single card |
| NotificationSummary | `CardSkeleton` — 3 shimmer rows |
| QuickActionShortcuts | 3x button-shaped `Skeleton` |

No page-level spinner. Widgets appear progressively as data arrives.

### 5.9 Widget reuse vs creation

| Widget | Action | Rationale |
|---|---|---|
| `StatCard` | **Reuse** from `student-home/components/StatCard.tsx` | Identical pattern; no teacher-specific difference |
| `NotificationSummary` | **Reuse** directly | No teacher-specific pattern; identical to student version |
| `RecentActivity` | **Reuse** pattern; teacher-specific content | Same notification-proxy pattern, different subtitle |
| `WelcomeBanner` | **Reuse** pattern via `useTeacherSession` | Same greeting pattern, teacher-specific subtitle |

Since `StatCard`, `NotificationSummary`, and `RecentActivity` live in `student-home/`, the teacher dashboard will **re-import** from `@/modules/student-home` (exceptions: barrier rule says modules can't import siblings). 

**Decision: Create teacher-specific widget components.** Following the architectural rule that modules never import siblings, the teacher dashboard will have its own versions of widget components. This avoids violating the `modules → core → common` dependency direction.

| Alternative | Considered | Rejected because |
|---|---|---|
| Extract shared widgets to `core/design-system` | considered | Widgets are presentation + data-fetching composition, not pure UI — violates core layer purity |
| Import from `student-home` | considered | Violates module dependency rule: `modules/teacher → modules/student-home` is not allowed |
| Teacher-specific components | **Selected** | Clean dependency graph; teacher can evolve independently |

### 5.10 Pending Review Summary — backend gap handling

**Decision: The Pending Review Summary widget renders when data is available, or shows a placeholder "Not available yet" state when the backend endpoint is missing.**

The Question Review Service (`:8084`) does not expose a TEACHER-scoped pending count. Only ADMIN has `GET /v1/review/pending`. The widget will attempt to determine pending status from available data (sessions or question sets), but if no endpoint exists, it renders a disabled-state card with documentation of the gap.

Implementation approaches (ordered by preference):
1. **Best:** Backend adds `GET /v1/questions/sets/pending-count` (requires backend change)
2. **Fallback:** Show "Pending review summary coming soon" with EmptyState
3. **Last resort:** Hide the widget entirely

---

## 6. Widget Architecture

### 6.1 TeacherWelcomeBanner

```
→ useTeacherSession() → { fullName }
→ Renders: greeting + name + teacher-specific subtitle
→ States: always renders (derived from authStore, no async)
```

### 6.2 DashboardSummary

```
→ useSessionsList({}) → OffsetPage<SessionDTO>
→ Computes: live count, scheduled count, ended count (today)
→ Renders: 3 StatCard components in responsive grid
  - "Active Sessions" → count of sessions with status='live'
  - "Upcoming Sessions" → count of sessions with status='scheduled'
  - "Today's Sessions" → count of sessions with status='live' | 'ended' with startsAt today
→ Loading: 3x CardSkeleton
→ Error: 3x InlineError
→ Empty: All three show "0"
```

### 6.3 ActiveSessionSummary

```
→ useSessionsList({}) → filter status === 'live', take first
→ Renders: Card with session title, start time, question count
  - If active: "Go to Live Monitoring" CTA button → /teacher/live-monitoring/:sessionId
  - If no active session: "No live session active" EmptyState
→ Loading: CardSkeleton
→ Error: InlineError with retry
```

### 6.4 RecentClassroomActivity

```
→ useNotifications({ limit: 5 }) → CursorPage<NotificationDTO>
→ Renders: timeline-style activity feed (same visual as M23's RecentActivity)
  - Each item: icon (by kind), title, body preview, relative timestamp
  - "View all activity" link → /teacher/notifications
→ Loading: ListSkeleton
→ Error: InlineError with retry
→ Empty: EmptyState "No recent activity"
```

### 6.5 PendingReviewSummary

```
→ useSessionsList({}) → (fallback: no dedicated endpoint)
→ Renders: Card with pending review count (when endpoint exists)
  - Placeholder: "Pending review summary coming soon" with EmptyState
→ Loading: CardSkeleton
→ Error: InlineError
→ Empty: "No items pending review"
```

### 6.6 NotificationSummary

```
→ useUnreadCount() → { count }
→ useNotifications({ limit: 3 }) → CursorPage<NotificationDTO>
→ Renders:
  - Card with Bell icon, title "Notifications"
  - Unread count badge
  - Latest 3 notification items (title + relative time)
  - "View all notifications" link → /teacher/notifications
→ Loading: Skeleton rows
→ Error: InlineError
→ Empty: "No notifications"
```

### 6.7 QuickActionShortcuts

```
→ No data fetching (static)
→ Renders: row of QuickActionButton or Button components
  - "Create Session" → /teacher/sessions (navigate to create)
  - "Generate Questions" → /teacher/question-generation
  - "View Notifications" → /teacher/notifications
  - "View Sessions" → /teacher/sessions
→ States: always renders (static)
```

---

## 7. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/teacher-dashboard/context.md` | This file | — |
| `src/modules/teacher-dashboard/TeacherDashboard.tsx` | Dashboard page composition (grid layout, widget placement) | 60 |
| `src/modules/teacher-dashboard/components/TeacherWelcomeBanner.tsx` | Greeting banner with teacher name | 25 |
| `src/modules/teacher-dashboard/components/DashboardSummary.tsx` | Session count stat cards row | 55 |
| `src/modules/teacher-dashboard/components/ActiveSessionSummary.tsx` | Active live session card | 60 |
| `src/modules/teacher-dashboard/components/RecentClassroomActivity.tsx` | Notifications-as-activity timeline | 100 |
| `src/modules/teacher-dashboard/components/PendingReviewSummary.tsx` | Pending review count card (placeholder) | 45 |
| `src/modules/teacher-dashboard/components/NotificationSummary.tsx` | Unread count badge + latest 3 | 85 |
| `src/modules/teacher-dashboard/components/QuickActionShortcuts.tsx` | Quick action button row | 35 |
| `src/modules/teacher-dashboard/utils/relativeTime.ts` | Relative time formatting helper | 32 |
| `src/modules/teacher-dashboard/__tests__/TeacherDashboard.test.tsx` | Dashboard render + widget tests | 80 |
| `src/modules/teacher-dashboard/__tests__/DashboardSummary.test.tsx` | Summary widget with mocked sessions | 60 |
| `src/modules/teacher-dashboard/__tests__/ActiveSessionSummary.test.tsx` | Active session card tests | 50 |
| `src/modules/teacher-dashboard/__tests__/NotificationSummary.test.tsx` | Notification widget tests | 60 |
| `src/modules/teacher-dashboard/__tests__/RecentClassroomActivity.test.tsx` | Activity widget tests | 50 |
| `src/modules/teacher-dashboard/__tests__/PendingReviewSummary.test.tsx` | Pending review widget tests | 35 |
| `src/modules/teacher-dashboard/__tests__/QuickActionShortcuts.test.tsx` | Quick action button tests | 30 |
| `src/modules/teacher-dashboard/__tests__/relativeTime.test.ts` | Relative time utility tests | 25 |
| `src/modules/teacher-dashboard/index.ts` | Barrel export | 10 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Change lazy import `TeacherDashboard` from `@/modules/teacher/pages/Dashboard` to `@/modules/teacher-dashboard/TeacherDashboard` |
| `docs/constitution/06-module-registry.md` | Add teacher-dashboard module entry; update teacher module page count (remove Dashboard → 11 pages) |
| `docs/constitution/07-api-registry.md` | Add teacher dashboard as consumer of sessions list + notifications endpoints |

### No files to remove

---

## 8. Dependencies

**Zero new npm dependencies.** All needed packages are already in `package.json`:

```json
"react": "^18.3.1",
"react-router-dom": "^6.27.0",
"@tanstack/react-query": "^5.59.0",
"zustand": "^4.5.5",
"lucide-react": "^0.453.0"
```

The implementation uses only existing design system components (`Card`, `Button`, `Badge`, `Spinner`, `Skeleton`, `EmptyState`, `InlineError`) from `@/core/design-system/components`.

---

## 9. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| No pending review count endpoint for teacher | Widget shows placeholder state; documented as backend gap | Medium |
| StatCard / NotificationSummary duplication with student-home | Teacher-specific components keep clean dependency graph; slight code duplication accepted | Low |
| Sessions list is fetched twice (DashboardSummary + ActiveSessionSummary) | TanStack Query deduplication — both hooks share the same `queryKey` and `queryFn`, resulting in one HTTP request | Low (already mitigated) |
| Notifications list fetched twice (RecentActivity + NotificationSummary) | TanStack Query deduplication — same mitigation | Low (already mitigated) |
| No "sessions today" computation endpoint | Frontend filters `useSessionsList` response by date; all `SessionDTO` data available client-side | Low |
| TeacherWorkspaceRoot already prefetches sessions + unread | Widgets find prefetched data in cache and render without loading state | Low (positive) |
| Route change / teacher/dashboard lazy import path | Route registry change required: `@/modules/teacher/pages/Dashboard` → `@/modules/teacher-dashboard/TeacherDashboard` | Low |
| Module sibling import rule prevents StatCard reuse | Teacher-specific StatCard created; slight code duplication with student-home | Low |

---

## 10. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-TD-1 — Pending review endpoint

When the Question Review Service exposes `GET /v1/review/pending?teacherId={id}` or the Question Generation Service exposes pending count, replace the `PendingReviewSummary` placeholder with real data.

- **Benefits:** Teachers see how many of their submitted questions await review.
- **Estimated impact:** Low (frontend), Medium (backend).

### RE-TD-2 — Classroom analytics summary

When the Analytics Service exposes `GET /v1/analytics/classroom/{id}/summary` with operational metrics (active students today, responses collected, average score), expand `DashboardSummary` with analytics-based stat cards.

- **Benefits:** Richer operational overview.
- **Estimated impact:** Low.

### RE-TD-3 — Active session auto-refresh

When a live session is active, poll `useSessionsList` more aggressively (5s) to detect session state changes (ended by teacher from another device).

- **Benefits:** Live-aware dashboard.
- **Trade-offs:** Slightly higher API traffic during sessions.
- **Estimated impact:** Low.

### RE-TD-4 — Trend indicators on stat cards

When historical comparison data becomes available, add trend arrows (↑↓→) to session count stat cards (e.g., "3 live sessions ↑ 1 from yesterday").

- **Benefits:** At-a-glance trend awareness.
- **Estimated impact:** Low.

### RE-TD-5 — Drag-to-reorder widgets

Allow teachers to reorder dashboard widgets via drag-and-drop, persisted to a user preference store.

- **Benefits:** Personalization.
- **Trade-offs:** Increases complexity significantly.
- **Estimated impact:** High.

---

## 11. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: dashboard lives at `src/modules/teacher-dashboard/TeacherDashboard.tsx`
- [ ] Dashboard composition: page composes 7 widgets in responsive grid
- [ ] Widget independence: each widget fetches its own data, handles its own states
- [ ] Backend compatibility: uses only existing endpoints (`sessions`, `notifications`)
- [ ] Prohibited features: no analytics calculations, no student categorization, no live monitoring, no question editing, no review processing, no AI recommendations, no admin functionality
- [ ] No LMS features: no homework, courses, assignments, continue learning
- [ ] Loading: per-widget skeleton loading (no page-level spinner)
- [ ] Error: per-widget `InlineError` with retry (no page-level error)
- [ ] Notifications integration: reuses `useNotifications()`, `useUnreadCount()` from notification module
- [ ] No sibling module imports: teacher dashboard does not import from student-home
- [ ] Route integration: lazy import path updated in `routeRegistry.ts`
- [ ] Typecheck: zero new TypeScript errors
- [ ] Testing: widget-level tests with mocked TanStack Query
- [ ] Maintainability: zero new npm dependencies, zero new API services
- [ ] Accessibility: `role="main"`, `aria-label` on dashboard, screen-reader-friendly skeletons

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
