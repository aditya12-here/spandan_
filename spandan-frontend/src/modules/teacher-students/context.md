# Spandan Frontend — Teacher Students Module (Context)

> Phase 1 deliverable — architecture analysis, registry analysis, backend compatibility, engineering decisions, files to create, files to modify, dependencies, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Teacher Students — current state

The teacher students page (`/teacher/students`) is a 17-line placeholder:

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/teacher/pages/Students.tsx` | 17 | Single `<Card>` with "Students list will render here." |

**No student list, no detail view, no search, no filtering, no individual summaries exist today.**

### 1.2 Available teacher infrastructure (Modules 30-33)

| Component/Hook | Purpose |
|---|---|
| `TeacherWorkspaceRoot` | Composition root — ErrorBoundary + WorkspaceLoader + WorkspaceLayout + Outlet |
| `useTeacherSession` | Facade: `{ userId, role, fullName, email, currentPath, isLiveSessionActive }` → provides `classroomId` |
| `useTeacherPrefetch` | Warms sessions list + unread count cache on workspace mount |
| `useSessionsList(params)` | Returns `OffsetPage<SessionDTO>` — staleTime 30s |

### 1.3 Existing teacher API surface

| File | Hooks | Endpoint |
|---|---|---|
| `teacher/api/queries.ts` | `useSessionsList(params)`, `useSessionDetail(id)`, `useCurrentQuestion(sessionId)` | `GET /v1/sessions`, `GET /v1/sessions/{id}`, `GET /v1/sessions/{id}/current` |
| `teacher/api/mutations.ts` | `useStartSessionMutation`, `useEndSessionMutation`, `useCreateSessionMutation` | `POST /v1/sessions/{id}/start`, `POST /v1/sessions/{id}/end`, `POST /v1/sessions` |

### 1.4 Existing analytics API surface (from teacher-analytics — Module 33)

| File | Hooks | Endpoint |
|---|---|---|
| `teacher-analytics/api/queries.ts` | `useClassroomAnalytics(id)`, `useStudentCategories(id)`, `useDistribution(id)`, `useTrends(id)`, `useCohortHistory(id)` | Analytics Service classroom endpoints |

The `useStudentCategories` hook returns `StudentCategoryDTO[]` — categorized student data with accuracy/participation bins. This is useful for the student list as a supplementary data source but does not provide full student roster data (email, join date, cohort history).

### 1.5 Existing design system primitives

| Component | Import path | Use in teacher students |
|---|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody`, `CardFooter` | `@/core/design-system/components/Card` | Page containers, detail sections |
| `Button` (7 variants, 3 sizes, loading state) | `@/core/design-system/components/Button` | Search actions, navigation |
| `Input` | `@/core/design-system/components/Input` | Search bar |
| `Select` | `@/core/design-system/components/Select` | Filter dropdowns |
| `Spinner` (4 sizes, `role="status"`) | `@/core/design-system/components/Spinner` | Inline loading |
| `Skeleton`, `CardSkeleton` | `@/core/design-system/components/Skeleton` | Loading states |
| `Badge` | `@/core/design-system/components/Badge` | Accuracy/participation category labels |
| `EmptyState`, `InlineEmptyState` | `@/core/design-system/components/EmptyState` | Empty data |
| `ErrorBanner`, `InlineError` | `@/core/design-system/components/ErrorBanner` | Error states |
| `Pagination` | `@/core/design-system/components/Pagination` | Student list pagination |
| `MetricCard`, `StatisticCard`, `SummaryCard` | `@/core/design-system/data-display` | Student summary metrics |

### 1.6 Existing routing and navigation

| Concern | Detail |
|---|---|
| Students route | `/teacher/students` — lazy `TeacherStudents` from `@/modules/teacher/pages/Students` |
| Workspace | `TeacherWorkspace` (lazy from `@/modules/teacher/workspace` → `TeacherWorkspaceRoot`) |
| Guards | `[{ maintenance }, { auth }, { session }, { role, allow: ['TEACHER', 'ADMIN'] }]` |
| Nav tree | "Classroom" group: Students (Users), Analytics (BarChart3), Question Generation (ClipboardList) |

**No student detail route exists.** The list route is a placeholder.

### 1.7 Existing query keys

```ts
queryKeys.analytics.classroomStudents(id)          // ['analytics', 'classroom', id, 'students'] — existing (M33)
queryKeys.analytics.classroomCohortHistory(id)     // ['analytics', 'classroom', id, 'cohort-history'] — existing (M33)
```

No student-specific query keys exist for individual student detail or classroom roster. They will be added as part of this module.

### 1.8 Existing core utilities

| Utility | Import path | Used for |
|---|---|---|
| `parseIsoDate(iso)` | `@/core/utils/date` | Parse ISO date strings |
| `formatDate(date, opts)` | `@/core/utils/date` | Format timestamps for display |
| `useDebouncedValue` | `@/core/hooks` | Debounce search input |
| `usePagination` | `@/core/hooks` | Page-based navigation (if available) |

---

## 2. Registry Analysis

### 2.1 Module Registry drift

| Source | Registry claims | Actual |
|---|---|---|
| Students page placeholder | Listed as part of teacher module (21 source files) | Students.tsx (17 lines) exists at `teacher/pages/` |
| Teacher students | Not listed as a separate feature module | Module 34 will create `teacher-students/` |

**Drift Notice:** Registry treats Students as a teacher module page. Module 34 will extract it into a feature module and update the registry entry.

### 2.2 API Registry — services consumed by Teacher Students

| Service | Port | Gateway prefix | Teacher Students usage |
|---|---|---|---|
| Analytics Service | 8086 | `/api/v1/analytics/...` | Student category data, individual student summaries, cohort history |
| Auth Service | 8081 | `/api/v1/auth/...` | Teacher identity (via useTeacherSession) |

### 2.3 Route Registry

| Concern | Detail |
|---|---|
| Students list | `/teacher/students` — lazy from `@/modules/teacher/pages/Students` → will change to `@/modules/teacher-students/TeacherStudents` |
| Student detail (new) | `/teacher/students/:studentId` — new route, lazy from `@/modules/teacher-students/TeacherStudentDetail` |
| Guards | Inherited from `teacher-root`: maintenance → auth → session → role |

The list route is fully wired. A new detail route must be added. The lazy import path must be updated to point to the new module.

### 2.4 Query keys relevant to teacher students

```ts
queryKeys.analytics.classroomStudents(id)         // ['analytics', 'classroom', id, 'students'] — existing (M33)
queryKeys.analytics.classroomCohortHistory(id)    // ['analytics', 'classroom', id, 'cohort-history'] — existing (M33)
```

New keys needed:
- `students.classroom(id)` — student roster list
- `students.detail(studentId)` — individual student detail + summary
- `students.cohortHistory(studentId)` — individual cohort history

---

## 3. Baseline Analysis (Teacher Analytics — Module 33)

### 3.1 Teacher Analytics composition pattern (baseline for student summary)

```
TeacherAnalytics (page)
├── SessionAnalyticsSummary       → MetricCard row for classroom-level stats
├── AccuracyChart                 → per-session accuracy chart
├── ParticipationChart            → per-session participation chart
├── Distribution charts           → accuracy + participation distribution
├── StudentCategorizationTable    → filterable table with category badges
├── TrendChart                    → accuracy + participation over time
└── CohortHistoryCard             → joined/removed stats
```

Key architectural decisions from M33:
- **Per-widget data ownership** — each widget fetches independently via TanStack Query
- **Backend-authoritative only** — no client-side analytics calculations
- **Backend-provided categorization bins** — frontend only filters
- **Per-widget loading/error/empty states** — partial failure resilience
- **Zero new npm dependencies** — reuse design system + recharts

### 3.2 Teacher Students delta from teacher analytics baseline

| Aspect | Teacher Analytics (M33) | Teacher Students (M34) |
|---|---|---|
| Scope | Classroom-level analytics | Individual student roster + detail |
| Pages | 1 page (analytics dashboard) | 2 pages (list + detail) |
| List | StudentCategorizationTable (filterable) | Full student roster with search + filter |
| Detail | No individual student view | Individual student with summary, cohort history |
| Data source | Analytics Service (classroom endpoints) | Student Management Service + Analytics Service |
| Search | None | By student name |
| Mutations | None | None (read-only) |

### 3.3 What does NOT change

- Backend-authoritative data only
- Per-widget loading/error/empty states
- Per-widget data ownership (TanStack Query)
- No mutations on student data (read-only)
- Module dependency direction
- Design system reuse
- Zero new npm deps

---

## 4. Backend Compatibility Analysis

### 4.1 Required endpoints for teacher students

| Method | Path | Returns | Used by | Status |
|---|---|---|---|---|
| `GET` | `/v1/analytics/classroom/{id}/students` | `StudentCategoryDTO[]` | Student list supplementary data (accuracy/participation) | ✅ Available (M33) |
| `GET` | `/v1/analytics/classroom/{id}/cohort-history` | `CohortHistoryDTO` | Classroom-level cohort stats | ✅ Available (M33) |
| `GET` | `/v1/students/{id}` | `StudentDetailDTO` | Individual student detail | ⚠️ Assumed available — verify |
| `GET` | `/v1/students/{id}/summary` | `StudentSummaryDTO` | Individual student summary (accuracy, participation) | ⚠️ Assumed available — verify |
| `GET` | `/v1/students/{id}/cohort-history` | `CohortEntryDTO[]` | Individual cohort membership changes | ⚠️ Assumed available — verify |

### 4.2 Backend compatibility verdict

**Partially compatible.** The `GET /v1/analytics/classroom/{id}/students` endpoint is available and provides categorized student data. However, individual student detail endpoints (`/v1/students/{id}`) and individual student summary endpoints are not explicitly documented in the API registry.

If individual endpoints are unavailable, the module falls back to:
- Student basic info from the classroom students list (name, category)
- Session-level analytics from existing Analytics Service endpoints
- Display "Not available" EmptyState for missing sub-endpoints

**No backend contract changes required for Phase 1.** Missing endpoints display empty/placeholder states.

### 4.3 DTO shapes (assumed from backend conventions)

```ts
interface StudentDetailDTO {
  studentId: string;
  fullName: string;
  email: string;
  avatarUrl?: string;
  joinedAt: Iso8601Date;
  totalSessions: number;
  averageAccuracy: number;
  averageParticipation: number;
  lastActiveAt?: Iso8601Date;
}

interface StudentSummaryDTO {
  accuracy: number;
  participation: number;
  sessionsCompleted: number;
  questionsAnswered: number;
  correctAnswers: number;
  trend: 'improving' | 'stable' | 'declining';
}

interface CohortEntryDTO {
  action: 'joined' | 'removed';
  date: Iso8601Date;
  reason?: string;
}
```

---

## 5. Engineering Decisions

### 5.1 Module location

**Decision: Create a `teacher-students/` module at `src/modules/teacher-students/`, peer to `teacher-analytics/` and `teacher-sessions/`. The route registry lazy import changes from `@/modules/teacher/pages/Students` to `@/modules/teacher-students/TeacherStudents`. A new `/teacher/students/:studentId` route is added for student detail.**

| Alternative | Considered | Rejected because |
|---|---|---|
| New `teacher-students/` module | **Selected** | Follows the established feature-module pattern (teacher-dashboard, teacher-sessions, teacher-analytics); clean separation from teacher workspace infrastructure |
| In-place rewrite of `Students.tsx` | considered | Teacher module would accumulate student components, detail views, and utils |

### 5.2 Page composition

**Decision: Two pages with independent data fetching:**

```
TeacherStudents (page — /teacher/students)
├── Page header with title "Students"
├── Search bar + filter bar (accuracy/participation categories)
├── Student list (paginated table/card grid)
│   ├── Per-student: name, email, accuracy, participation, category badges, sessions completed
│   └── States: loading skeleton, error with retry, empty with "No students found"
└── Click row → navigate to /teacher/students/:studentId

TeacherStudentDetail (page — /teacher/students/:studentId)
├── Page header with back button + student name + category badges
├── Student Summary (MetricCard row: accuracy, participation, sessions completed)
├── Cohort History (timeline of joined/removed events)
└── States: loading skeleton, error with retry, not-found empty state
```

### 5.3 Student list strategy

**Decision: Use `useStudentCategories(classroomId)` from teacher-analytics as the primary data source for the student list, supplemented with a new `useStudentRoster(classroomId)` query if a full roster endpoint exists.**

The student list shows:
- Name, email, accuracy %, participation %
- Accuracy category badge (high/medium/low)
- Participation category badge (high/medium/low)
- Sessions completed count
- Clickable row → navigate to detail page

If a full roster endpoint (`GET /v1/students?classroomId={id}`) is available, it provides email and join date. Otherwise, the list derives from the existing `StudentCategoryDTO[]` with name + categories.

### 5.4 Search strategy

**Decision: Client-side search over fetched student list, debounced at 300ms. Search matches against `fullName` and `email` (when available).**

| Alternative | Considered | Rejected because |
|---|---|---|
| Client-side search | **Selected** | Student lists are small enough (typically < 100); instant feedback; no additional backend endpoint needed |
| Backend search via query param | considered | No documented backend search endpoint; fancier but adds latency |

Uses `useDebouncedValue` from `core/hooks`. The search term filters the `StudentCategoryDTO[]` array by name.

### 5.5 Filter UX

**Decision: Reuse the category filter pattern from teacher-analytics — independent dropdown selects for accuracy category and participation category, supporting "All" as default.**

```
Accuracy: [All ▼]   Participation: [All ▼]
```

Filters apply client-side over the fetched student list, composing with the search term. No debounce needed for filters (instant apply).

### 5.6 Detail panel strategy

**Decision: Separate page route `/teacher/students/:studentId` rather than a sidebar panel or modal.**

| Alternative | Considered | Rejected because |
|---|---|---|
| Separate page route | **Selected** | Shareable URLs; back/forward navigation; fits workspace layout pattern; consistent with session detail pattern |
| Sidebar slide-over panel | considered | Not shareable; adds complexity to list page state |
| Modal overlay | considered | Poor for deep linking; poor for data-heavy content |

### 5.7 Student summary display

**Decision: MetricCard row at the top of the detail page showing accuracy %, participation %, sessions completed. Derived from `StudentSummaryDTO` when available, or from aggregated student category data when not.**

Same visual pattern as `SessionAnalyticsSummary` from teacher-analytics.

### 5.8 Cohort history display

**Decision: Timeline-style card showing joined and removed events with dates and reasons. Derived from `CohortEntryDTO[]` when the individual endpoint is available.**

If the individual cohort history endpoint is unavailable, show an EmptyState "Cohort history not available" — same pattern as teacher-analytics.

### 5.9 Refresh strategy

| Data | Query | staleTime | Refetch on focus | Notes |
|---|---|---|---|---|
| Student roster | `useStudentRoster(classroomId)` | 30s | Yes | List of students in classroom |
| Student categories | `useStudentCategories(classroomId)` | 30s | Yes | Categorized data (reused from M33) |
| Student detail | `useStudentDetail(studentId)` | 30s | Yes | Individual student info |
| Student summary | `useStudentSummary(studentId)` | 30s | Yes | Individual summary metrics |
| Student cohort history | `useStudentCohortHistory(studentId)` | 5min | No | Changes rarely |

**No new polling or interval-based refresh.** Existing TanStack Query config with focus refetch is sufficient.

### 5.10 Cache strategy

**Decision: New query keys for student roster and individual student data under `queryKeys.students.*`.**

```ts
students: {
  classroom: (id: string) => ['students', 'classroom', id] as const,
  detail: (studentId: string) => ['students', 'detail', studentId] as const,
  summary: (studentId: string) => [...queryKeys.students.detail(studentId), 'summary'] as const,
  cohortHistory: (studentId: string) => [...queryKeys.students.detail(studentId), 'cohort-history'] as const,
}
```

### 5.11 Lazy loading

**Decision: Both pages are already lazy-loaded (or will be) via route registry imports. No additional code splitting within the module.**

`TeacherStudents` and `TeacherStudentDetail` are separate Vite chunks. They share components from the module barrel.

### 5.12 Responsive layout

| Breakpoint | Students list | Student detail |
|---|---|---|
| `< 768px` (mobile) | Card layout (1 col) | Full-width card stack |
| `768-1023px` (tablet) | Card layout (2 col) | Content + summary sidebar |
| `≥ 1024px` (desktop) | Table layout | Content + summary sidebar |

### 5.13 Empty state

| View | Empty state |
|---|---|
| Students list (no data) | "No students in this classroom" with informational text |
| Students list (no search results) | "No students match your search" with clear-search CTA |
| Student detail (not found) | "Student not found" with back-to-list button |
| Student detail (no summary) | "Analytics summary not available" — EmptyState |
| Cohort history (no data) | "No cohort changes recorded" — EmptyState |

### 5.14 Loading states

| Widget | Loading state |
|---|---|
| Student list table | TableSkeleton with 5 rows |
| Search/filter bar | No skeleton (renders immediately) |
| Student detail header | CardSkeleton |
| Student summary metrics | 3x CardSkeleton in a row |
| Cohort history | CardSkeleton |

### 5.15 Error handling

Each section handles its own error state via `InlineError` or `ErrorBanner`. One section error does not affect others:
- Student list fetch error → ErrorBanner with retry
- Student detail fetch error → ErrorBanner with retry
- Student summary error → InlineError within detail page
- Cohort history error → InlineError within detail page

### 5.16 No mutations

**The teacher students module is read-only.** No student editing, deletion, or modification. No mutations are created or used.

### 5.17 No WebSocket integration

The teacher students module does not subscribe to any STOMP topics. All data is fetched via REST with standard staleTime caching. Live updates to student data are not required for v1.

### 5.18 Accessibility

- Student list uses proper `<table>` semantics with `<th scope="col">`
- Search input has associated `<label>` via `aria-label`
- Filter controls have `aria-label`
- Detail page uses semantic `<article>` or `<section>` landmarks
- Clickable rows use `<a>` or `<button>` with `role="link"`
- Color-blind accessible category badges (text + icon, not color-only)
- Keyboard-navigable list rows and filter controls

---

## 6. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/teacher-students/context.md` | This file | — |
| `src/modules/teacher-students/TeacherStudents.tsx` | Student list page (search, filter, paginated table) | 120 |
| `src/modules/teacher-students/TeacherStudentDetail.tsx` | Individual student detail page (summary, cohort history) | 100 |
| `src/modules/teacher-students/api/types.ts` | DTOs: StudentDetailDTO, StudentSummaryDTO, CohortEntryDTO | 50 |
| `src/modules/teacher-students/api/studentsService.ts` | REST calls for student roster, detail, summary, cohort history | 50 |
| `src/modules/teacher-students/api/queries.ts` | TanStack Query hooks: useStudentRoster, useStudentDetail, useStudentSummary, useStudentCohortHistory | 60 |
| `src/modules/teacher-students/components/StudentTable.tsx` | Paginated student table/card list with category badges | 100 |
| `src/modules/teacher-students/components/SearchFilterBar.tsx` | Search input + accuracy/participation filter dropdowns | 55 |
| `src/modules/teacher-students/components/StudentSummaryCards.tsx` | MetricCard row: accuracy, participation, sessions completed | 50 |
| `src/modules/teacher-students/components/CohortHistoryTimeline.tsx` | Timeline of joined/removed events | 60 |
| `src/modules/teacher-students/__tests__/TeacherStudents.test.tsx` | List page render + search/filter tests | 70 |
| `src/modules/teacher-students/__tests__/TeacherStudentDetail.test.tsx` | Detail page render + summary tests | 60 |
| `src/modules/teacher-students/__tests__/StudentTable.test.tsx` | Table rendering + pagination tests | 55 |
| `src/modules/teacher-students/__tests__/SearchFilterBar.test.tsx` | Search + filter tests | 45 |
| `src/modules/teacher-students/__tests__/StudentSummaryCards.test.tsx` | Summary metrics tests | 35 |
| `src/modules/teacher-students/__tests__/CohortHistoryTimeline.test.tsx` | Timeline render tests | 35 |
| `src/modules/teacher-students/index.ts` | Barrel export | 10 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Change lazy import `TeacherStudents` from `@/modules/teacher/pages/Students` to `@/modules/teacher-students/TeacherStudents`. Add new lazy import for `TeacherStudentDetail` and route entry for `/teacher/students/:studentId`. |
| `src/core/api/queryKeys.ts` | Add `students` key factory with `classroom()`, `detail()`, `summary()`, `cohortHistory()` methods. |
| `docs/constitution/06-module-registry.md` | Add teacher-students module entry; update teacher module page count (remove Students); add dependency graph entry; update file counts |
| `docs/constitution/07-api-registry.md` | Add teacher-students as consumer of student + analytics endpoints |

### No files to remove

The original `src/modules/teacher/pages/Students.tsx` placeholder remains but becomes dead code when the route registry is updated. It should be cleaned up in a future pass.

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

The implementation uses only existing design system components (`Card`, `Button`, `Input`, `Select`, `Badge`, `Spinner`, `Skeleton`, `EmptyState`, `InlineError`, `Pagination`) from `@/core/design-system/components`, existing hooks from `@/modules/teacher/api` and `@/modules/teacher-analytics/api`, and data-display components (`MetricCard`).

---

## 8. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| No individual student detail endpoint (`GET /v1/students/{id}`) | Detail page derives from classroom students list data; shows EmptyState for unavailable sections | Medium |
| No individual student summary endpoint | Summary cards show "Not available" with EmptyState | Medium |
| No individual cohort history endpoint | CohortHistoryTimeline shows EmptyState | Low |
| Student roster large (many students) | Pagination via OffsetPage; default page size 20 | Low |
| Search over large student list | Debounced client-side search is instant for < 200 students; if list grows, backend search will be needed | Low |
| Student category data already fetched by teacher-analytics but not shared | TanStack Query deduplication — same `queryKey` = one HTTP request; both modules can use the same key | Low (positive) |
| Route change /teacher/students lazy import path | Route registry change required: `@/modules/teacher/pages/Students` → `@/modules/teacher-students/TeacherStudents` | Low |
| Student detail route conflicts with list route | `/teacher/students` matches exact; `/:studentId` is matched after — React Router param precedence | Low |

---

## 9. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 1.**

### RE-TS-1 — Student communication (email/message)

Add a "Send message" action to the student detail page, opening a compose view or linking to external communication.

- **Benefits:** Teachers can reach out to individual students.
- **Estimated impact:** Medium.

### RE-TS-2 — Student session history

Show a list of sessions the student participated in, with per-session accuracy and participation breakdown.

- **Benefits:** Deeper insight into student engagement patterns.
- **Estimated impact:** Medium.

### RE-TS-3 — Bulk student export

Download student roster as CSV from the list page.

- **Benefits:** Offline roster management.
- **Estimated impact:** Low.

### RE-TS-4 — Student comparison

Select two or more students and compare their metrics side-by-side.

- **Benefits:** Identify performance patterns across student groups.
- **Estimated impact:** High.

### RE-TS-5 — Student search via backend

When the student list grows beyond 200, switch from client-side search to backend query param search.

- **Benefits:** Scalable search for large classrooms.
- **Estimated impact:** Low.

### RE-TS-6 — Delete student from cohort

When backend supports DELETE `/v1/students/{id}/cohort`, add remove action with confirmation dialog.

- **Benefits:** Manage cohort membership.
- **Trade-offs:** Must guard against accidental removal.
- **Estimated impact:** Medium (frontend), Medium (backend).

---

## 10. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: teacher students lives at `src/modules/teacher-students/`
- [ ] Page composition: list page + detail page with independent data fetching
- [ ] Backend compatibility: uses only existing endpoints (`analytics/classroom/{id}/students`, assumed `/v1/students/...`)
- [ ] Prohibited features enforced: no student editing, no student deletion, no AI recommendations, no homework management, no course management, no semester management, no admin functionality
- [ ] Read-only: all student data is backend-authoritative; no mutations
- [ ] Loading: per-section skeleton loading
- [ ] Error: per-section ErrorBanner with retry
- [ ] Empty states: per-section EmptyState with contextual message
- [ ] Client-side search: debounced at 300ms, matches name and email
- [ ] Category filtering: independent accuracy + participation filters; combined support
- [ ] Student categorization: backend-provided bins only — no client-side calculation
- [ ] Cohort history: timeline display when backend provides individual data
- [ ] Route integration: lazy import path updated in `routeRegistry.ts`; new detail route added
- [ ] Query keys: new student keys added to `core/api/queryKeys.ts`
- [ ] Typecheck: zero new TypeScript errors
- [ ] Testing: page-level tests with mocked TanStack Query
- [ ] Maintainability: zero new npm dependencies
- [ ] Accessibility: semantic table, keyboard-navigable list, accessible search/filter controls
- [ ] Performance: debounced search, paginated list, per-widget data ownership

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
