# Spandan Frontend — Teacher Sessions Module (Context)

> Phase 1 deliverable — architecture analysis, registry analysis, backend compatibility, engineering decisions, files to create, files to modify, dependencies, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Teacher Sessions — current state

The teacher sessions pages are 17-21 line placeholders:

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/teacher/pages/Sessions.tsx` | 17 | Single `<Card>` placeholder |
| `src/modules/teacher/pages/SessionDetail.tsx` | 21 | Single `<Card>` placeholder |

**No session list, no create/start/end, no detail view, no status management exists today.**

### 1.2 Available teacher infrastructure (Modules 30-31)

| Component/Hook | Purpose |
|---|---|
| `TeacherWorkspaceRoot` | Composition root — ErrorBoundary + WorkspaceLoader + WorkspaceLayout + Outlet |
| `useTeacherSession` | Facade: `{ userId, role, fullName, email, currentPath, isLiveSessionActive }` |
| `useTeacherPrefetch` | Warms sessions list + unread count cache on workspace mount |
| `useSessionsList(params)` | Returns `OffsetPage<SessionDTO>` — staleTime 30s |
| `useSessionDetail(id)` | Returns `SessionDTO` — disabled when id is undefined |
| `useStartSessionMutation(id)` | `POST /v1/sessions/{id}/start` — invalidates list cache |
| `useEndSessionMutation(id)` | `POST /v1/sessions/{id}/end` — invalidates list cache |
| `useCreateSessionMutation(body)` | `POST /v1/sessions` — invalidates list cache |
| `TeacherWelcomeBanner` | Greeting with teacher name (from teacher-dashboard) |

### 1.3 SessionDTO shape (from teacher/api/sessionsService.ts)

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

interface CreatedResponse {
  id: string;
}
```

Create body: `{ title, courseId, teacherId, startsAt, questionCount }` (omits `id`, `status`, `endsAt`).

### 1.4 Available teacher API surface

| File | Hooks | Endpoint |
|---|---|---|
| `teacher/api/queries.ts` | `useSessionsList(params)`, `useSessionDetail(id)`, `useCurrentQuestion(sessionId)` | `GET /v1/sessions`, `GET /v1/sessions/{id}`, `GET /v1/sessions/{id}/current` |
| `teacher/api/mutations.ts` | `useStartSessionMutation`, `useEndSessionMutation`, `useCreateSessionMutation` | `POST /v1/sessions/{id}/start`, `POST /v1/sessions/{id}/end`, `POST /v1/sessions` |

### 1.5 Existing design system primitives

| Component | Import path |
|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody`, `CardFooter` | `@/core/design-system/components/Card` |
| `Button` (7 variants, 3 sizes, loading state) | `@/core/design-system/components/Button` |
| `Spinner` (4 sizes, `role="status"`) | `@/core/design-system/components/Spinner` |
| `Skeleton`, `CardSkeleton` | `@/core/design-system/components/Skeleton` |
| `Badge` | `@/core/design-system/components/Badge` |
| `EmptyState`, `InlineEmptyState` | `@/core/design-system/components/EmptyState` |
| `ErrorBanner`, `InlineError` | `@/core/design-system/components/ErrorBanner` |
| `Pagination` | `@/core/design-system/components/Pagination` |
| `Dialog` | `@/core/design-system/components/Dialog` |
| `Toast` | `@/core/design-system/components/Toast` |

### 1.6 Existing routing and navigation

| Concern | Detail |
|---|---|
| Sessions route | `/teacher/sessions` — lazy `TeacherSessions` from `@/modules/teacher/pages/Sessions` |
| Session detail route | `/teacher/sessions/:sessionId` — lazy `TeacherSessionDetail` from `@/modules/teacher/pages/SessionDetail` |
| Workspace | `TeacherWorkspace` (lazy from `@/modules/teacher/workspace` → `TeacherWorkspaceRoot`) |
| Guards | `[{ maintenance }, { auth }, { session }, { role, allow: ['TEACHER', 'ADMIN'] }]` |
| Nav tree | "Teach" group: Dashboard (Home), Sessions (Calendar), Live Monitoring (Activity) |

**Both routes are fully wired with placeholders.** The SessionDetail route uses `:sessionId` param.

### 1.7 Existing core utilities

| Utility | Import path | Used for |
|---|---|---|
| `parseIsoDate(iso)` | `@/core/utils/date` | Parse `startsAt`/`endsAt` ISO strings |
| `formatDate(date, opts)` | `@/core/utils/date` | Format timestamps for display |
| `isToday(date)` | `@/core/utils/date` | Check if session is today |
| `usePagination` | `@/core/hooks` | Page-based navigation (if available) |
| `useResponsive` | `@/core/hooks` | Responsive layout |
| `queryKeys.polling.sessions.*` | `@/core/api/queryKeys` | Existing session cache keys |

---

## 2. Registry Analysis

### 2.1 Module Registry drift

| Source | Registry claims | Actual |
|---|---|---|
| Sessions page placeholder | Listed as part of teacher module (21 source files) | Sessions.tsx (17 lines) and SessionDetail.tsx (21 lines) exist at `teacher/pages/` |
| Teacher sessions | Not listed as a separate feature module | Module 32 will create `teacher-sessions/` |

**Drift Notice:** Registry treats Sessions and SessionDetail as teacher module pages. Module 32 will extract them into a feature module and update the registry entry.

### 2.2 API Registry — services consumed by Teacher Sessions

| Service | Port | Gateway prefix | Sessions usage |
|---|---|---|---|
| Polling Service | 8082 | `/api/v1/quiz/...` | Session CRUD, list, detail, start, end |
| Auth Service | 8081 | `/api/v1/auth/...` | Teacher identity (via useTeacherSession) |

### 2.3 Route Registry

| Concern | Detail |
|---|---|
| Sessions list | `/teacher/sessions` — lazy from `@/modules/teacher/pages/Sessions` → will change to `@/modules/teacher-sessions/TeacherSessions` |
| Session detail | `/teacher/sessions/:sessionId` — lazy from `@/modules/teacher/pages/SessionDetail` → will change to `@/modules/teacher-sessions/TeacherSessionDetail` |
| Guards | Inherited from `teacher-root`: maintenance → auth → session → role |

Both routes are fully wired. The lazy import paths must be updated to point to the new module.

### 2.4 Query keys relevant to sessions

```ts
queryKeys.polling.sessions.list(params)       // ['sessions', 'list', params] — used by useSessionsList
queryKeys.polling.sessions.detail(id)          // ['sessions', 'detail', id] — used by useSessionDetail
```

Both are already prefetched by `useTeacherPrefetch()` on workspace mount via:
- `queryClient.prefetchQuery(queryKeys.polling.sessions.list({}))` — from M30 RE-TCH-1

---

## 3. Baseline Analysis (Teacher Dashboard — Module 31)

### 3.1 Teacher Dashboard composition pattern

```
TeacherDashboard (page)
├── TeacherWelcomeBanner         → useTeacherSession() → greeting
├── DashboardSummary             → useSessionsList() → session counts (live, scheduled, today)
├── ActiveSessionSummary         → useSessionsList() → currently live session card
├── RecentClassroomActivity      → useNotifications() proxy → activity timeline
├── PendingReviewSummary         → placeholder (no backend endpoint)
├── NotificationSummary          → useUnreadCount() + useNotifications() → badge + latest
└── QuickActionShortcuts         → static links
```

Key architectural decisions from M31:
- **Per-page data ownership** — each page fetches its own data via TanStack Query hooks
- **States handled per-view**: loading (skeleton), error (InlineError + retry), empty (EmptyState)
- **CSS Grid layout** — responsive with breakpoints
- **Zero new npm dependencies** — reuse design system
- **Reuse existing teacher API hooks** — no new API services

### 3.2 Sessions delta from teacher dashboard baseline

| Aspect | Teacher Dashboard (M31) | Teacher Sessions (M32) |
|---|---|---|
| Data source | `useSessionsList` (read-only) | `useSessionsList`, `useSessionDetail`, `useCreateSessionMutation`, `useStartSessionMutation`, `useEndSessionMutation` |
| Mutations | None | Create, start, end sessions |
| Pages | 1 page (dashboard) | 2 pages (list + detail) |
| List complexity | Simple counts | Paginated table/card list with status badges |
| Detail view | None | Session metadata, actions (start/end), status display |
| Modals | None | Create session dialog |

---

## 4. Backend Compatibility Analysis

### 4.1 Available endpoints for teacher sessions

| Method | Path | Returns | Used by | Status |
|---|---|---|---|---|
| `GET` | `/v1/sessions` | `OffsetPage<SessionDTO>` | TeacherSessions list | ✅ Available (existing) |
| `GET` | `/v1/sessions/{id}` | `SessionDTO` | TeacherSessionDetail | ✅ Available (existing) |
| `POST` | `/v1/sessions` | `CreatedResponse` | Create session | ✅ Available (existing) |
| `POST` | `/v1/sessions/{id}/start` | `SessionDTO` | Start session | ✅ Available (existing) |
| `POST` | `/v1/sessions/{id}/end` | `SessionDTO` | End session | ✅ Available (existing) |

### 4.2 Backend compatibility verdict

**Fully compatible.** All five endpoints are already wrapped in production-ready hooks in `@/modules/teacher/api`. No backend contract changes required.

The frontend create body is `Omit<SessionDTO, 'id' | 'status' | 'endsAt'>` — includes `title`, `courseId`, `teacherId`, `startsAt`, `questionCount`.

---

## 5. Engineering Decisions

### 5.1 Module location

**Decision: Create a `teacher-sessions/` module at `src/modules/teacher-sessions/`, peer to `teacher-dashboard/`. The route registry lazy imports change from `@/modules/teacher/pages/Sessions` and `@/modules/teacher/pages/SessionDetail` to `@/modules/teacher-sessions/TeacherSessions` and `@/modules/teacher-sessions/TeacherSessionDetail`.**

| Alternative | Considered | Rejected because |
|---|---|---|
| New `teacher-sessions/` module | **Selected** | Follows the established feature-module pattern; clean separation from teacher workspace infrastructure; allows its own components/hooks/utils/tests |
| In-place rewrite of `Sessions.tsx` and `SessionDetail.tsx` | considered | Teacher module would accumulate all feature pages with co-located sub-components; teacher-dashboard precedent favors feature modules |

### 5.2 Page composition

**Decision: Two pages with independent data fetching:**

```
TeacherSessions (page — /teacher/sessions)
├── Page header with title + "Create Session" button
├── Session list (paginated table/card grid)
│   ├── Per-session: title, course, date, status badge, question count, actions
│   └── States: loading skeleton, error with retry, empty with "Create first session" CTA
└── Create Session dialog (modal overlay)

TeacherSessionDetail (page — /teacher/sessions/:sessionId)
├── Page header with back button + session title + status badge
├── Metadata section (course, start date, end date, question count)
├── Actions section (Start / End / View Live Monitoring)
└── States: loading skeleton, error with retry, not-found empty state
```

### 5.3 Session status display

Each session has one of four statuses mapped to visual badges:

| Status | Badge variant | Badge label | Actions available |
|---|---|---|---|
| `draft` | outline / neutral | "Draft" | — |
| `scheduled` | secondary / info | "Scheduled" | Start |
| `live` | brand / success | "Live" | End, View Live Monitoring |
| `ended` | outline / muted | "Ended" | — |

### 5.4 Session list strategy

**Decision: Use `useSessionsList({})` with default pagination. Render sessions as a table/card hybrid (cards on mobile, table on desktop). No client-side sorting or filtering — backend handles that via `ListParams`.**

The list shows:
- Title, courseId, startsAt (formatted), status badge, questionCount
- Action button per row: Start (for scheduled), End (for live), View (for ended)
- Pagination at the bottom (reuse `OffsetPage` structure)

### 5.5 Refresh strategy

| Data | Query | staleTime | Refetch on focus | Notes |
|---|---|---|---|---|
| Sessions list | `useSessionsList({})` | 30s | Yes | Already configured in teacher API |
| Session detail | `useSessionDetail(id)` | 0 | Yes | Fresh data every visit; no stale cache for detail |
| Start session | `useStartSessionMutation` | — | — | Invalidates list + detail cache on success |
| End session | `useEndSessionMutation` | — | — | Invalidates list + detail cache on success |
| Create session | `useCreateSessionMutation` | — | — | Invalidates list cache on success |

**No new polling or interval-based refresh.** Existing TanStack Query config with focus refetch is sufficient.

### 5.6 Optimistic vs pessimistic updates

**Decision: Pessimistic updates for all mutations.** Wait for server response, then invalidate cache. No optimistic updates.

| Alternative | Considered | Rejected because |
|---|---|---|
| Pessimistic | **Selected** | Session lifecycle (start/end) changes server-side state; optimistic could show stale/invalid state if the backend rejects the action |
| Optimistic | considered | Session status transitions are critical; incorrect optimistic state would confuse teachers |

Mutated data is refreshed via `invalidateQueries` on success:
- Start/end → invalidates detail + list
- Create → invalidates list

### 5.7 Lazy loading

**Decision: Both pages are already lazy-loaded via route registry imports. No additional code splitting within the module.**

`TeacherSessions` and `TeacherSessionDetail` are separate Vite chunks. They share hooks and utilities from the module barrel.

### 5.8 Session creation UX

**Decision: Modal dialog overlay on the sessions list page.** No separate create page.

The create dialog:
- Form fields: `title` (text), `courseId` (text), `startsAt` (datetime picker or text), `questionCount` (number)
- Submit calls `useCreateSessionMutation`
- On success: close dialog, show toast, list refreshes
- On error: show inline error in dialog

**No form validation library.** Simple required-field checks inline (title required, startsAt required).

### 5.9 Detail page navigation

**Decision: Back button uses `useNavigate(-1)` with fallback to `/teacher/sessions`.** The "View Live Monitoring" button navigates to `/teacher/live-monitoring/:sessionId` (route already exists).

### 5.10 Responsive layout

| Breakpoint | Sessions list | Session detail |
|---|---|---|
| `< 768px` (mobile) | Card layout (1 col) | Full-width card stack |
| `768-1023px` (tablet) | Card layout (2 col) | Content + sidebar |
| `≥ 1024px` (desktop) | Table layout | Content + sidebar |

### 5.11 Empty state

When no sessions exist:
- Sessions list shows `EmptyState` with "No sessions yet" and CTA button "Create your first session" that opens the create dialog
- Session detail shows `EmptyState` with "Session not found" when the id doesn't match

### 5.12 Cache strategy

**Decision: No new caching layer.** All session data flows through existing TanStack Query hooks from `@/modules/teacher/api`.

| Query key | staleTime | gcTime | Notes |
|---|---|---|---|
| `queryKeys.polling.sessions.list({})` | 30s | 5min | Sessions list |
| `queryKeys.polling.sessions.detail(id)` | 0 | 5min | Session detail (fresh every visit) |

### 5.13 Mutation error handling

Start/end mutations can fail (e.g., session already started/ended by another device). On error, show `ErrorBanner` with the error message and a retry button. The list/detail caches are invalidated on error too to ensure the UI reflects actual state.

### 5.14 No WebSocket integration

The sessions module does not subscribe to any STOMP topics. Live updates to session status come from manual refresh (refetch button) or the existing `useTeacherPrefetch` on workspace remount.

---

## 6. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/teacher-sessions/context.md` | This file | — |
| `src/modules/teacher-sessions/TeacherSessions.tsx` | Sessions list page (pagination, create dialog, status management) | 120 |
| `src/modules/teacher-sessions/TeacherSessionDetail.tsx` | Session detail page (metadata, actions, status) | 100 |
| `src/modules/teacher-sessions/components/SessionStatusBadge.tsx` | Reusable status badge component | 30 |
| `src/modules/teacher-sessions/components/SessionRow.tsx` | Table row / card for a single session | 60 |
| `src/modules/teacher-sessions/components/SessionTimeline.tsx` | Session metadata display | 50 |
| `src/modules/teacher-sessions/components/CreateSessionDialog.tsx` | Create session modal form | 80 |
| `src/modules/teacher-sessions/hooks/useSessionActions.ts` | Start/end mutation wrapper with confirmation | 40 |
| `src/modules/teacher-sessions/__tests__/TeacherSessions.test.tsx` | List page tests | 60 |
| `src/modules/teacher-sessions/__tests__/TeacherSessionDetail.test.tsx` | Detail page tests | 60 |
| `src/modules/teacher-sessions/__tests__/SessionStatusBadge.test.tsx` | Badge tests | 25 |
| `src/modules/teacher-sessions/__tests__/CreateSessionDialog.test.tsx` | Dialog tests | 50 |
| `src/modules/teacher-sessions/__tests__/SessionRow.test.tsx` | Row tests | 40 |
| `src/modules/teacher-sessions/index.ts` | Barrel export | 10 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Change lazy import `TeacherSessions` from `@/modules/teacher/pages/Sessions` to `@/modules/teacher-sessions/TeacherSessions`. Change lazy import `TeacherSessionDetail` from `@/modules/teacher/pages/SessionDetail` to `@/modules/teacher-sessions/TeacherSessionDetail`. |
| `docs/constitution/06-module-registry.md` | Add teacher-sessions module entry; update teacher module page count (remove Sessions, SessionDetail → adjust count); add dependency graph entry; update file counts |
| `docs/constitution/07-api-registry.md` | Add teacher-sessions as consumer of sessions endpoints |

### No files to remove

---

## 7. Dependencies

**Zero new npm dependencies.** All needed packages are already in `package.json`:

```json
"react": "^18.3.1",
"react-router-dom": "^6.27.0",
"@tanstack/react-query": "^5.59.0",
"zustand": "^4.5.5",
"lucide-react": "^0.453.0"
```

The implementation uses only existing design system components (`Card`, `Button`, `Badge`, `Spinner`, `Skeleton`, `EmptyState`, `InlineError`, `Pagination`, `Dialog`) from `@/core/design-system/components` and existing hooks from `@/modules/teacher/api`.

---

## 8. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| No backend endpoint for session scheduling | `startsAt` field in `sessionService.create` body — scheduling is frontend-provided, backend stores | Low |
| Start/end race condition (two browsers) | Pessimistic updates + invalidation on error; UI reflects actual server state | Low |
| Sessions list fetched by both teacher-dashboard and teacher-sessions | TanStack Query deduplication — same `queryKey` = one HTTP request | Low (already mitigated) |
| Session detail stale if status changes from another view | staleTime=0 on detail query; invalidation on mutations | Low |
| Route change /teacher/sessions/:sessionId and /teacher/sessions conflict | React Router param precedence — `/teacher/sessions` matches exact, `/:sessionId` is matched after | Low |
| Create session form has no validation library | Simple required-field checks; no complex validation needed for MVP | Low |

---

## 9. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-TS-1 — Session sorting and filtering

Extend the sessions list with sort controls (by date, status) and filter tabs (All, Live, Scheduled, Ended).

- **Benefits:** Teachers can navigate large session lists.
- **Estimated impact:** Medium.

### RE-TS-2 — Session search

Add a search bar that queries sessions by title via `ListParams.search`.

- **Benefits:** Quick access to specific sessions.
- **Estimated impact:** Low.

### RE-TS-3 — Bulk actions

Allow selecting multiple sessions and performing bulk start/end or delete.

- **Benefits:** Efficiency for power users.
- **Trade-offs:** Increased UI complexity.
- **Estimated impact:** High.

### RE-TS-4 — Scheduling calendar view

Add a calendar view toggle to the sessions list, showing sessions by date.

- **Benefits:** Visual scheduling overview.
- **Estimated impact:** High.

### RE-TS-5 — Session duplication

Allow duplicating a session (title, question set) as a new draft.

- **Benefits:** Reuse session templates.
- **Estimated impact:** Medium.

### RE-TS-6 — Delete session

When backend supports DELETE `/v1/sessions/{id}`, add delete action with confirmation dialog.

- **Benefits:** Clean up draft sessions.
- **Estimated impact:** Low.

---

## 10. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: sessions lives at `src/modules/teacher-sessions/`
- [ ] Page composition: list page + detail page with independent data fetching
- [ ] Session lifecycle: create, view list, view detail, start, end
- [ ] Backend compatibility: uses only existing endpoints (GET/POST sessions, start, end)
- [ ] Prohibited features: no analytics calculations, no student categorization, no question generation, no transcript analysis, no AI recommendations, no admin functionality
- [ ] No LMS features: no homework, courses, assignments, continue learning
- [ ] Loading: per-page skeleton loading
- [ ] Error: per-page ErrorBanner with retry
- [ ] Empty states: "No sessions yet" with create CTA; "Session not found" for invalid detail
- [ ] Mutation handling: pessimistic updates with cache invalidation on success; error display on failure
- [ ] Route integration: lazy import paths updated in `routeRegistry.ts`
- [ ] Typecheck: zero new TypeScript errors
- [ ] Testing: page-level tests with mocked TanStack Query
- [ ] Maintainability: zero new npm dependencies, zero new API services
- [ ] Accessibility: `role="main"`, `aria-label` on pages, screen-reader-friendly states

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
