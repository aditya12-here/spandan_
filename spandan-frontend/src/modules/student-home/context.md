# Spandan Frontend — Student Home Module (Context)

> Phase 1 deliverable — existing frontend analysis, existing
> dashboard analysis, backend compatibility analysis, dashboard
> architecture, widget composition strategy, loading strategy,
> error handling strategy, engineering decisions, files to create,
> files to modify, dependencies, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Student home page — current state

The student landing page (`/student/home`) is a 17-line placeholder:

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/student/pages/Home.tsx` | 17 | Single `<Card>` with "Welcome back" text |
| `src/modules/student/pages/LiveSession.tsx` | 17 | Placeholder card |
| `src/modules/student/pages/Analytics.tsx` | 17 | Placeholder card |
| `src/modules/student/pages/Leaderboard.tsx` | 17 | Placeholder card |

**No data fetching, no dashboard widgets, no activity feed, no notification integration exist today.** The page is purely decorative.

### 1.2 Existing analytics infrastructure

| File | Purpose |
|---|---|
| `src/modules/student/api/analyticsService.ts` | `studentAnalyticsService`: `metrics()`, `leaderboard()`, `historical()` |
| `src/modules/student/api/queries.ts` | `useStudentMetrics()` (staleTime 30s), `useLeaderboard()` (staleTime 10s) |
| `src/modules/student/api/index.ts` | Public surface re-export |

**`StudentMetricsDTO`** — the only analytics data available for the dashboard:

```ts
interface StudentMetricsDTO {
  accuracy: number;
  participation: number;
  averageResponseTimeMs: number;
  streak: number;
  correctCount: number;
  incorrectCount: number;
  notAnsweredCount: number;
}
```

### 1.3 Existing notifications infrastructure

| File | Purpose |
|---|---|
| `src/modules/notifications/api/notificationsService.ts` | CRUD for notifications |
| `src/modules/notifications/api/queries.ts` | `useNotifications()` (staleTime 60s), `useUnreadCount()` (staleTime 30s) |
| `src/modules/notifications/api/mutations.ts` | `useMarkReadMutation()`, `useMarkAllReadMutation()` |

### 1.4 Existing student workspace infrastructure (Module 22)

| Component/Hook | Purpose |
|---|---|
| `StudentWorkspaceRoot` | Composition root — wraps ErrorBoundary + WorkspaceLoader + WorkspaceLayout + Outlet |
| `useStudentNotificationsBridge` | STOMP subscription → invalidates `queryKeys.notifications.all` on message |
| `useStudentPrefetch` | Warms analytics + unread count cache on workspace mount |
| `useStudentSession` | Facade: `{ userId, role, fullName, email, currentPath, isLiveSessionActive, activeSessionId }` |

### 1.5 Existing routing and navigation

| Concern | Detail |
|---|---|
| Route | `/student/home` — lazy `StudentHome` (from `@/modules/student/pages/Home`) |
| Workspace | `StudentWorkspace` (lazy from `@/modules/student/workspace` → `StudentWorkspaceRoot`) |
| Guards | `[{ maintenance }, { auth }, { session }, { role, allow: ['STUDENT'] }]` |
| Nav tree | "Learn" group: Home (end icon), Live Session, Analytics, Leaderboard, Learning Support |

### 1.6 Existing design system primitives

Available for dashboard widgets:

| Component | Import path |
|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody`, `CardFooter` | `@/core/design-system/components/Card` |
| `Button` (7 variants, 3 sizes, loading state) | `@/core/design-system/components/Button` |
| `Spinner` (4 sizes, `role="status"`) | `@/core/design-system/components/Spinner` |
| `Skeleton`, `CardSkeleton`, `DashboardSkeleton` | `@/core/design-system/components/Skeleton` |
| `Badge` | `@/core/design-system/components/Badge` |
| `Avatar` | `@/core/design-system/components/Avatar` |
| `EmptyState`, `InlineEmptyState` | `@/core/design-system/components/EmptyState` |
| `ErrorBanner`, `InlineError` | `@/core/design-system/components/ErrorBanner` |
| `MetricCard` | `@/core/design-system/components/Card/variants` |

---

## 2. Existing Dashboard Analysis

### 2.1 No dashboard exists

Spandan currently has **no student dashboard**. The student module's 7 feature pages are all 17-line placeholders. There is no:
- Dashboard layout
- Widget system
- Summary card pattern
- Activity feed component
- Participation visualization

### 2.2 What exists that could serve as dashboard primitives

| Primitive | Available? | Notes |
|---|---|---|
| Metrics query (`useStudentMetrics`) | ✅ | Returns `StudentMetricsDTO` |
| Unread count query (`useUnreadCount`) | ✅ | Returns `{ count }` |
| Notifications list (`useNotifications`) | ✅ | Returns `CursorPage<NotificationDTO>` |
| Prefetch on workspace mount (`useStudentPrefetch`) | ✅ | Caches analytics + unread count |
| STOMP invalidation (`useStudentNotificationsBridge`) | ✅ | Invalidates notification cache on push |
| Session info (`useStudentSession`) | ✅ | userId, role, isLiveSessionActive |

### 2.3 What is missing

| Feature | Missing? | Notes |
|---|---|---|
| Sessions attended count | ✅ Missing | Not in `StudentMetricsDTO`. Requires backend endpoint addition. |
| Recent activity feed | ✅ Missing | No `/v1/analytics/activity` endpoint. `useNotifications` used as proxy. |
| Quick/Late correct/incorrect breakdown | ✅ Missing | Not in `StudentMetricsDTO`. Requires backend endpoint addition. |
| Live session active detection | ✅ Missing | No API to check if a live session is currently active. No live session service exists. |

### 2.4 Verdict

The current `StudentMetricsDTO` provides **three of the five required business features**:
- ✅ **Dashboard Summary**: `accuracy`, `participation`, `streak` available. `sessionsAttended` missing.
- ❌ **Recent Activity**: No dedicated endpoint. Notifications used as proxy.
- ✅ **Notification Summary**: Fully supported via existing notification hooks.
- ⚠️ **Participation Snapshot**: `accuracy`, `participation`, `streak` available. Quick/late breakdown missing.
- ❌ **Live Session Shortcut**: No backend support. Hidden unless backend provides it.

---

## 3. Backend Compatibility Analysis

### 3.1 Available endpoints

| Method | Path | Returns | Used by widget |
|---|---|---|---|
| GET | `/v1/analytics/students/{id}/metrics` | `StudentMetricsDTO` | SummaryCards, ParticipationSnapshot |
| GET | `/v1/notifications/unread-count` | `{ count: number }` | NotificationSummary |
| GET | `/v1/notifications` | `CursorPage<NotificationDTO>` | NotificationSummary, RecentActivity (proxy) |

### 3.2 Missing endpoints (documented for future)

| Endpoint needed | Business feature | Priority |
|---|---|---|
| `GET /v1/analytics/students/{id}/sessions-attended` | Dashboard Summary → Sessions Attended | Medium |
| `GET /v1/analytics/students/{id}/participation-detail` | Participation Snapshot → Quick/Late breakdown | Low |
| `GET /v1/analytics/students/{id}/activity` | Recent Activity → sessions, discussions, resources | Medium |
| `GET /v1/live-sessions/active` | Live Session Shortcut | Low |

### 3.3 Backend compatibility verdict

**Partially compatible.** The three existing endpoints (`metrics`, `unread-count`, `notifications`) support the core dashboard. Features without backend support are documented as gaps and either hidden (live session), proxied (notifications as activity), or displayed with available data (summary without sessions-attended count).

**No backend contract changes are required for Phase 2.** Missing features are surfaced as empty states or omitted widgets.

---

## 4. Dashboard Architecture

### 4.1 Module location

**Decision: `src/modules/student-home/` — a new module, peer to `student/`.**

| Alternative | Considered | Rejected because |
|---|---|---|
| Replace `src/modules/student/pages/Home.tsx` | considered | Consistent with other student pages, but student home has distinct widget architecture, loading strategy, and test surface that warrants its own module boundary |
| Inline in `src/modules/student/pages/` | considered | Barrel exports, widget sub-components, and API extensions would clutter the student module; clear separation of concerns favors a new module |

The route registry's lazy import for `StudentHome` will change from `@/modules/student/pages/Home` to `@/modules/student-home/StudentHome`.

### 4.2 Widget architecture

Each dashboard widget is an **independent, self-contained component** that owns its data fetching, loading state, error state, and empty state. This follows the same pattern as the rest of the codebase (per-component data ownership via TanStack Query).

```
StudentHome (page)
├── DashboardSummary         → useStudentMetrics()
│   ├── StatCard (accuracy)
│   ├── StatCard (participation)
│   ├── StatCard (streak)
│   └── StatCard (sessionsAttended — hidden, no data)
├── ParticipationSnapshot    → useStudentMetrics()
│   └── StatCard(s) for each available metric
├── NotificationSummary     → useUnreadCount() + useNotifications()
│   ├── UnreadBadge
│   └── NotificationPreview
├── RecentActivity          → useNotifications() (proxy)
│   └── ActivityItem (per notification)
└── LiveSessionShortcut     → hidden (no backend support)
```

**Composition principle:** The `StudentHome` page composes widgets in a responsive CSS Grid. Widgets do not share state — each fetches independently. This minimizes re-renders and allows partial failure (one widget can error while others render).

### 4.3 Widget data ownership

| Widget | Hook | Data | staleTime | Error handling |
|---|---|---|---|---|
| `DashboardSummary` | `useStudentMetrics()` | StudentMetricsDTO | 30s | Per-widget fallback card |
| `ParticipationSnapshot` | `useStudentMetrics()` | StudentMetricsDTO | 30s | Per-widget fallback card |
| `NotificationSummary` | `useUnreadCount()` + `useNotifications()` | count + NotificationDTO[] | 30s / 60s | Per-widget fallback card |
| `RecentActivity` | `useNotifications()` | NotificationDTO[] | 60s | Per-widget fallback card / EmptyState |

### 4.4 Grid layout

```tsx
// Responsive CSS Grid
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
  {/* DashboardSummary — 4 stat cards, 1 per grid cell */}
</div>
<div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
  {/* ParticipationSnapshot — left column */}
  {/* NotificationSummary — right column */}
</div>
<div className="mt-6">
  {/* RecentActivity — full width */}
</div>
```

Breakpoints:
- **Mobile (<768px):** Single column, widgets stack vertically
- **Tablet (768-1023px):** 2-column grid for stat cards, content widgets side by side
- **Desktop (≥1024px):** 4-column grid for stat cards, 2-column for content sections

---

## 5. Widget Composition Strategy

### 5.1 StatCard

A reusable presentational component:

```tsx
interface StatCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  loading?: boolean;
  error?: string | null;
}
```

- Displays a single metric with label, value, optional icon, optional trend indicator
- When loading: renders `Skeleton` (via `CardSkeleton`)
- When error: renders inline error via `InlineError`
- Accessible: `role="region"`, `aria-label={label}`, announces value changes

### 5.2 DashboardSummary

Composes 3-4 `StatCard` instances in a responsive grid row.

- Accuracy card: `metrics.accuracy` formatted as percentage (e.g., "85%")
- Participation card: `metrics.participation` formatted as percentage (e.g., "72%")
- Streak card: `metrics.streak` formatted as number with "🔥 correct" suffix
- Sessions Attended card: **hidden** — no backend data available

### 5.3 ParticipationSnapshot

A single card showing the available metrics from `StudentMetricsDTO`:

- Accuracy
- Participation
- Current Correct Streak
- Correct Count / Incorrect Count / Not Answered Count

Rendered as a list or mini-grid within a `Card`. Quick/Late breakdown sections show "Not available yet" empty state.

### 5.4 NotificationSummary

A card showing:
- Unread count as a prominent badge
- Latest 3 notifications as a compact list
- "View all notifications" link → `/student/notifications`

Each notification item shows: `kind` (icon), `title`, `createdAt` (relative), and `read` status.

### 5.5 RecentActivity

Uses `useNotifications()` as a proxy for recent activity (since no activity endpoint exists).

Shows:
- Latest 5 notifications rendered as timeline-style items
- Each item: icon (based on `kind`), title, body preview, timestamp
- "No recent activity" empty state when list is empty
- "View all activity" link → `/student/notifications`

### 5.6 LiveSessionShortcut

**Hidden by default.** Renders nothing when no backend support is detected. If a future backend endpoint (`/v1/live-sessions/active`) is added and returns an active session, this widget renders a prominent card with "Join Live Session" button navigating to `/student/live-session/:sessionId`.

---

## 6. Loading Strategy

### 6.1 Per-widget skeleton loading

Rather than a single page-level spinner, each widget shows its own skeleton:

| Widget | Skeleton type | Visual |
|---|---|---|
| `DashboardSummary` | 4x `CardSkeleton` in a row | Placeholder card with shimmer |
| `ParticipationSnapshot` | `CardSkeleton` | Placeholder card |
| `NotificationSummary` | `CardSkeleton` | Placeholder card with 3 shimmer lines |
| `RecentActivity` | `ListSkeleton` | 5 shimmer rows |

### 6.2 Why per-widget over page-level

| Strategy | Considered | Rejected because |
|---|---|---|
| Per-widget skeleton | **Selected** | Partial failure; widgets appear progressively; no single loading wall |
| Page-level skeleton (DashboardSkeleton) | considered | All-or-nothing; hides fast widgets behind slow ones |
| Suspense boundary | considered | Widgets don't suspend (no `lazy`) — Suspense adds no benefit |

### 6.3 Prefetch integration

`useStudentPrefetch()` (from Module 22) already warms the cache for:
- `queryKeys.analytics.studentSummary(userId)`
- `queryKeys.notifications.unreadCount()`

When `DashboardSummary` mounts, `useStudentMetrics()` finds the prefetched data in cache and renders synchronously (no loading state). The same applies to `NotificationSummary` via `useUnreadCount()`.

The notifications list (`queryKeys.notifications.list()`) is **not** prefetched — it's fetched on demand by `RecentActivity` and `NotificationSummary` with a 60s stale time.

---

## 7. Error Handling Strategy

### 7.1 Per-widget error isolation

Each widget catches its own data-fetching errors and renders a widget-level error state. This prevents one failed widget (e.g., metrics API down) from taking down the entire dashboard.

| Widget | Error state |
|---|---|
| `DashboardSummary` | Each `StatCard` shows `InlineError` with "Failed to load" + retry button |
| `ParticipationSnapshot` | `InlineError` inside the card |
| `NotificationSummary` | `InlineError` with "Notifications unavailable" |
| `RecentActivity` | `InlineError` with "Activity unavailable" |

### 7.2 Widget error recovery

Each widget that uses `useQuery` benefits from TanStack Query's built-in retry (2 retries, exponential backoff). The user can also click a "Retry" button inside the widget's `InlineError` which calls `refetch()`.

### 7.3 Page-level error boundary

The existing `ErrorBoundary` in `StudentWorkspaceRoot` wraps the entire workspace. If a rendering error occurs (not a data error), the `StudentWorkspaceErrorFallback` renders with "Try again" and "Back to dashboard" options.

---

## 8. Engineering Decisions

### 8.1 Widget independence

**Decision: each widget fetches its own data via independent TanStack Query hooks.**

| Alternative | Considered | Rejected because |
|---|---|---|
| Single `useQuery` at page level, distribute to children | considered | Tight coupling; one hook's loading/error state affects all children; defeats partial-failure |
| React Context with a dashboard data provider | considered | Over-engineered for a single page; context re-render storms |
| Per-widget hooks | **Selected** | Each widget manages its own lifecycle; caching deduplicates identical queries; testable in isolation |

### 8.2 Notifications as activity proxy

**Decision: use `useNotifications()` for both `NotificationSummary` and `RecentActivity`. The `RecentActivity` widget renders notifications in a timeline style, acknowledging they are notifications, not classroom activity.**

The approved specification requires "Recent Activity" showing sessions, participation, discussions, and learning resources. Since no backend endpoint provides this, notifications are the closest available data. The widget labels items as "Recent notifications" rather than "Recent activity" to set accurate expectations.

### 8.3 No new API hooks

**Decision: Student Home does not create new query hooks or services.** It consumes existing hooks:
- `useStudentMetrics()` from `@/modules/student/api`
- `useUnreadCount()` from `@/modules/notifications/api`
- `useNotifications()` from `@/modules/notifications/api`

If future endpoints are added (activity feed, sessions attended count), new hooks can be added to the relevant API modules.

### 8.4 MetricCard vs StatCard

**Decision: use a custom `StatCard` component rather than the existing `MetricCard` from `Card/variants`.**

| Alternative | Considered | Rejected because |
|---|---|---|
| `MetricCard` from design system | considered | `MetricCard` is designed for single-number emphasis with no trend/icon support; doesn't match the summary card design |
| Custom `StatCard` | **Selected** | Lightweight, flexible, supports loading/error/empty states natively, matches the dashboard's specific design |

`StatCard` is a presentational component with no business logic. It lives in `src/modules/student-home/components/StatCard.tsx`.

### 8.5 Relative time formatting

**Decision: use a simple relative time utility rather than a library like `date-fns` or `dayjs`.**

Spandan's `package.json` does not include a date utility library. Adding one is overkill for a single relative-time display. A 10-line helper function handles "5m ago", "2h ago", "3d ago" patterns.

### 8.6 Responsive grid vs flexbox

**Decision: CSS Grid for the dashboard layout.**

| Alternative | Considered | Rejected because |
|---|---|---|
| Flexbox with wrapping | considered | Uneven card heights; hard to maintain alignment across rows |
| CSS Grid | **Selected** | Predictable cell alignment; column-span support; consistent gap |

---

## 9. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/student-home/StudentHome.tsx` | Dashboard page composition (grid layout, widget placement) | 80 |
| `src/modules/student-home/components/StatCard.tsx` | Reusable stat display with loading/error states | 60 |
| `src/modules/student-home/components/DashboardSummary.tsx` | Summary stat cards row (accuracy, participation, streak) | 50 |
| `src/modules/student-home/components/ParticipationSnapshot.tsx` | Detailed participation breakdown card | 60 |
| `src/modules/student-home/components/NotificationSummary.tsx` | Unread count badge + latest 3 notifications + "view all" | 80 |
| `src/modules/student-home/components/RecentActivity.tsx` | Recent activity timeline (uses notifications as proxy) | 70 |
| `src/modules/student-home/components/LiveSessionShortcut.tsx` | Hidden by default; conditional live session join button | 30 |
| `src/modules/student-home/components/WelcomeBanner.tsx` | Greeting banner with student name | 25 |
| `src/modules/student-home/utils/relativeTime.ts` | Relative time formatting helper | 15 |
| `src/modules/student-home/__tests__/StudentHome.test.tsx` | Dashboard render + responsive tests | 80 |
| `src/modules/student-home/__tests__/StatCard.test.tsx` | StatCard loading/error/empty states | 60 |
| `src/modules/student-home/__tests__/DashboardSummary.test.tsx` | Summary widget with mocked metrics | 60 |
| `src/modules/student-home/__tests__/NotificationSummary.test.tsx` | Notification widget with mocked data | 60 |
| `src/modules/student-home/__tests__/RecentActivity.test.tsx` | Activity widget with mocked data | 50 |
| `src/modules/student-home/__tests__/relativeTime.test.ts` | Relative time utility tests | 30 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Change lazy import `StudentHome` from `@/modules/student/pages/Home` to `@/modules/student-home/StudentHome` |
| `src/core/navigation/registry/workspaceNavRegistry.ts` | No change needed (nav item references `/student/home` path, not module path) |

### Files to create at the end (per BARREL FILE RULE)

| Path | Action |
|---|---|
| `src/modules/student-home/index.ts` | Barrel: export `StudentHome`, all components, utilities |

The barrel is **created last** after every student-home file is in place.

---

## 10. Dependencies

**Zero new npm dependencies.** All needed packages are already in `package.json`:

```json
"react": "^18.3.1",
"react-router-dom": "^6.27.0",
"@tanstack/react-query": "^5.59.0",
"zustand": "^4.5.5"
```

The implementation uses only existing design system components (`Card`, `Button`, `Spinner`, `Skeleton`, `Badge`, `EmptyState`, `InlineError`) from `@/core/design-system/components`.

---

## 11. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| No "sessions attended" metric in `StudentMetricsDTO` | Hide the stat card; document as backend gap | Low |
| No "quick/late correct/incorrect" data | Show available data; mark missing sections as empty state | Low |
| No recent activity endpoint | Use notifications as proxy; label accurately | Medium |
| No live session active detection | Hide `LiveSessionShortcut` entirely; document as future | Low |
| Metrics API failure takes down all summary cards | Per-widget error isolation; each `StatCard` handles its own error | Low |
| Notifications list is fetched twice (NotificationSummary + RecentActivity) | TanStack Query deduplication — both hooks share the same `queryKey` and `queryFn`, resulting in one HTTP request | Low (already mitigated) |
| Overfetching — notifications API returns full `NotificationDTO[]` when only count is needed | `useUnreadCount()` is a separate lightweight endpoint (single `{ count }`); `useNotifications()` only fires when the widgets mount and scroll into view | Low |
| Route registry module path change breaks lazy import | Single import change in `routeRegistry.ts`; verified at build time | Low |

---

## 12. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-SH-1 — Activity feed endpoint

When the backend adds `GET /v1/analytics/students/{id}/activity`, create a `useStudentActivity()` hook and replace the notification-proxy `RecentActivity` widget with a true activity timeline.

- **Benefits:** Accurate activity display (sessions, discussions, resources).
- **Trade-offs:** Backend endpoint required.
- **Estimated impact:** Medium.

### RE-SH-2 — Sessions attended stat

When the backend exposes sessions-attended count (either in `StudentMetricsDTO` or as a separate endpoint), add a fourth `StatCard` to `DashboardSummary`.

- **Benefits:** Complete summary row.
- **Estimated impact:** Low.

### RE-SH-3 — Quick/Late participation breakdown

When the backend exposes response-timing breakdown (quick correct, late correct, quick incorrect, late incorrect), expand `ParticipationSnapshot` with a mini-grid or chart.

- **Benefits:** Detailed engagement insight.
- **Estimated impact:** Medium.

### RE-SH-4 — Live session shortcut

When the backend provides a `GET /v1/live-sessions/active` endpoint, implement `LiveSessionShortcut` with real data.

- **Benefits:** Quick join from dashboard.
- **Estimated impact:** Low.

### RE-SH-5 — Dashboard data prefetch on workspace mount

Already implemented in Module 22 (`useStudentPrefetch`). Consider prefetching the notifications list (`queryKeys.notifications.list`) on workspace mount in addition to metrics + unread count.

- **Benefits:** Instant render of `RecentActivity` and `NotificationSummary`.
- **Trade-offs:** Slightly higher initial bandwidth.
- **Estimated impact:** Low.

### RE-SH-6 — Trend indicators on stat cards

When historical comparison data becomes available, add trend arrows (↑↓→) to `StatCard`.

- **Benefits:** At-a-glance improvement/decline.
- **Estimated impact:** Low.

---

## 13. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: Student Home lives at `src/modules/student-home/`
- [ ] Dashboard composition: `StudentHome` page composes 4 widgets in responsive grid
- [ ] Widget independence: each widget fetches its own data, handles its own states
- [ ] Backend compatibility: uses only existing endpoints (`metrics`, `unread-count`, `notifications`)
- [ ] No LMS features: no homework, courses, assignments, continue learning, study planner
- [ ] Loading: per-widget skeleton loading (no page-level spinner)
- [ ] Error: per-widget `InlineError` with retry (no page-level error)
- [ ] Notifications integration: reuses `useNotifications()`, `useUnreadCount()` from notification module
- [ ] Route integration: lazy import path updated in `routeRegistry.ts`
- [ ] Testing: widget-level tests with mocked TanStack Query
- [ ] Maintainability: zero new npm dependencies, zero new API services
- [ ] Accessibility: `role="region"`, `aria-label` on stat cards; screen-reader-friendly skeletons

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
