# Spandan Frontend — Teacher History Module (Context)

> Phase 1 deliverable — Dependency Analysis, Registry Analysis, Backend
> Compatibility, Engineering Decisions, Files to Create/Modify, Risks,
> Future Enhancements.
>
> Module 40 — lightweight historical index of teacher activity. Summarizes
> records and delegates details to owning modules. Never duplicates Sessions,
> Analytics, Interventions, Resources, or Discussions.

---

## 1. Overview

### Purpose

Teacher History provides a single chronological feed of the teacher's activity
across the platform. It aggregates lightweight summaries from:

- **Session history** (sessions created, started, ended — with delete)
- **Discussion history** (discussions created/updated in interventions)
- **Intervention history** (notes, resources, repeat sessions published)
- **Resource history** (resources created/updated/published)
- **Analytics history** (classroom analytics snapshots, cohort changes)
- **Notification history** (delegates to Notification module)

It is an **index only** — every detail link navigates to the owning module's
detail page. No full transcript viewer, full analytics dashboard, full
intervention editor, full resource manager, student responses viewer, or
frontend-only deletion is implemented here.

### Prohibited (enforced by architecture)

| Prohibition | Rationale |
|---|---|
| Full transcript viewer | Owned by teacher-transcript (M36) |
| Full analytics dashboards | Owned by teacher-analytics (M33) |
| Full intervention editor | Owned by teacher-interventions (M38) |
| Full resource manager | Owned by teacher-resources (M39) |
| Student responses viewer | Owned by teacher-analytics / teacher-sessions |
| Frontend deletion without backend confirmation | Safety — always goes through backend API |
| Inline editing of historical records | History is read-only; edits go through owning module |

---

## 2. Dependency Analysis

### 2.1 What this module depends on

| Dependency | Source | Purpose |
|---|---|---|
| `useTeacherSession` | `@/modules/teacher/hooks` | Teacher identity (userId, role, fullName) |
| `sessionsService` | `@/modules/teacher/api/sessionsService` | `list(params)` — session list for session history |
| `useSessionsList(params)` | `@/modules/teacher/api/queries` | TanStack Query hook for sessions |
| `analyticsService` | `@/modules/teacher-analytics/api/analyticsService` | `classroom(id)`, `cohortHistory(id)` — analytics summaries |
| `useClassroomAnalytics(id)` | `@/modules/teacher-analytics/api/queries` | Classroom analytics snapshot |
| `useCohortHistory(id)` | `@/modules/teacher-analytics/api/queries` | Cohort membership changes |
| `interventionsService` | `@/modules/teacher-interventions/api/interventionsService` | `getNotes(sessionId)`, `getDiscussions(sessionId)`, `getResources(sessionId)`, `getRepeatSession(sessionId)` — intervention summaries |
| `notificationsService` | `@/modules/notifications/api/notificationsService` | `list(params)` — notification history |
| `useNotifications(params)` | `@/modules/notifications/api/queries` | TanStack Query hook for notifications |
| `apiClient` | `@/core/api/client` | REST calls |
| `normalizeApiError` | `@/core/api/errors` | Error normalization |
| `queryKeys` | `@/core/api/queryKeys` | Cache invalidation keys |
| `OffsetPage<T>`, `CursorPage<T>` | `@/core/api/types` | Pagination shapes (items, not data) |
| Design system (Card, Badge, Skeleton, EmptyState, ErrorBanner, Pagination, SearchInput, Select, Button, Tabs, Spinner, InlineAlert) | `@/core/design-system/components/*` | UI primitives |
| `ROUTE_TEACHER_HISTORY` | `@/common/constants/routes` | Route path constant |
| `formatDate(iso, opts)` | `@/core/utils/date` | Date formatting |
| `useDebouncedValue` | `@/core/hooks` | Debounce search input |
| `lucide-react` icons | Third-party | Activity type icons |
| `useTeacherPrefetch` | `@/modules/teacher/hooks` | Prefetch warming |
| `QueryClient` | `@tanstack/react-query` | Cache invalidation |

### 2.2 What depends on this module

| Consumer | How it consumes | Phase |
|---|---|---|
| `routeRegistry` | Lazy imports `TeacherHistory` from `@/modules/teacher-history/TeacherHistory` | This Phase |
| `workspaceNavRegistry` | Adds `teacher-history` nav item with `History` icon | This Phase |
| `@/common/constants/routes` | `ROUTE_TEACHER_HISTORY` constant | This Phase |

No other module depends on Teacher History. It is a pure consumer.

---

## 3. Registry Analysis

### 3.1 Module Registry — current state

| Source | Registry claims | Actual |
|---|---|---|
| Teacher History | Not listed | Module 40 — new |
| Teacher module file count | 12 page stubs + 4 api files + 1 workspace re-export | After this module: +6 source files (est) |

**Drift Notice:** Module 40 will be added to `06-module-registry.md` in Phase 3.

### 3.2 API Registry — services consumed by Teacher History

| Service | Port | Gateway prefix | Teacher History usage |
|---|---|---|---|
| Polling Service | 8082 | `/api/v1/quiz/...` | `GET /v1/sessions` — session list summaries |
| Analytics Service | 8086 | `/api/v1/analytics/...` | `GET /v1/analytics/classroom/{id}` — analytics summaries; `GET /v1/analytics/classroom/{id}/cohort-history` — cohort changes |
| Learning Support Service | 8092 | `/api/v1/learning-support/...` | `GET /v1/learning-support/sessions/{sessionId}/notes`, `/discussions`, `/resources`, `/repeat` — intervention summaries |
| Notification Service | 8087 | `/api/v1/notifications/...` | `GET /v1/notifications` — notification history |
| Auth Service | 8081 | `/api/v1/auth/...` | Teacher identity (via `useTeacherSession`) |

### 3.3 Route Registry

| Concern | Current | Target |
|---|---|---|
| Route id | — | `teacher-history` (child of `teacher-root`) |
| Path | — | `/teacher/history` |
| Lazy import | — | `@/modules/teacher-history/TeacherHistory` → `TeacherHistory` |
| Guards | — | Inherited from `teacher-root`: maintenance → auth → session → role `['TEACHER', 'ADMIN']` |
| Nav tree | — | New top-level item in "Teach" or "Classroom" group: History (History icon) |

The `/teacher/resources/history` route already exists for Resources version history and is **unrelated** — it stays under Resources. The new history is a separate top-level `/teacher/history` route.

### 3.4 Workspace Navigation Registry

**Decision:** Add a `teacher-history` nav item. Placement options:

| Option | Group | Position | Rationale |
|---|---|---|---|
| "Teach" group | teacher-main | After Live Monitoring or as last item | High-level cross-cutting activity view |
| "Classroom" group | teacher-classroom | As last item | Classroom-adjacent historical activity |
| Standalone group | — | Between "Teach" and "Classroom" | Emphasizes separate cross-cutting concern |

**Recommendation:** Place in the "Teach" group as the last item, since history spans classroom and teaching activity.

### 3.5 Query Keys

Existing keys that can be reused:

```ts
queryKeys.polling.sessions.list(params)             // sessions list — existing
queryKeys.polling.sessions.detail(id)                // session detail — existing
queryKeys.analytics.classroom(id)                    // classroom analytics — existing
queryKeys.analytics.classroomCohortHistory(id)        // cohort history — existing
queryKeys.learningSupport.notes(sessionId)            // notes — existing (student key, reuse for teacher read)
queryKeys.learningSupport.discussions(sessionId)      // discussions — existing
queryKeys.learningSupport.resources(sessionId)        // resources — existing
queryKeys.learningSupport.repeat(sessionId)           // repeat sessions — existing
queryKeys.learningSupport.teacherInterventions.all    // interventions — existing
queryKeys.notifications.list(params)                  // notifications — existing
```

New keys needed (see §5.11):

```ts
queryKeys.teacherHistory = {
  all: ['teacher-history'] as const,
  list: (params: TeacherHistoryParams) =>
    [...queryKeys.teacherHistory.all, 'list', params] as const,
}
```

### 3.6 WebSocket Topics

| Topic | Purpose | Status |
|---|---|---|
| `/user/{userId}/queue/notifications` | Receive notification of new activity | Already wired in `useTeacherNotificationsBridge` |

Teacher History does NOT subscribe to additional WS topics. The page refetches on mount and pull-to-refresh only.

### 3.7 Route Constants

New constant needed:

```ts
export const ROUTE_TEACHER_HISTORY = '/teacher/history' as const;
```

---

## 4. Backend Compatibility Analysis

### 4.1 Existing endpoints (reusable — no new backend work)

| Method | Path | Returns | Used for | Already exists |
|---|---|---|---|---|
| `GET` | `/v1/sessions` | `OffsetPage<SessionDTO>` | Session history list | ✅ (Polling Service) |
| `GET` | `/v1/sessions/{id}` | `SessionDTO` | Session detail link | ✅ (Polling Service) |
| `GET` | `/v1/analytics/classroom/{id}` | `ClassroomAnalyticsDTO` | Analytics summary | ✅ (Analytics Service) |
| `GET` | `/v1/analytics/classroom/{id}/cohort-history` | `CohortHistoryDTO` | Cohort changes | ✅ (Analytics Service) |
| `GET` | `/v1/learning-support/sessions/{sessionId}/notes` | `TeacherNoteDTO[]` | Note summaries | ✅ (Learning Support) |
| `GET` | `/v1/learning-support/sessions/{sessionId}/discussions` | `DiscussionDTO[]` | Discussion summaries | ✅ (Learning Support) |
| `GET` | `/v1/learning-support/sessions/{sessionId}/resources` | `ResourceDTO[]` | Resource summaries | ✅ (Learning Support) |
| `GET` | `/v1/learning-support/sessions/{sessionId}/repeat` | `RepeatSessionDTO \| null` | Repeat session info | ✅ (Learning Support) |
| `GET` | `/v1/notifications` | `CursorPage<NotificationDTO>` | Notification history | ✅ (Notification Service) |
| `GET` | `/v1/notifications/unread-count` | `{ count: number }` | Unread badge | ✅ (Notification Service) |

### 4.2 No new endpoints required

Teacher History consumes existing read endpoints from five services. It does not introduce any new backend contracts. All data is already available through existing APIs.

### 4.3 Backend compatibility verdict

**Fully compatible.** Zero new backend endpoints required. Teacher History is a frontend-only aggregation layer over existing read APIs.

### 4.4 Frontend prohibitions (enforced by architecture)

| Prohibition | Rule |
|---|---|
| No full transcript display | Delegates to teacher-transcript (M36) |
| No full analytics dashboards | Delegates to teacher-analytics (M33) |
| No full intervention editor | Delegates to teacher-interventions (M38) |
| No full resource manager | Delegates to teacher-resources (M39) |
| No student responses viewer | Delegates to teacher-analytics / teacher-sessions |
| No inline editing | History items link to owning module for edits |
| No frontend-only delete | Always calls backend API, shows confirmation |
| No storage of full DTOs | Only lightweight summary DTOs stored in cache |

---

## 5. Engineering Decisions

### 5.1 Module location

**Decision:** Create `teacher-history/` module at `src/modules/teacher-history/`, peer to `teacher-analytics/`, `teacher-interventions/`, `teacher-resources/`.

| Alternative | Considered | Rejected because |
|---|---|---|
| New `teacher-history/` module | **Selected** | Follows established feature-module pattern |
| Inline in `teacher/pages/` | considered | Would accumulate too many components |
| Merge into teacher module | considered | Cross-cutting concern; separate lifecycle |

### 5.2 Page composition

**Decision:** Single page at `/teacher/history` with a unified timeline view plus tabbed sub-sections for each activity type.

```
TeacherHistory (page — /teacher/history)
├── PageHeader — "History" title, subtitle, global search bar
├── FilterBar — date range, cohort/session selector, sort order
├── HistoryTabs — "All", "Sessions", "Interventions", "Resources", "Analytics", "Notifications"
│   └── (each tab filters the timeline by activity type)
├── TimelineView — paginated chronological feed
│   ├── TimelineItem (per activity) — icon, title, description, timestamp, link
│   └── Empty / Error / Loading states
└── Pagination — incremental (load more) or offset-based
```

### 5.3 Timeline item shape

Each activity type maps to a common `TimelineItem` shape:

```ts
interface TimelineItem {
  id: string;
  type: 'session_created' | 'session_started' | 'session_ended'
       | 'note_created' | 'discussion_created'
       | 'resource_created' | 'resource_published'
       | 'repeat_scheduled' | 'repeat_completed'
       | 'analytics_snapshot' | 'cohort_change'
       | 'notification';
  title: string;
  description?: string;
  timestamp: Iso8601Date;
  link?: string;           // Deep link to owning module detail page
  metadata?: Record<string, string>;  // Type-specific extra info
}
```

### 5.4 Data composition strategy

**Decision: Client-side composition.** The page fetches data from multiple services in parallel (or lazily by tab) and composes the timeline client-side.

| Tab | Queries executed | Data source |
|---|---|---|
| All (default) | All of the below, merged client-side | Multiple services |
| Sessions | `useSessionsList({ status: 'ended' })` | Polling Service |
| Interventions | `useLearningSupportNotes(sessionId)`, `useLearningSupportDiscussions(sessionId)`, `useLearningSupportResources(sessionId)`, `useLearningSupportRepeat(sessionId)` for recent sessions | Learning Support Service |
| Resources | `resourcesService.list()` or reuse from teacher-resources module | Learning Support Service |
| Analytics | `useClassroomAnalytics(id)`, `useCohortHistory(id)` | Analytics Service |
| Notifications | `useNotifications(params)` | Notification Service |

**Performance consideration:** The "All" tab only fetches the first page of each source. Individual tabs fetch more pages of their specific source. This avoids N+1 waterfall on the default view.

### 5.5 Session history (with delete)

**Decision:** Sessions with `status: 'ended'` appear in the session history tab. Each session item shows title, date, duration, question count, and a "View" link to session detail. A "Delete" action is available with confirmation dialog.

Delete flow:
1. Teacher clicks "Delete" on a session timeline item
2. Confirmation dialog: "Delete [session title]? This action cannot be undone."
3. On confirm → `DELETE /v1/sessions/{id}` (via `sessionsService` — new endpoint needed if not exists)
4. On success → invalidate session list queries, remove item from timeline
5. On error → error toast

**Risk:** If `DELETE /v1/sessions/{id}` does not exist on the backend, the delete action is hidden. A fallback "Delete not available" empty state is shown.

### 5.6 Discussion / Intervention history

**Decision:** Intervention history items (notes, discussions, resources, repeat sessions) are fetched from the Learning Support Service via existing `interventionsService` endpoints. Each item links to `/teacher/interventions?sessionId={sessionId}` with the relevant tab selected.

Intervention history shows:
- Notes created/updated with title and content preview (truncated)
- Discussions created with title and body preview
- Resources created with title and type badge
- Repeat sessions scheduled/completed with dates

### 5.7 Resource history

**Decision:** Resource history reuses the existing `resourcesService.getSessionHistory(sessionId)` endpoint created in Module 39 (teacher-resources). Each item shows the resource title, change type badge (`created`, `updated`, `published`, `unpublished`, `deleted`), timestamp, and a "View" link to the resources page.

**Integration with Module 39:** The teacher-resources module already provides `getResourceHistory(resourceId)` and `getSessionHistory(sessionId)` endpoints. Teacher History consumes these via the same service.

### 5.8 Analytics history

**Decision:** Analytics history items show classroom analytics snapshots and cohort membership changes. Each item displays summary metrics (total students, average accuracy, average participation) with a "View Full Analytics" link to `/teacher/analytics`.

Data sources:
- `useClassroomAnalytics(classroomId)` — latest snapshot
- `useCohortHistory(classroomId)` — cohort membership changes (joined/removed counts)

### 5.9 Global search

**Decision:** A search bar at the top of the page allows filtering the timeline by keyword. Search operates on the client-side fetched data (title, description matches) across all activity types. If no results match, an empty state "No results found for your search" is shown with clear filter suggestion.

**Server-side search deferred** (RE-HIST-1) — for v1, client-side filtering over fetched pages is sufficient for typical teacher activity volumes.

### 5.10 Date / cohort filters

**Decision:** Date range filter (date picker or preset: Today, Last 7 days, Last 30 days, Custom) and cohort/session selector dropdown narrow the timeline scope.

| Filter | Implementation | Scope |
|---|---|---|
| Date range | Client-side filter over fetched data | All tabs |
| Cohort | Re-fetches data for selected cohort | All tabs (cohort implies classroomId) |
| Session | Re-fetches data for specific session | Interventions, Resources tabs |

### 5.11 Sort order

**Decision:** Timeline is sorted by `timestamp` descending (most recent first). No ascending sort option in v1. Future enhancement (RE-HIST-2).

### 5.12 Incremental pagination

**Decision:** "Load More" button at the bottom of the timeline fetches the next page of results. Each data source is paginated independently. The merged timeline shows items interleaved by timestamp.

For the "All" tab, pagination is per-source:
- Sessions: `OffsetPage<SessionDTO>` — `page` increments
- Notifications: `CursorPage<NotificationDTO>` — `cursor` advances
- Interventions/Resources: Fetched per-session; pagination is implicit (session list is paginated)

### 5.13 Cache strategy

| Data | Query | staleTime | Refetch on focus | Notes |
|---|---|---|---|---|
| Session list | `useSessionsList({ status: 'ended' })` | 30s | Yes | Teacher may end sessions |
| Session detail | `useSessionDetail(id)` | 30s | Yes | Contextual |
| Classroom analytics | `useClassroomAnalytics(id)` | 30s | Yes | Reflects latest session |
| Cohort history | `useCohortHistory(id)` | 5min | No | Slow-changing |
| Intervention data | Individual Learning Support queries | 30s | Yes | Teacher may edit |
| Resource history | Reuse from teacher-resources | 2min | No | Historical |
| Notification list | `useNotifications(params)` | 60s | Yes | May receive new notifs |
| Timeline (composed) | N/A (client-side compose from individual queries) | — | — | No dedicated cache key |

### 5.14 Query keys

```ts
// New: teacher-history namespace
export const queryKeys = {
  // ... existing keys
  teacherHistory: {
    all: ['teacher-history'] as const,
    list: (params: TeacherHistoryParams) =>
      [...queryKeys.teacherHistory.all, 'list', params] as const,
  },
}
```

Invalidation: No specific invalidation needed for teacher-history keys. Data is composed from owned module queries which already have their own invalidation.

### 5.15 Loading states

| Widget | Loading state |
|---|---|
| Timeline (initial load) | 5x `CardSkeleton` timeline items |
| Timeline (load more) | 3x `CardSkeleton` at bottom |
| Search results | Inline spinner + "Searching..." |
| Filter changes | Timeline fades, shows spinner overlay |
| Individual tab | Same as All tab, scoped to type |

### 5.16 Empty states

| View | Empty state |
|---|---|
| No history at all | "No activity recorded yet. Your teaching history will appear here as you create sessions, interventions, and resources." |
| No sessions | "No sessions ended yet. Start and end a session to see it here." |
| No interventions | "No interventions created yet." |
| No resources | "No resources created yet." |
| No analytics | "No analytics data available yet." |
| No notifications | "No notifications received yet." |
| No search results | "No activity matches your search. Try different keywords or clear filters." |
| Filter returns nothing | "No activity in this period. Try a wider date range." |

### 5.17 Error handling

| Widget | Error state |
|---|---|
| Timeline fetch failure | `ErrorBanner` with retry at page level |
| Per-section fetch failure | `InlineError` in tab content with retry |
| Delete failure | Error toast "Failed to delete [session title]" |
| Search failure | Inline error "Search failed. Please try again." |

### 5.18 Responsive layout

| Breakpoint | Layout |
|---|---|
| `< 768px` (mobile) | Single column; filters stack; timeline items full-width |
| `768-1023px` (tablet) | Filters inline; timeline items with tighter spacing |
| `≥ 1024px` (desktop) | Full-width timeline; filter bar with date picker, session selector, search |

### 5.19 Accessibility

- Timeline items have `aria-label` describing the activity type, title, and time
- Activity type icons have `aria-hidden="true"` (decorative)
- Tab panel uses `role="tabpanel"` with `aria-labelledby`
- Filter controls have associated `<label>` elements
- "Load More" button has `aria-label="Load more history items"`
- Empty states have `role="status"` for screen reader announcement
- Error banners have `role="alert"`
- Pagination has `aria-label` and `aria-current="page"`
- Color-blind accessible type badges (icon + text, not color-only)

### 5.20 No WebSocket subscriptions

Teacher History does not subscribe to any WS topics. It refreshes on mount, on focus refetch, and via pull-to-refresh. Real-time updates for individual activity types are handled by their owning modules.

---

## 6. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/teacher-history/context.md` | This file | — |
| `src/modules/teacher-history/index.ts` | Barrel export | 10 |
| `src/modules/teacher-history/types.ts` | TimelineItem, TeacherHistoryParams, HistoryFilters | 60 |
| `src/modules/teacher-history/TeacherHistory.tsx` | Page root — composes filter bar, tabs, timeline | 120 |
| `src/modules/teacher-history/hooks/useTimeline.ts` | Client-side timeline composition from multiple queries | 80 |
| `src/modules/teacher-history/hooks/useHistoryFilters.ts` | Filter state management (date range, session, cohort, search) | 50 |
| `src/modules/teacher-history/components/HistoryTabs.tsx` | Tab bar: All, Sessions, Interventions, Resources, Analytics, Notifications | 40 |
| `src/modules/teacher-history/components/FilterBar.tsx` | Date range picker, session selector, sort order | 70 |
| `src/modules/teacher-history/components/TimelineView.tsx` | Chronological feed with "Load More" pagination | 80 |
| `src/modules/teacher-history/components/TimelineItem.tsx` | Single activity item with icon, title, description, timestamp, link | 60 |
| `src/modules/teacher-history/components/SearchBar.tsx` | Global search input with debounce | 30 |
| `src/modules/teacher-history/components/TimelineEmptyState.tsx` | Contextual empty state per tab | 40 |
| `src/modules/teacher-history/components/TimelineSkeleton.tsx` | Skeleton loading for timeline items | 30 |
| `src/modules/teacher-history/__tests__/TeacherHistory.test.tsx` | Page render + tab switching | 60 |
| `src/modules/teacher-history/__tests__/useTimeline.test.tsx` | Timeline composition logic | 70 |
| `src/modules/teacher-history/__tests__/useHistoryFilters.test.ts` | Filter state management | 50 |
| `src/modules/teacher-history/__tests__/TimelineItem.test.tsx` | Item render + link | 40 |
| `src/modules/teacher-history/__tests__/FilterBar.test.tsx` | Filter interaction | 50 |

**Total: 18 files, ~840 lines (est)**

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Add `TeacherHistory` lazy import from `@/modules/teacher-history/TeacherHistory`; add `/teacher/history` child route under `teacher-root` |
| `src/core/navigation/registry/workspaceNavRegistry.ts` | Add `teacher-history` nav item with History icon in "Teach" group |
| `src/core/api/queryKeys.ts` | Add `teacherHistory` namespace with `all` and `list(params)` keys |
| `src/common/constants/routes.ts` | Add `ROUTE_TEACHER_HISTORY = '/teacher/history'` |
| `docs/constitution/06-module-registry.md` | Add teacher-history module entry with file count, dependency graph |
| `docs/constitution/07-api-registry.md` | Add teacher-history as consumer of existing endpoints |

### Files to clean up (future pass)

None. No existing placeholder needs to be removed since this is a completely new route.

### No npm dependencies

Zero new npm packages required. All dependencies already in `package.json`.

---

## 7. Dependencies

**Zero new npm dependencies.** All needed packages are already in `package.json`:

```json
"react": "^18.3.1",
"react-router-dom": "^6.27.0",
"@tanstack/react-query": "^5.59.0",
"zustand": "^4.5.5",
"lucide-react": "^0.453.0",
"tailwindcss": "^4.0.0"
```

All design system components are from `@/core/design-system/components/*` and `@/core/design-system/data-display/*`.

---

## 8. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| Timeline composition performance degrades with many parallel queries | Lazy fetch per tab; "All" tab only fetches first page of each source; "Load More" fetches incrementally | Medium |
| Delete session endpoint not available | Delete action hidden when backend returns 404/501; show "Delete not available" tooltip | High — blocking for session delete |
| Client-side date/sort filtering inaccurate for large datasets | All data is paginated server-side; client filter is approximate; future RE-HIST-1 moves to server-side | Low |
| Cross-module coupling risk (reads from 5 different services) | All services are existing modules with stable APIs; no new coupling introduced | Low |
| Tab state lost on navigation to owning module and back | Browser history preserves tab state via URL params (`?tab=sessions`); restoration on back navigation | Low |
| Filter bar complexity overwhelms mobile | Responsive layout collapses filters to stacked layout on mobile; Search is primary filter | Low |
| Session selector duplicates data across tabs | Session selector is only shown for Interventions/Resources tabs where scoping is meaningful | Low |
| `OffsetPage<T>.items` vs `data` confusion | Confirmed: all pagination uses `items` per `core/types/api/pagination.ts` | Low |

---

## 9. Recommended Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-HIST-1 — Server-side search across activity types

Move from client-side filtering to a dedicated `/v1/history/search` endpoint that searches across all activity types server-side.

- **Benefits:** Accurate, paginated search across all data.
- **Trade-offs:** New backend endpoint; requires backend search index.
- **Estimated impact:** Medium (frontend), High (backend).

### RE-HIST-2 — Ascending sort and custom date ranges

Add ascending sort option and custom date range picker (not just presets).

- **Benefits:** Flexible time-based exploration.
- **Trade-offs:** None.
- **Estimated impact:** Low.

### RE-HIST-3 — Activity export (CSV)

Export the visible history items as CSV for offline analysis.

- **Benefits:** Teachers can share activity logs.
- **Trade-offs:** Requires CSV generation utility.
- **Estimated impact:** Low (frontend), Low (backend).

### RE-HIST-4 — Activity notification on significant events

Surface important history events as in-app notifications (e.g., "3 students haven't acknowledged interventions").

- **Benefits:** Proactive awareness.
- **Trade-offs:** Notification noise management.
- **Estimated impact:** Medium.

### RE-HIST-5 — Activity search with filters persisted to URL

Make all filter state (tab, search query, date range, session) persist in URL search params for shareable links and back-button support.

- **Benefits:** Shareable deep links; browser back works correctly.
- **Trade-offs:** URL length considerations.
- **Estimated impact:** Low.

### RE-HIST-6 — Real-time timeline updates via WebSocket

Subscribe to a history-specific WS topic (`/user/{userId}/queue/history`) that pushes new timeline items in real time.

- **Benefits:** Instant activity awareness without manual refresh.
- **Trade-offs:** Requires new backend WS topic; additional WS subscription.
- **Estimated impact:** Medium.

### RE-HIST-7 — Session delete with undo toast

After deleting a session, show a toast with "Undo" button that calls `POST /v1/sessions/{id}/restore` within 5 seconds.

- **Benefits:** Safety net for accidental deletion.
- **Trade-offs:** Requires restore endpoint on backend; toast timeout UX.
- **Estimated impact:** Low.

---

## 10. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: teacher history lives at `src/modules/teacher-history/`
- [ ] Page composition: filter bar → tabs → timeline with pagination
- [ ] Backend compatibility: consumes only existing read endpoints (zero new backend work)
- [ ] Prohibited features enforced: no full transcript/analytics/intervention/resource/student-response views; no frontend-only delete
- [ ] Session history: session list with delete confirmation and backend call
- [ ] Discussion / Intervention history: summaries from Learning Support Service
- [ ] Resource history: reuse from teacher-resources service endpoints
- [ ] Analytics history: classroom analytics snapshots + cohort changes
- [ ] Notification history: reuse from notifications service
- [ ] Global search: client-side text search across timeline items
- [ ] Date/cohort/session filters: filter bar with presets
- [ ] Sort: descending timestamp (most recent first)
- [ ] Pagination: "Load More" incremental loading
- [ ] Loading: per-section skeleton loading; load-more skeleton
- [ ] Error: per-section ErrorBanner with retry
- [ ] Empty states: contextual EmptyState per tab
- [ ] Route integration: `/teacher/history` added to `routeRegistry.ts`
- [ ] Navigation integration: `teacher-history` nav item in sidebar
- [ ] Query keys: `teacherHistory.*` added to `queryKeys.ts`
- [ ] Route constant: `ROUTE_TEACHER_HISTORY` added to `routes.ts`
- [ ] Typecheck: zero new TypeScript errors
- [ ] Testing: timeline composition, filter state, item rendering
- [ ] Maintainability: zero new npm dependencies
- [ ] Accessibility: tab ARIA, item aria-labels, empty state roles, error alert roles

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
