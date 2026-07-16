# Spandan Frontend — Student Notifications Module (Context)

> Phase 1 deliverable — existing frontend analysis, registry analysis,
> gap analysis, backend compatibility, engineering decisions, files to
> create, files to modify, dependencies, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Student Notifications page — current state

| File | Lines | Purpose |
|---|---|---|
| `src/modules/student/pages/Notifications.tsx` | 17 | Placeholder `<Card>` — "Notification list will render here." |
| `src/core/routing/registry/routeRegistry.ts` (line 26) | 1 | Lazy import `@/modules/student/pages/Notifications` → `StudentNotifications` |

The notifications page at `/student/notifications` is a **17-line placeholder** — no data fetching, no notification list, no real-time updates, no read/unread interaction.

### 1.2 Existing notifications API module

The notifications API layer at `src/modules/notifications/api/` is **production-ready** and requires no changes:

| File | Purpose | Verified |
|---|---|---|
| `notificationsService.ts` | `list()`, `unreadCount()`, `markRead()`, `markAllRead()` via `apiClient` | ✅ |
| `queries.ts` | `useNotifications(params, enabled)` — staleTime 60s; `useUnreadCount(enabled)` — staleTime 30s | ✅ |
| `mutations.ts` | `useMarkReadMutation(id)` — updates cache optimistically; `useMarkAllReadMutation()` — invalidates all | ✅ |
| `index.ts` | Barrel: service, types, queries, mutations | ✅ |

**`NotificationDTO`** (from `notificationsService.ts`):
```ts
interface NotificationDTO {
  id: string;
  kind: 'info' | 'warning' | 'alert' | 'success';
  title: string;
  body: string;
  link?: string;
  read: boolean;
  createdAt: Iso8601Date;
}
```

### 1.3 Existing query keys

From `src/core/state/queryKeys.ts` — notifications namespace already exists:

```ts
notifications: {
  all: ['notifications'] as const,
  list: (params: ListParams = {}) => [...queryKeys.notifications.all, 'list', params] as const,
  unreadCount: () => [...queryKeys.notifications.all, 'unread-count'] as const,
}
```

### 1.4 Existing core notification types

From `src/core/types/notifications/` — full type system exists:

| File | Types |
|---|---|
| `notification.ts` | `NotificationType`, `BaseNotification`, `InAppNotification`, `PushNotification` |
| `preferences.ts` | `NotificationPreferences`, `ChannelPreferences`, `DigestPreferences`, `QuietHoursPreferences` |
| `toast.ts` | `Toast`, `ToastType`, `ToastPosition`, `ToastAction` |
| `alert.ts` | `Alert`, `AlertSeverity`, `AlertCategory` |
| `badge.ts` | `BadgeCount`, `BadgeType`, `BadgeUpdate` |
| `index.ts` | Barrel re-exporting all types |

### 1.5 Existing header notification area

From `src/core/layout/header/NotificationArea.tsx` — **placeholder** (19 lines):

```tsx
export function NotificationArea() {
  return (
    <button type="button" aria-label="Notifications"
      className="relative h-9 w-9 inline-flex items-center justify-center
                 rounded-md text-text-secondary hover:bg-subtle transition-colors duration-fast"
    >
      <Bell className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
```

No unread count badge, no dropdown, no link to `/student/notifications`. The component is purely presentational with no data fetching.

### 1.6 Existing STOMP bridge

From `src/modules/student/hooks/useStudentNotificationsBridge.ts` — **production-ready** (35 lines):

- Subscribes to `/user/{userId}/queue/notifications` via `useStompTopic`
- Invalidates `queryKeys.notifications.all` on every incoming message
- Mounted in `StudentWorkspaceRoot` — runs for the lifetime of the student workspace
- Ref-counted subscription via `subscriptionManager` — safe under StrictMode

**No changes needed.** Real-time notification invalidation is already wired.

### 1.7 Existing routing and navigation

| Concern | Detail |
|---|---|
| Route id | `student-notifications` |
| Path | `/student/notifications` |
| Lazy import | `@/modules/student/pages/Notifications` → `StudentNotifications` |
| Guards | `[{ maintenance }, { auth }, { session }, { role, allow: ['STUDENT'] }]` |
| Nav group | "Account" group in student sidebar (alongside Profile) |
| Icon | `Bell` |

The route is fully wired. Only the lazy import path needs updating.

### 1.8 Existing design system components

Available for notification display:

| Component | Import path |
|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody`, `CardFooter` | `@/core/design-system/components/Card` |
| `Button` (7 variants, 3 sizes, loading state) | `@/core/design-system/components/Button` |
| `Spinner` (4 sizes, `role="status"`) | `@/core/design-system/components/Spinner` |
| `Skeleton`, `CardSkeleton`, `ListSkeleton` | `@/core/design-system/components/Skeleton` |
| `Badge` | `@/core/design-system/components/Badge` |
| `Avatar` | `@/core/design-system/components/Avatar` |
| `EmptyState`, `InlineEmptyState` | `@/core/design-system/components/EmptyState` |
| `ErrorBanner`, `InlineError` | `@/core/design-system/components/ErrorBanner` |
| `Tabs` | `@/core/design-system/components/Tabs` |
| `Toast` | `@/core/design-system/components/Toast` |
| `DropdownMenu` | `@/core/design-system/components/DropdownMenu` |
| `divider` | `@/core/design-system/components/Divider` |

### 1.9 Existing student workspace infrastructure (Module 22)

| Component/Hook | Purpose |
|---|---|
| `StudentWorkspaceRoot` | Composition root — ErrorBoundary + WorkspaceLoader + WorkspaceLayout + Outlet |
| `useStudentNotificationsBridge` | STOMP subscription → invalidates `queryKeys.notifications.all` on message |
| `useStudentPrefetch` | Warms analytics + unread count cache on workspace mount |
| `useStudentSession` | Facade: `{ userId, role, fullName, email, currentPath, isLiveSessionActive, activeSessionId }` |

---

## 2. Registry Analysis

### 2.1 Module Registry (§4 — Student Routes)

| Path | Page Component | Status |
|---|---|---|
| `/student/notifications` | `modules/student/pages/Notifications` | Active (placeholder) |

**Drift:** The module registry does not yet list a `student-notifications` module — it still points to `modules/student/pages/Notifications.tsx`. Phase 2 will add `student-notifications` to the module inventory.

### 2.2 API Registry (§2 — REST Endpoint Registry)

Notification Service (port 8087) is registered. The following endpoints are already wrapped in the frontend API layer:

| Method | Path | Purpose | Wrapped? |
|---|---|---|---|
| GET | `/v1/notifications` | Paginated notification history | ✅ `notificationsService.list()` |
| GET | `/v1/notifications/unread-count` | Unread count | ✅ `notificationsService.unreadCount()` |
| PATCH | `/v1/notifications/{id}/read` | Mark single notification read | ✅ `notificationsService.markRead()` |
| POST | `/v1/notifications/mark-all-read` | Mark all read | ✅ `notificationsService.markAllRead()` |

### 2.3 WebSocket topic (STOMP)

| Direction | Destination | Purpose | Wired? |
|---|---|---|---|
| Subscribe | `/user/{userId}/queue/notifications` | Real-time push of new notifications | ✅ `useStudentNotificationsBridge` |

### 2.4 Route Registry

Route is fully wired. Only the lazy import path needs updating from `@/modules/student/pages/Notifications` to `@/modules/student-notifications/StudentNotifications`.

---

## 3. Gap Analysis

### 3.1 Current vs Required

| Dimension | Current | Required |
|---|---|---|
| Notification list page | 17-line placeholder | Full paginated list with read/unread state |
| Mark individual read | `useMarkReadMutation` exists but unused | Wire to notification item click |
| Mark all read | `useMarkAllReadMutation` exists but unused | "Mark all read" action in page header |
| Unread count in header | Static `<Bell>` icon | Dynamic count badge + link to `/student/notifications` |
| Real-time updates | Bridge exists, cache invalidation wired | Already handled — list refetches on invalidation |
| Notification detail view | None | Expandable item or detail pane |
| Empty state | None | "No notifications yet" inline empty state |
| Loading state | None | Skeleton list |
| Error state | None | Error banner with retry |
| Filter by kind | None | Tab-based filter (All, Info, Warning, Alert, Success) |
| Relative timestamps | None | "5m ago", "2h ago", "3d ago" |
| Pagination | None | Cursor-based pagination via `useNotifications` |

### 3.2 What already exists (no work needed)

| Asset | Status |
|---|---|
| `useNotifications()` query hook | ✅ Production-ready |
| `useUnreadCount()` query hook | ✅ Production-ready |
| `useMarkReadMutation()` mutation | ✅ Production-ready |
| `useMarkAllReadMutation()` mutation | ✅ Production-ready |
| `notificationsService.ts` | ✅ Production-ready |
| `queryKeys.notifications.*` | ✅ Production-ready |
| `useStudentNotificationsBridge` | ✅ Production-ready |
| `NotificationDTO` type | ✅ Production-ready |
| `src/core/types/notifications/*` | ✅ Production-ready |
| Route `/student/notifications` | ✅ Active |
| Nav item in "Account" group | ✅ Active |

### 3.3 What is missing

| Asset | Status |
|---|---|
| `src/modules/student-notifications/` module directory | ❌ Not created |
| `StudentNotifications.tsx` page composition | ❌ Not created |
| `NotificationList.tsx` component | ❌ Not created |
| `NotificationItem.tsx` component | ❌ Not created |
| `NotificationDetail.tsx` component | ❌ Not created |
| `NotificationFilter.tsx` component | ❌ Not created |
| `NotificationSkeleton.tsx` component | ❌ Not created |
| `NotificationEmpty.tsx` component | ❌ Not created |
| `relativeTime.ts` utility | ❌ Not created |
| Route import update in `routeRegistry.ts` | ❌ Not done |
| `NotificationArea.tsx` unread count badge | ❌ Not wired |
| Header bell → link to `/student/notifications` | ❌ Not wired |
| `index.ts` barrel | ❌ Not created |

### 3.4 Verdict

**All backend-facing infrastructure is production-ready.** The gap is entirely frontend presentation: the page UI, the header bell integration, and wiring the existing mutations to user interactions. No new API endpoints, no new query keys, no new WebSocket topics, no new core types are needed.

---

## 4. Backend Compatibility Analysis

### 4.1 Available endpoints (all wrapped)

| Method | Path | Wrapped in | Used by |
|---|---|---|---|
| GET | `/v1/notifications` | `useNotifications()` | Notification list |
| GET | `/v1/notifications/unread-count` | `useUnreadCount()` | Header badge + page count |
| PATCH | `/v1/notifications/{id}/read` | `useMarkReadMutation()` | Mark single as read |
| POST | `/v1/notifications/mark-all-read` | `useMarkAllReadMutation()` | Mark all as read |

### 4.2 WebSocket topics (all wired)

| Topic | Handler | Purpose |
|---|---|---|
| `/user/{userId}/queue/notifications` | `useStudentNotificationsBridge` | Invalidates on push |

### 4.3 Cache strategy (existing, no change)

| Data | staleTime | gcTime | Refetch on Focus | Invalidated by |
|---|---|---|---|---|
| Notification list | 60s | 5 min | yes | STOMP push + manual mark-read |
| Unread count | 30s | 5 min | yes | STOMP push + manual mark-read |

### 4.4 Backend compatibility verdict

**Fully compatible.** All four endpoints and one WebSocket topic are already wrapped and production-ready. No backend contract changes are required. The student notifications page is a **consumption-only UI** over the existing infrastructure.

---

## 5. Engineering Decisions

### 5.1 Module location — `src/modules/student-notifications/`

**Decision:** New feature module at `src/modules/student-notifications/`, peer to `student-home/`, `student-live-session/`, `student-learning-support/`.

| Alternative | Considered | Rejected because |
|---|---|---|
| Replace `src/modules/student/pages/Notifications.tsx` in-place | considered | Consistent with other feature pages, but notifications has distinct UI (list, actions, filters) that warrants its own module boundary |
| Inline in `src/modules/student/pages/` | considered | Would clutter student module with notification-specific components; clear separation of concerns favors a new module |

The route registry's lazy import for `StudentNotifications` will change from `@/modules/student/pages/Notifications` to `@/modules/student-notifications/StudentNotifications`.

### 5.2 No new API hooks or services

**Decision:** The Student Notifications page reuses existing hooks from `@/modules/notifications/api`. No new services, queries, or mutations are created.

| Hook | Source | Usage |
|---|---|---|
| `useNotifications(params)` | `@/modules/notifications/api` | List with cursor pagination |
| `useUnreadCount()` | `@/modules/notifications/api` | Header badge + inline count |
| `useMarkReadMutation()` | `@/modules/notifications/api` | Mark single item read |
| `useMarkAllReadMutation()` | `@/modules/notifications/api` | Mark all read action |

**Why:** The existing API layer is production-ready and covers all required endpoints. Creating wrappers would duplicate code without adding value.

### 5.3 Page structure — list with optional detail pane

**Decision:** The page renders a paginated notification list. On mobile, clicking an item expands it inline. On desktop (≥1024px), a detail pane appears alongside showing the selected notification's full content.

```
StudentNotifications (page)
├── PageHeader (title + "Mark all read" button + unread count)
├── NotificationFilter tab bar (All | Info | Warning | Alert | Success)
├── main area (flex layout)
│   ├── left: NotificationList
│   │   ├── NotificationItem (per notification)
│   │   │   ├── kind icon
│   │   │   ├── title + body preview (1 line)
│   │   │   ├── relative timestamp
│   │   │   └── unread indicator (dot)
│   │   ├── NotificationSkeleton (loading)
│   │   ├── NotificationEmpty (empty state)
│   │   ├── "Load more" button (cursor pagination)
│   │   └── ErrorBanner (error state)
│   └── right: NotificationDetail (desktop, optional)
│       ├── full title + body
│       ├── timestamp (absolute)
│       ├── kind badge
│       └── link button (if link exists)
```

### 5.4 Filter tab — client-side only

**Decision:** Filter tabs (All, Info, Warning, Alert, Success) filter the notification list on the client side. The backend does not support server-side filtering by `kind`.

| Alternative | Considered | Rejected because |
|---|---|---|
| Server-side filter via query param | considered | Backend `GET /v1/notifications` does not support `kind` filter param |
| Client-side filter | **Selected** | Works with existing backend; no performance concern for typical notification volumes (< 500 items in cache) |
| No filter | considered | Reduces utility for power users |

**Why:** Client-side filtering on the already-fetched list is simple and requires no backend changes. As the user's notification history grows, a future enhancement could add server-side filtering.

### 5.5 Cursor pagination — "Load more" button

**Decision:** Use the existing `useNotifications()` hook which returns `CursorPage<NotificationDTO>`. Render fetched items, show a "Load more" button that calls `fetchNextPage()` from TanStack Query's `useInfiniteQuery`.

| Alternative | Considered | Rejected because |
|---|---|---|
| Infinite scroll | considered | Scroll position management is complex; "load more" is simpler and more accessible |
| "Load more" button | **Selected** | Predictable, accessible, works with keyboard navigation |

**Note:** `useNotifications()` currently uses `useQuery`, not `useInfiniteQuery`. Phase 2 will either add a new `useNotificationsInfinite()` hook or wrap the existing one. The cursor-based pagination contract already supports this pattern.

### 5.6 Mark read interaction

**Decision:**
- Clicking a notification item marks it as read (optimistic update via `useMarkReadMutation`).
- Opening the detail pane on desktop also marks it as read.
- The unread indicator (blue dot) disappears immediately on click (optimistic update).
- The unread count in the header decrements accordingly.

The existing `useMarkReadMutation` already handles optimistic cache update and invalidation of `unreadCount`.

### 5.7 Mark all read — confirmation

**Decision:** "Mark all read" action in the page header shows a confirmation before executing. Uses `useMarkAllReadMutation`.

| Alternative | Considered | Rejected because |
|---|---|---|
| Execute immediately | considered | Destructive action; user may want to review individual notifications first |
| Confirmation dialog | **Selected** | Prevents accidental dismiss; standard pattern for bulk actions |

### 5.8 Notification kind icons

**Decision:** Map `NotificationKind` to `lucide-react` icons:

| Kind | Icon | Color |
|---|---|---|
| `info` | `Info` | `text-primary` |
| `warning` | `AlertTriangle` | `text-warning` |
| `alert` | `AlertCircle` | `text-danger` |
| `success` | `CheckCircle` | `text-success` |

Icons are decorative (`aria-hidden="true"`). The `kind` is also conveyed via a `Badge` or `role="status"` announcement.

### 5.9 Relative timestamps

**Decision:** Use a simple client-side relative time utility (same pattern as `student-home/utils/relativeTime.ts`). Formats: "Just now", "5m ago", "2h ago", "3d ago", "Jan 15" (older than 7 days), "Jan 15, 2024" (older than 1 year).

**Why:** `date-fns` is not in `package.json`. A 15-line utility function is sufficient for a single page's needs.

### 5.10 Responsive layout

**Decision:**
- **Mobile (<768px):** Single column list; clicking an item expands it inline (accordion-style)
- **Tablet (768-1023px):** Single column list; clicking an item expands it inline
- **Desktop (≥1024px):** Two-column layout with list (left, ~480px) + detail pane (right, flex-1)

The `useResponsive` hook drives the layout switch.

### 5.11 No new Zustand stores

**Decision:** All notification state lives in TanStack Query cache. No Zustand store for notifications.

| State | Owner | Storage |
|---|---|---|
| Notification list | TanStack Query | `queryKeys.notifications.list(params)` |
| Unread count | TanStack Query | `queryKeys.notifications.unreadCount()` |
| Selected notification (detail pane) | React `useState` | Component state |
| Expanded notification (mobile) | React `useState` | Component state |
| Active filter tab | React `useState` | Component state |

### 5.12 No new core types

**Decision:** The Student Notifications page uses the existing `NotificationDTO` from `notificationsService.ts` and core types from `src/core/types/notifications/`. No new types needed.

### 5.13 Header bell integration

**Decision:** Update `NotificationArea.tsx` to:
1. Fetch unread count via `useUnreadCount()`
2. Display a badge with the count (or hide when 0)
3. Wrap the bell in a `<Link to="/student/notifications">`
4. Show a visual pulse animation when the count changes (new notification arrives)

| Alternative | Considered | Rejected because |
|---|---|---|
| Dropdown notification preview | considered | Adds complexity; the dedicated page is the primary interface |
| Bell only, no count | rejected | Users miss notifications without a count indicator |
| Bell with count + link | **Selected** | Simple, effective, matches standard patterns |

### 5.14 Layout — workspace layout (inherited)

**Decision:** The notifications page renders inside the existing `StudentWorkspace` layout (sidebar + header). No custom layout.

The route is already registered as a child of `student-root` which is wrapped in `StudentWorkspace`. No layout changes needed.

### 5.15 Per-section data fetching

**Decision:** The notification list component fetches its own data via `useNotifications()` / `useNotificationsInfinite()`. Independent loading, error, and empty states.

### 5.16 Accessibility — WCAG AA

**Decision:**
- Notification list has `role="list"` with `role="listitem"` on each item
- Unread indicator has `aria-label="Unread"` (hidden dot + screen-reader text)
- Filter tabs use `role="tablist"` with `aria-selected`
- "Mark all read" button has `aria-label`
- Empty state has `role="status"` for screen reader announcement
- Error banner has `role="alert"`
- Relative timestamps include a `title` attribute with absolute `datetime`
- Notification detail pane (desktop) uses `role="region"` with `aria-labelledby`

### 5.17 No WebSocket changes

**Decision:** The existing `useStudentNotificationsBridge` handles all real-time invalidation. No additional WebSocket subscriptions needed.

### 5.18 No additional npm dependencies

**Decision:** Zero new npm dependencies. All components use existing design system primitives.

---

## 6. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/student-notifications/context.md` | This file | 200 |
| `src/modules/student-notifications/index.ts` | Barrel | 20 |
| `src/modules/student-notifications/StudentNotifications.tsx` | Page composition | 100 |
| `src/modules/student-notifications/components/NotificationList.tsx` | Paginated notification list | 80 |
| `src/modules/student-notifications/components/NotificationItem.tsx` | Single notification row | 80 |
| `src/modules/student-notifications/components/NotificationDetail.tsx` | Detail pane (desktop) | 60 |
| `src/modules/student-notifications/components/NotificationFilter.tsx` | Kind filter tabs | 40 |
| `src/modules/student-notifications/components/NotificationSkeleton.tsx` | Loading skeleton | 30 |
| `src/modules/student-notifications/components/NotificationEmpty.tsx` | Empty state | 25 |
| `src/modules/student-notifications/components/PageHeader.tsx` | Title + mark-all-read action | 35 |
| `src/modules/student-notifications/hooks/useNotificationsInfinite.ts` | Infinite query wrapper | 25 |
| `src/modules/student-notifications/utils/relativeTime.ts` | Relative time formatting | 20 |
| `src/modules/student-notifications/__tests__/StudentNotifications.test.tsx` | Page render + filter tests | 80 |
| `src/modules/student-notifications/__tests__/NotificationItem.test.tsx` | Item click, mark read, states | 60 |
| `src/modules/student-notifications/__tests__/NotificationList.test.tsx` | List loading/error/empty/render | 60 |
| `src/modules/student-notifications/__tests__/NotificationDetail.test.tsx` | Detail pane rendering | 40 |
| `src/modules/student-notifications/__tests__/relativeTime.test.ts` | Time formatting tests | 30 |
| `src/modules/student-notifications/__tests__/useNotificationsInfinite.test.tsx` | Infinite query behavior | 50 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` (line 26) | Change lazy import: `@/modules/student/pages/Notifications` → `@/modules/student-notifications/StudentNotifications` |
| `src/core/layout/header/NotificationArea.tsx` | Add unread count badge from `useUnreadCount()`, wrap in `<Link to="/student/notifications">` |

### Files to create at the end (per BARREL FILE RULE)

| Path | Action |
|---|---|
| `src/modules/student-notifications/index.ts` | Barrel — export page, components, hooks, utils |

The barrel is **created last** after every implementation file is in place.

---

## 7. Dependencies

**Zero new npm dependencies.** All needed packages are already in `package.json`:

```json
"react": "^18.3.1",
"react-dom": "^18.3.1",
"react-router-dom": "^6.27.0",
"@tanstack/react-query": "^5.59.0",
"zustand": "^4.5.5",
"lucide-react": "^0.453.0",
"tailwindcss": "^4.0.0"
```

All design system components are from `@/core/design-system/components/`. All API hooks are from `@/modules/notifications/api`. All WebSocket infrastructure is from `@/core/websocket/`.

---

## 8. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| `useNotifications()` is a `useQuery`, not `useInfiniteQuery` | Add `useNotificationsInfinite()` hook wrapping cursor pagination; backend already supports cursor pattern | Low |
| Notification list grows large (>500 items) | Client-side filter is acceptable; future server-side filter could be added | Low |
| Optimistic update for mark-read races with STOMP invalidation | The existing mutation already handles this: `setQueryData` + `invalidateQueries` | Low |
| Header bell shows stale unread count | STOMP bridge invalidates on every push; 30s staleTime covers normal use | Low |
| User navigates to notifications with slow network | Per-widget skeleton loading; `useStudentPrefetch` already warms unread count cache | Low |
| Route registry import change fails | Single import in `routeRegistry.ts`; verified at build time | Low |
| `NotificationArea.tsx` used by teacher/admin headers too | The component already lives in core/layout; unread count hook is role-agnostic | Low |

---

## 9. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-SN-1 — Server-side notification filter

When backend adds `kind` filter param to `GET /v1/notifications`, switch from client-side to server-side filter.

- **Benefits:** Efficient filtering for large lists.
- **Trade-offs:** Backend endpoint change.
- **Impact:** Medium.

### RE-SN-2 — Notification dropdown preview

Add a dropdown panel from the header bell showing the latest 5 notifications with "View all" link.

- **Benefits:** Quick glance without navigating.
- **Trade-offs:** Additional component complexity.
- **Impact:** Medium.

### RE-SN-3 — Push notification support

Integrate with the Browser Notification API to show OS-level notifications for critical alerts.

- **Benefits:** User attention even when tab is not focused.
- **Trade-offs:** Permission prompt; browser support.
- **Impact:** Medium.

### RE-SN-4 — Notification grouping

Group notifications by session/date in the list, showing a date header between groups.

- **Benefits:** Better chronological scannability.
- **Trade-offs:** Sorting/grouping logic; accessible date announcements.
- **Impact:** Low.

### RE-SN-5 — Swipe-to-dismiss on mobile

Allow swiping notification items to dismiss (client-side only — mark read).

- **Benefits:** Mobile-native interaction.
- **Trade-offs:** Touch event handling; conflict with click-to-expand.
- **Impact:** Medium.

### RE-SN-6 — Notification sound preference

When a new alert notification arrives, play a brief sound if the user has enabled it in preferences.

- **Benefits:** Audible attention for critical alerts.
- **Trade-offs:** Audio playback; user preference storage.
- **Impact:** Low.

### RE-SN-7 — Mark read on scroll past

Auto-mark notifications as read when the user scrolls past them (intersection observer).

- **Benefits:** Less manual clicking.
- **Trade-offs:** Mutation batching; undo pattern needed.
- **Impact:** Medium.

---

## 10. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: module lives at `src/modules/student-notifications/`
- [ ] Route integration: lazy import path updated in `routeRegistry.ts` (line 26)
- [ ] Header integration: `NotificationArea.tsx` shows unread count + links to `/student/notifications`
- [ ] No new API hooks: reuses `useNotifications()`, `useUnreadCount()`, `useMarkReadMutation()`, `useMarkAllReadMutation()`
- [ ] No new core types: uses existing `NotificationDTO` and `core/types/notifications/`
- [ ] No new WebSocket: existing `useStudentNotificationsBridge` handles real-time
- [ ] No student interaction: consumption-only — no compose, reply, or reaction
- [ ] Page composition: `StudentNotifications` composes filter tabs, list, detail pane
- [ ] Notification list: cursor-based pagination via "Load more"
- [ ] Mark read: optimistic update on click
- [ ] Mark all read: confirmation dialog then bulk mutation
- [ ] Filter: client-side by kind (All, Info, Warning, Alert, Success)
- [ ] Loading: skeleton list (no page-level spinner)
- [ ] Error: inline `ErrorBanner` with retry (via refetch)
- [ ] Empty: contextual `EmptyState` when no notifications
- [ ] Responsive: mobile inline expand, desktop two-column detail pane
- [ ] Relative timestamps: utility function with absolute `title` fallback
- [ ] Accessibility: `role="list"`, `role="listitem"`, `aria-selected` on tabs, `role="alert"` on errors
- [ ] Testing: per-component tests with mocked mutations and queries
- [ ] Dependencies: zero new npm dependencies

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
