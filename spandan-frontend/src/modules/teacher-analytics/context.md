# Spandan Frontend — Teacher Analytics Module (Context)

> Phase 1 deliverable — architecture analysis, registry analysis, backend compatibility, engineering decisions, files to create, files to modify, dependencies, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Teacher Analytics — current state

The teacher analytics page (`/teacher/analytics`) is a 17-line placeholder:

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/teacher/pages/Analytics.tsx` | 17 | Single `<Card>` with "Analytics dashboard will render here." |

**No analytics widgets, no charts, no student categorization, no trend visualization exist today.**

### 1.2 Available teacher infrastructure (Modules 30-32)

| Component/Hook | Purpose |
|---|---|
| `TeacherWorkspaceRoot` | Composition root — ErrorBoundary + WorkspaceLoader + WorkspaceLayout + Outlet |
| `useTeacherSession` | Facade: `{ userId, role, fullName, email, currentPath, isLiveSessionActive }` |
| `useSessionsList(params)` | Returns `OffsetPage<SessionDTO>` — staleTime 30s |
| `useSessionDetail(id)` | Returns `SessionDTO` |
| All teacher API hooks (queries/mutations) | Sessions CRUD and lifecycle |

### 1.3 Existing API surface for analytics

| Endpoint | Service | Auth | Consumer |
|---|---|---|---|
| `GET /api/v1/analytics/classroom/{id}` | Analytics Service `:8086` | TEACHER | No existing consumer |
| `GET /api/v1/analytics/historical` | Analytics Service `:8086` | JWT | No existing consumer |
| `GET /api/v1/analytics/leaderboard` | Analytics Service `:8086` | JWT | `modules/student/pages/Leaderboard.tsx` |
| `GET /api/v1/analytics/engagement` | Analytics Service `:8086` | JWT | `modules/student-home` |
| `GET /api/v1/sessions/{id}/summary` | Response Service `:8085` | JWT | `modules/student/api/analyticsService.ts` |

No teacher-specific analytics consumer exists today. The classroom endpoint is unwired.

### 1.4 Existing design system primitives

| Component | Import path | Use in analytics |
|---|---|---|
| `MetricCard`, `StatisticCard`, `SummaryCard` | `@/core/design-system/data-display` | Summary metrics, stat cards |
| `ScoreCard` | `@/core/design-system/data-display` | Accuracy scores |
| `StatusBadge` | `@/core/design-system/data-display/status` | Categorization badges |
| `Card` variants | `@/core/design-system/components/Card` | Widget containers |
| `Button` | `@/core/design-system/components/Button` | Filter controls, refresh |
| `Badge` | `@/core/design-system/components/Badge` | Category pills |
| `Skeleton`, `CardSkeleton` | `@/core/design-system/components/Skeleton` | Loading states |
| `EmptyState` | `@/core/design-system/components/EmptyState` | Empty data |
| `ErrorBanner` | `@/core/design-system/components/ErrorBanner` | Error states |
| `Spinner` | `@/core/design-system/components/Spinner` | Inline loading |
| `Select` | `@/core/design-system/components/Select` | Filter dropdowns |
| `Tabs`, `SegmentedControl` | `@/core/navigation` | Category/analytics view switching |

### 1.5 Chart library available

`recharts` ^2.15.4 is already in `package.json`. No additional chart dependency required.

### 1.6 Existing routing and navigation

| Concern | Detail |
|---|---|
| Route | `/teacher/analytics` — lazy `TeacherAnalytics` from `@/modules/teacher/pages/Analytics` |
| Workspace | `TeacherWorkspace` (lazy from `@/modules/teacher/workspace` → `TeacherWorkspaceRoot`) |
| Guards | `[{ maintenance }, { auth }, { session }, { role, allow: ['TEACHER', 'ADMIN'] }]` |
| Nav tree | "Classroom" group: Analytics (BarChart3) |

The route is fully wired with a placeholder. The lazy import path must be updated to point to the new module.

### 1.7 Existing query keys

`src/core/api/queryKeys.ts` has analytics keys but only student-scoped:

```ts
analytics: {
  all: ['analytics'] as const,
  student: (studentId: string) => [...queryKeys.analytics.all, 'student', studentId] as const,
  studentSummary: (studentId: string) => [...queryKeys.analytics.student(studentId), 'summary'] as const,
  leaderboard: (params) => [...queryKeys.analytics.all, 'leaderboard', params] as const,
  historical: (params) => [...queryKeys.analytics.student(params.studentId), 'historical', params.from, params.to] as const,
}
```

No teacher classroom analytics keys exist. They will be added as part of this module.

---

## 2. Registry Analysis

### 2.1 Module Registry drift

| Source | Registry claims | Actual |
|---|---|---|
| Analytics page | Listed as `teacher/pages/Analytics.tsx` placeholder | 17-line placeholder — correct |
| Teacher analytics | Not listed as a separate feature module | Module 33 will create `teacher-analytics/` |

**Drift Notice:** No drift detected. Teacher analytics is not yet listed as a separate module.

### 2.2 API Registry — services consumed by Teacher Analytics

| Service | Port | Gateway prefix | Analytics usage |
|---|---|---|---|
| Analytics Service | 8086 | `/api/v1/analytics/...` | Classroom analytics, trends, historical |
| Response Service | 8085 | `/api/v1/interactions` | Session summary |
| Auth Service | 8081 | `/api/v1/auth/...` | Teacher identity (via useTeacherSession) |

### 2.3 Route Registry

| Concern | Detail |
|---|---|
| Route id | `teacher-analytics` (child of `teacher-root`) |
| Path | `/teacher/analytics` |
| Lazy import | `@/modules/teacher/pages/Analytics` → `TeacherAnalytics` (will be updated to `@/modules/teacher-analytics/TeacherAnalytics`) |
| Guards | Inherited from `teacher-root`: maintenance → auth → session → role |

The route is fully wired. The lazy import path must be updated to point to the new module.

### 2.4 Query keys relevant to analytics

```ts
queryKeys.analytics.all                              // ['analytics']
queryKeys.analytics.classroom(id)                     // ['analytics', 'classroom', id] (new)
queryKeys.analytics.classroomSummary(id)               // ['analytics', 'classroom', id, 'summary'] (new)
queryKeys.analytics.historical(params)                 // ['analytics', 'historical', ...] (existing)
```

---

## 3. Baseline Analysis (Existing Feature Modules)

### 3.1 Existing module composition pattern

Every feature module follows the same pattern established by Modules 23-32:

```
modules/<feature-name>/
├── context.md                    — architecture analysis
├── index.ts                      — barrel
├── <FeatureName>.tsx             — page composition
├── components/                   — reusable widgets
├── hooks/                        — feature hooks
├── api/                          — API service + queries + types
└── __tests__/                    — test files
```

### 3.2 Teacher analytics delta from existing modules

| Aspect | Sessions/Dashboard Modules | Teacher Analytics (M33) |
|---|---|---|
| Data source | Polling Service (sessions) | Analytics Service (classroom analytics) |
| Charts | None | Recharts (BarChart, LineChart, PieChart) |
| Filters | Pagination only | Accuracy + Participation category filters |
| Student data | None | Categorized student lists |
| Trend data | None | Historical time-series visualization |
| Widget composition | Static cards | Chart-based widgets + data tables |

---

## 4. Backend Compatibility Analysis

### 4.1 Required endpoints for teacher analytics

| Method | Path | Returns | Used by | Status |
|---|---|---|---|---|
| `GET` | `/v1/analytics/classroom/{id}` | `ClassroomAnalyticsDTO` | Session analytics summary, accuracy, participation | ✅ Available — unwired |
| `GET` | `/v1/analytics/classroom/{id}/students` | `StudentCategoryDTO[]` | Student categorization table | ⚠️ Assumed available — verify |
| `GET` | `/v1/analytics/classroom/{id}/distribution` | `DistributionDTO` | Accuracy + participation distribution charts | ⚠️ Assumed available — verify |
| `GET` | `/v1/analytics/classroom/{id}/trends` | `TrendDTO[]` | Trend visualization | ⚠️ Assumed available — verify |
| `GET` | `/v1/analytics/classroom/{id}/cohort-history` | `CohortHistoryDTO` | Cohort membership history | ⚠️ Assumed available — verify |
| `GET` | `/v1/sessions/{id}/summary` | `SessionSummaryDTO` | Per-session analytics snapshot | ✅ Available — existing |

### 4.2 Backend compatibility verdict

**Partially compatible.** The `GET /v1/analytics/classroom/{id}` endpoint is registered in the API registry but its full sub-resource contract (students, distribution, trends, cohort-history) is not explicitly documented. These sub-resource paths follow REST conventions consistent with the Analytics Service pattern (`/student/{id}`, `/leaderboard`, `/engagement`).

If sub-resources are unavailable, frontend falls back to:
- Session summary from `/v1/sessions/{id}/summary` (Response Service `:8085`)
- Aggregated metrics derived from available classroom data

**No backend contract changes required for Phase 2.** Unavailable sub-endpoints display empty/placeholder states.

### 4.3 DTO shapes (assumed from backend conventions)

```ts
interface ClassroomAnalyticsDTO {
  totalStudents: number;
  totalSessions: number;
  averageAccuracy: number;
  averageParticipation: number;
  activeStudents: number;
  sessionAnalytics: SessionAnalyticsDTO[];
}

interface SessionAnalyticsDTO {
  sessionId: string;
  title: string;
  date: Iso8601Date;
  averageAccuracy: number;
  participationRate: number;
  questionCount: number;
}

interface StudentCategoryDTO {
  studentId: string;
  fullName: string;
  accuracy: number;
  participation: number;
  accuracyCategory: 'high' | 'medium' | 'low';
  participationCategory: 'high' | 'medium' | 'low';
}

interface DistributionDTO {
  accuracy: { range: string; count: number; percentage: number }[];
  participation: { range: string; count: number; percentage: number }[];
}

interface TrendDTO {
  date: Iso8601Date;
  averageAccuracy: number;
  participationRate: number;
  sessionCount: number;
}

interface CohortHistoryDTO {
  joined: number;
  removed: number;
  period: string;
}
```

---

## 5. Engineering Decisions

### 5.1 Module location

**Decision: Create a `teacher-analytics/` module at `src/modules/teacher-analytics/`, peer to `teacher-dashboard/` and `teacher-sessions/`. The route registry lazy import changes from `@/modules/teacher/pages/Analytics` to `@/modules/teacher-analytics/TeacherAnalytics`.**

| Alternative | Considered | Rejected because |
|---|---|---|
| New `teacher-analytics/` module | **Selected** | Follows the established feature-module pattern; clean separation from teacher workspace infrastructure |
| In-place rewrite of `Analytics.tsx` | considered | Teacher module would accumulate analytics components, charts, and utils |

### 5.2 Chart library

**Decision: Use `recharts` for all chart visualizations (BarChart, LineChart, PieChart).**

`recharts` is already in `package.json` (^2.15.4). It is composable, supports responsive containers, and has accessible SVG output. No additional chart library is needed.

| Alternative | Considered | Rejected because |
|---|---|---|
| Recharts | **Selected** | Already installed; composable; SVG-based |
| visx | considered | Not installed; steeper learning curve |
| Chart.js | considered | Not installed; canvas-based (less accessible) |

### 5.3 Chart composition

**Decision: Each chart is a standalone component wrapping recharts primitives. Charts accept typed data props and render their own loading/error/empty states.**

```
AccuracyChart → <BarChart> (accuracy per session or per student)
ParticipationChart → <BarChart> (participation per session)
AccuracyDistributionChart → <PieChart> or <BarChart> (distribution bins)
ParticipationDistributionChart → <PieChart> or <BarChart>
TrendChart → <LineChart> (time-series accuracy + participation)
```

Each chart component uses recharts `ResponsiveContainer` for responsive sizing and renders a custom tooltip with formatted values.

### 5.4 Page composition

**Decision: Single page with tabbed or sectioned layout showing all analytics widgets. Use `SegmentedControl` or `Tabs` for switching between "Overview", "Students", "Trends" views if content exceeds viewport.**

```
TeacherAnalytics (page — /teacher/analytics)
├── Page header with title "Analytics" + subtitle
├── CategoryFilterBar (accuracy category + participation category dropdowns)
├── SessionAnalyticsSummary (MetricCard row: total students, avg accuracy, avg participation, active)
├── AccuracyChart (per-session accuracy bar chart)
├── ParticipationChart (per-session participation bar chart)
├── AccuracyDistributionChart (distribution pie/bar)
├── ParticipationDistributionChart (distribution pie/bar)
├── StudentCategorizationTable (filterable table of categorized students)
├── TrendChart (time-series line chart)
└── CohortHistoryCard (joined/removed history)
```

### 5.5 Session analytics summary

**Decision: Top-level stat cards using `MetricCard` from data-display.**

Derived from `ClassroomAnalyticsDTO`: `totalStudents`, `totalSessions`, `averageAccuracy`, `averageParticipation`, `activeStudents`.

### 5.6 Student categorization

**Decision: Backend-provided bins rendered as a filterable table.**

The `accuracyCategory` and `participationCategory` fields on `StudentCategoryDTO` are backend-authoritative. The `CategoryFilterBar` allows filtering by accuracy category (High/Medium/Low) and participation category (High/Medium/Low), independently or combined. Filtering is client-side over the fetched list.

### 5.7 Distribution charts

**Decision: Accuracy and Participation distribution shown as bar charts with backend-provided bins.**

The `DistributionDTO` contains pre-binned ranges with counts and percentages. No client-side bin calculation.

### 5.8 Trend visualization

**Decision: LineChart with dual y-axes (accuracy % and participation rate) over time.**

The `TrendDTO[]` array is backend-generated. Frontend renders as-is with formatted dates on x-axis, percentage axes, and a legend.

### 5.9 Cohort membership history

**Decision: Card displaying joined/removed counts per period.**

Simple card using `MetricCard` or inline stat display. No chart needed for v1.

### 5.10 Category filter bar

**Decision: Independent dropdown selects for accuracy category and participation category, supporting "All" as default.**

Changes trigger client-side filtering of the student categorization table. Filter state managed via `useAnalyticsFilters` hook.

```ts
interface CategoryFilterState {
  accuracyCategory: 'all' | 'high' | 'medium' | 'low';
  participationCategory: 'all' | 'high' | 'medium' | 'low';
}
```

### 5.11 Refresh strategy

| Data | Query | staleTime | Refetch on focus | Notes |
|---|---|---|---|---|
| Classroom analytics | `useClassroomAnalytics(id)` | 30s | Yes | Full classroom metrics |
| Student categories | `useStudentCategories(classroomId)` | 30s | Yes | Categorized students |
| Distribution | `useDistribution(classroomId)` | 60s | Yes | Distribution bins change infrequently |
| Trends | `useTrends(classroomId, range)` | 60s | No | Historical; no need for aggressive refresh |
| Cohort history | `useCohortHistory(classroomId)` | 5min | No | Changes rarely |

**No new polling or interval-based refresh.** Existing TanStack Query config with focus refetch is sufficient.

### 5.12 Cache strategy

**Decision: New query keys for teacher classroom analytics under `queryKeys.analytics.classroom.*`.**

```ts
analytics: {
  // ... existing student keys
  classroom: (id: string) => [...queryKeys.analytics.all, 'classroom', id] as const,
  classroomSummary: (id: string) => [...queryKeys.analytics.classroom(id), 'summary'] as const,
  classroomStudents: (id: string) => [...queryKeys.analytics.classroom(id), 'students'] as const,
  classroomDistribution: (id: string) => [...queryKeys.analytics.classroom(id), 'distribution'] as const,
  classroomTrends: (id: string, range?: string) => [...queryKeys.analytics.classroom(id), 'trends', range] as const,
  classroomCohortHistory: (id: string) => [...queryKeys.analytics.classroom(id), 'cohort-history'] as const,
}
```

### 5.13 Lazy loading

**Decision: No additional lazy loading. The analytics page itself is already lazy-loaded via route registry. Charts within the page are small enough that further code splitting adds overhead without benefit.**

### 5.14 Responsive layout

| Breakpoint | Layout |
|---|---|
| `< 768px` (mobile) | Single column; charts stack vertically; filters full width |
| `768-1023px` (tablet) | 2-column grid for charts; filters inline |
| `≥ 1024px` (desktop) | 3-column section header; 2-column chart grid; full-width trend chart |

### 5.15 Error handling

Each widget handles its own error state via `ErrorBanner`. One widget error does not affect others. The student categorization table shows `InlineError` on fetch failure. Distribution charts show `EmptyState` if no data.

### 5.16 Loading states

| Widget | Loading state |
|---|---|
| SessionAnalyticsSummary | 4x `CardSkeleton` in a row |
| AccuracyChart / ParticipationChart | `<Skeleton className="h-64 w-full" />` |
| Distribution charts | `<Skeleton className="h-48 w-full" />` |
| StudentCategorizationTable | `TableSkeleton` with 5 rows |
| TrendChart | `<Skeleton className="h-72 w-full" />` |
| CohortHistoryCard | `CardSkeleton` |

### 5.17 Empty state

| Widget | Empty state |
|---|---|
| SessionAnalyticsSummary | All metric cards show "0" or "—" |
| Charts | "No data available" with EmptyState |
| StudentCategorizationTable | "No students found matching filters" |
| CohortHistoryCard | "No cohort changes in this period" |

### 5.18 No WebSocket integration

The analytics module does not subscribe to any STOMP topics. All data is fetched via REST with standard staleTime caching.

### 5.19 Performance: chart memoization

Charts use `React.memo` to prevent re-renders on filter changes unless data changes. Recharts `ResponsiveContainer` prevents layout thrashing.

### 5.20 Accessibility

- All charts use recharts `accessibilityLayer` prop where available
- Charts render `<title>` and `<desc>` SVG elements
- Data tables (student categorization) use proper `<table>` semantics with `<th>` scope
- Filter controls have associated `<label>` elements via `aria-label`
- Color-blind accessible palette using analytics tokens from design system
- Keyboard-navigable filter controls

---

## 6. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/teacher-analytics/context.md` | This file | — |
| `src/modules/teacher-analytics/TeacherAnalytics.tsx` | Page composition — layout, section ordering | 100 |
| `src/modules/teacher-analytics/api/types.ts` | DTOs: ClassroomAnalyticsDTO, StudentCategoryDTO, DistributionDTO, TrendDTO, CohortHistoryDTO | 80 |
| `src/modules/teacher-analytics/api/analyticsService.ts` | REST calls to Analytics Service | 50 |
| `src/modules/teacher-analytics/api/queries.ts` | TanStack Query hooks for all analytics data | 70 |
| `src/modules/teacher-analytics/components/SessionAnalyticsSummary.tsx` | MetricCard row: students, accuracy, participation, active | 50 |
| `src/modules/teacher-analytics/components/AccuracyChart.tsx` | Bar chart: accuracy per session | 60 |
| `src/modules/teacher-analytics/components/ParticipationChart.tsx` | Bar chart: participation per session | 60 |
| `src/modules/teacher-analytics/components/AccuracyDistributionChart.tsx` | Distribution bar/pie chart | 55 |
| `src/modules/teacher-analytics/components/ParticipationDistributionChart.tsx` | Distribution bar/pie chart | 55 |
| `src/modules/teacher-analytics/components/StudentCategorizationTable.tsx` | Filterable student table with category badges | 120 |
| `src/modules/teacher-analytics/components/TrendChart.tsx` | Line chart: accuracy + participation over time | 65 |
| `src/modules/teacher-analytics/components/CohortHistoryCard.tsx` | Joined/removed stat display | 40 |
| `src/modules/teacher-analytics/components/CategoryFilterBar.tsx` | Accuracy + participation category dropdowns | 50 |
| `src/modules/teacher-analytics/hooks/useAnalyticsFilters.ts` | Filter state management | 30 |
| `src/modules/teacher-analytics/__tests__/TeacherAnalytics.test.tsx` | Page render test | 50 |
| `src/modules/teacher-analytics/__tests__/SessionAnalyticsSummary.test.tsx` | Summary widget test | 40 |
| `src/modules/teacher-analytics/__tests__/AccuracyChart.test.tsx` | Chart render test | 40 |
| `src/modules/teacher-analytics/__tests__/ParticipationChart.test.tsx` | Chart render test | 40 |
| `src/modules/teacher-analytics/__tests__/AccuracyDistributionChart.test.tsx` | Distribution chart test | 35 |
| `src/modules/teacher-analytics/__tests__/ParticipationDistributionChart.test.tsx` | Distribution chart test | 35 |
| `src/modules/teacher-analytics/__tests__/StudentCategorizationTable.test.tsx` | Table + filter test | 70 |
| `src/modules/teacher-analytics/__tests__/TrendChart.test.tsx` | Trend chart test | 40 |
| `src/modules/teacher-analytics/__tests__/CohortHistoryCard.test.tsx` | Cohort card test | 30 |
| `src/modules/teacher-analytics/__tests__/CategoryFilterBar.test.tsx` | Filter bar test | 50 |
| `src/modules/teacher-analytics/__tests__/useAnalyticsFilters.test.ts` | Filter hook test | 40 |
| `src/modules/teacher-analytics/index.ts` | Barrel export | 15 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Change lazy import `TeacherAnalytics` from `@/modules/teacher/pages/Analytics` to `@/modules/teacher-analytics/TeacherAnalytics` |
| `src/core/api/queryKeys.ts` | Add `classroom()` and related analytics key factories under `analytics` |
| `docs/constitution/06-module-registry.md` | Add teacher-analytics module entry; update teacher module page count; add dependency graph entry |
| `docs/constitution/07-api-registry.md` | Add teacher-analytics as consumer of analytics endpoints |

### No files to remove

---

## 7. Dependencies

**Zero new npm dependencies.** All needed packages are already in `package.json`:

```json
"recharts": "^2.15.4",
"react": "^18.3.1",
"react-router-dom": "^6.27.0",
"@tanstack/react-query": "^5.59.0",
"zustand": "^4.5.5",
"lucide-react": "^0.453.0"
```

The implementation uses only existing design system components from `@/core/design-system`, existing hooks from `@/modules/teacher/api`, and `recharts` for charting.

---

## 8. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| Backend sub-resource endpoints not available | Widgets show EmptyState/placeholder; documented as backend gap | Medium |
| Classroom analytics data large (many sessions) | staleTime + pagination on session list; TanStack Query cache | Low |
| Chart rendering performance with many data points | Recharts memoization + data limiting on large trend sets | Low |
| Color accessibility for charts | Use design system analytics palette tokens (already WCAG-compatible) | Low |
| Student categorization backend bins change | DTO contract matches backend; frontend renders whatever bins are provided | Low |
| Filter/table re-render storm on interaction | `useAnalyticsFilters` debounced; `React.memo` on Chart components | Low |
| Responsive chart sizing on mobile | Recharts `ResponsiveContainer` with min-height; CSS breakpoints | Low |
| Route registry lazy import pending | Must update `@/modules/teacher/pages/Analytics` → `@/modules/teacher-analytics/TeacherAnalytics` | Low |

---

## 9. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-TA-1 — Drill-down per session

Click a session bar in AccuracyChart → navigate to session detail with analytics context.

- **Benefits:** Deeper investigation of specific sessions.
- **Estimated impact:** Medium.

### RE-TA-2 — Export analytics

Download classroom analytics as CSV or PDF via Reporting Service `:8088`.

- **Benefits:** Share reports outside the platform.
- **Estimated impact:** Low (frontend), Medium (backend).

### RE-TA-3 — Date range picker

Add date range selector for trend chart and distribution data.

- **Benefits:** Teachers can view analytics for specific time periods.
- **Estimated impact:** Low.

### RE-TA-4 — Comparison mode

Compare two sessions or two time periods side-by-side.

- **Benefits:** Identify improvement or decline over time.
- **Estimated impact:** High.

### RE-TA-5 — Real-time analytics during live session

WebSocket subscription to live analytics during an active session (accuracy, participation updating in real time).

- **Benefits:** Live awareness during class.
- **Estimated impact:** Medium.

### RE-TA-6 — Anomaly detection alerts

When accuracy or participation drops significantly, surface an alert banner.

- **Benefits:** Proactive intervention.
- **Estimated impact:** Medium (backend), Low (frontend).

---

## 10. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: analytics lives at `src/modules/teacher-analytics/TeacherAnalytics.tsx`
- [ ] Page composition: page renders summary + charts + categorization table + trend + cohort history
- [ ] Backend compatibility: uses only existing Analytics Service endpoints (`/v1/analytics/classroom/*`)
- [ ] Prohibited features enforced: no AI recommendations, no risk prediction, no weak-concept inference, no frontend analytics calculations, no course/homework/semester analytics, no manual ranking logic
- [ ] Chart library usage: recharts only — no additional chart dependencies
- [ ] Loading: per-widget skeleton loading
- [ ] Error: per-widget ErrorBanner with retry
- [ ] Empty states: per-widget EmptyState with contextual message
- [ ] Category filtering: independent accuracy + participation filters; combined support
- [ ] Student categorization: backend-provided bins only — no client-side calculation
- [ ] Trend visualization: backend-generated TrendDTO rendered as LineChart
- [ ] Cohort membership history: joined/removed counts displayed when backend provides data
- [ ] Route integration: lazy import path updated in `routeRegistry.ts`
- [ ] Query keys: new analytics keys added to `core/api/queryKeys.ts`
- [ ] Typecheck: zero new TypeScript errors
- [ ] Testing: widget-level tests with mocked data and TanStack Query
- [ ] Maintainability: zero new npm dependencies
- [ ] Accessibility: chart accessibility layer, semantic table, keyboard-navigable filters
- [ ] Performance: chart memoization, ResponsiveContainer, debounced filters
