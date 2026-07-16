# Spandan Frontend — Student Analytics Module (Context)

> Phase 1 deliverable — existing architecture analysis, backend compatibility,
> engineering decisions, implementation plan.
> Phase 2 will produce the production-ready code based on this document.

---

## 1. Existing Architecture Analysis

### 1.1 Current Student Analytics Page

| File | Lines | Purpose |
|---|---|---|
| `src/modules/student/pages/Analytics.tsx` | 17 | Placeholder `<Card>` — "Personal performance charts will render here" |
| `src/modules/student/api/analyticsService.ts` | 57 | `studentAnalyticsService`: `metrics()`, `leaderboard()`, `historical()` |
| `src/modules/student/api/queries.ts` | 32 | `useStudentMetrics()`, `useLeaderboard()` — TanStack Query wrappers |

The analytics page at `/student/analytics` is a **17-line placeholder** — no data fetching, no charts, no metrics display. Every other student page (Home, LiveSession, etc.) is similarly a placeholder.

### 1.2 Existing Analytics Infrastructure

**`StudentMetricsDTO`** — the core analytics shape returned by the backend:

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

**API methods (`analyticsService.ts`):**
- `metrics(studentId)` → `GET /v1/analytics/students/${studentId}/metrics` → `StudentMetricsDTO`
- `leaderboard(params)` → `GET /v1/analytics/leaderboard` → `CursorPage<LeaderboardEntryDTO>`
- `historical(params)` → `GET /v1/analytics/historical` → `StudentMetricsDTO[]`

**TanStack Query wrappers (`queries.ts`):**
- `useStudentMetrics(enabled?)` — `staleTime: 30_000`, keyed by `queryKeys.analytics.studentSummary(id)`
- `useLeaderboard(params?)` — `staleTime: 10_000`, keyed by `queryKeys.analytics.leaderboard(params)`

### 1.3 Existing Analytics Types (core/types/analytics/)

| File | Exports |
|---|---|
| `stat.ts` | `Stat`, `StatValue`, `StatTrend` |
| `timeSeries.ts` | `TimeSeriesPoint`, `TimeSeries`, `TimeRange`, `Granularity` |
| `trend.ts` | `Trend`, `TrendDirection`, `TrendComparison` |
| `comparison.ts` | `Comparison`, `ComparisonGroup`, `Benchmark` |
| `metric.ts` | `Metric`, `MetricCard`, `MetricCategory`, `MetricThreshold` |

These types exist at the infrastructure level but are **not consumed** by any page yet.

### 1.4 Routing Integration

- **Path:** `/student/analytics`
- **Route ID:** `student-analytics`
- **Workspace:** StudentWorkspace
- **Lazy import:** `@/modules/student/pages/Analytics` → exports `StudentAnalytics`
- **Guards:** `[{ maintenance }, { auth }, { session }, { role, allow: ['STUDENT'] }]`
- **Icon:** `BarChart3`
- **Nav tree:** Group "Learn" in `workspaceNavRegistry.STUDENT`

### 1.5 Available Design System Components

| Component | Import | Relevance |
|---|---|---|
| `MetricCard` | `@/core/design-system/data-display/cards/MetricCard` | KPI tile with optional trend |
| `StatisticCard` | `@/core/design-system/data-display/cards/StatisticCard` | Hero numeric display |
| `ScoreCard` | `@/core/design-system/data-display/score/ScoreCard` | Score + grade + comparison |
| `Progress` (Linear, Circular, Stepper) | `@/core/design-system/data-display/progress/Progress` | Participation progress |
| `Timeline` | `@/core/design-system/data-display/timeline/Timeline` | Activity timeline |
| `ActivityFeed` | `@/core/design-system/data-display/activity-feed/ActivityFeed` | Recent items stream |
| `AnimatedNumber` | `@/core/design-system/data-display/number/AnimatedNumber` | Animated metric numbers |
| `StatusBadge` | `@/core/design-system/data-display/status/StatusBadge` | Semantic status |
| `Card` variants | `@/core/design-system/components/Card` | Card, CardHeader, CardTitle, etc. |
| `EmptyState` | `@/core/design-system/components/EmptyState` | Empty state placeholder |
| `ErrorBanner` | `@/core/design-system/components/ErrorBanner` | Error display with retry |
| `Skeleton` | `@/core/design-system/components/Skeleton` | Loading skeletons |
| `Spinner` | `@/core/design-system/components/Spinner` | Loading spinner |

### 1.6 Available Hooks & State

| Hook | Source | Usage |
|---|---|---|
| `useStudentSession()` | `@/modules/student/hooks/useStudentSession` | `userId`, `fullName`, `role` |
| `useStudentMetrics()` | `@/modules/student/api/queries` | Basic metrics data |
| `useAuthStore` | `@/core/state/stores/authStore` | `user?.userId` |
| `useResponsive` | `@/core/hooks/useResponsive` | Responsive breakpoints |

### 1.7 Query Keys (existing, analytics namespace)

```ts
analytics: {
  all: ['analytics'] as const,
  student: (studentId: string) => ['analytics', 'student', studentId] as const,
  studentSummary: (studentId: string) => ['analytics', 'student', studentId, 'summary'] as const,
  leaderboard: (params) => ['analytics', 'leaderboard', params] as const,
  historical: (params) => ['analytics', 'student', params.studentId, 'historical', params.from, params.to] as const,
}
```

---

## 2. Registry Analysis

### 2.1 Architecture Manifest (§4.2 — Student Module)

The manifest lists the student module with pages including `Analytics.tsx`. The student module's API layer exports `studentAnalyticsService` and `studentApiQueries`. The Analytics page is listed as "placeholder" — no real implementation.

### 2.2 Module Registry (§3 — Student Module)

Lists `Analytics.tsx` at `modules/student/pages/Analytics.tsx`. 13 source files in the student module. No `student-analytics` module exists yet.

### 2.3 API Registry (§2.6 — Analytics Service)

| Method | Path | Auth | Consumer | Notes |
|---|---|---|---|---|
| GET | `/api/v1/analytics/student/{id}` | STUDENT | `modules/student/api/analyticsService.ts` | Student metrics |
| GET | `/api/v1/analytics/leaderboard` | JWT | `modules/student/pages/Leaderboard.tsx` | Leaderboard data |
| GET | `/api/v1/analytics/historical` | JWT | (various) | Historical trends |
| GET | `/api/v1/analytics/engagement` | JWT | `student-home` | Engagement metrics |
| GET | `/api/v1/analytics/student/{id}/home` | STUDENT | `student-home` | Dashboard aggregates |

The existing `metrics()` method calls `/v1/analytics/students/${studentId}/metrics` (note: plural "students" in path).

---

## 3. Gap Analysis: Business Requirements vs Current Backend DTOs

### 3.1 Required Business Metrics

| Metric | In `StudentMetricsDTO`? | Notes |
|---|---|---|
| Accuracy % | ✅ `accuracy` | Available |
| Correct / Incorrect | ✅ `correctCount` / `incorrectCount` | Available |
| Participation % | ✅ `participation` | Available |
| Questions Attempted | `=(correct + incorrect)` | Derivative |
| Questions Missed | ✅ `notAnsweredCount` | Available |
| Average Response Time | ✅ `averageResponseTimeMs` | Available |
| Quick Correct | ❌ | New DTO needed |
| Late Correct | ❌ | New DTO needed |
| Quick Incorrect | ❌ | New DTO needed |
| Late Incorrect | ❌ | New DTO needed |
| Current Correct Streak | ✅ `streak` | Available |
| Best Correct Streak | ❌ | New DTO needed |
| Correct Streak Timeline | ❌ | New DTO needed |
| Class Average Comparison | ❌ | New DTO needed |
| Performance Trends | ✅ `historical()` returns `StudentMetricsDTO[]` | Available |

### 3.2 Verdict

**Partially compatible.** The existing `StudentMetricsDTO` covers the core metrics (accuracy, participation, streaks, counts, response time). Missing are: quick/late breakdown, best streak, correct streak timeline, and class average comparison. These require either:
- New backend endpoints/fields
- Or a new `StudentAnalyticsDetailDTO` that extends `StudentMetricsDTO` with the additional fields

For Phase 2, I assume the backend provides a detailed analytics endpoint that returns an expanded DTO. If the backend does not yet have these fields, they fall back to `null` / "coming soon" on the frontend.

---

## 4. Backend Compatibility Strategy

### 4.1 Endpoints Used

| Method | Path | Expected DTO | Purpose |
|---|---|---|---|
| GET | `/v1/analytics/students/{id}/metrics` | `StudentMetricsDTO` | Core metrics — reuses existing |
| GET | `/v1/analytics/historical` | `StudentMetricsDTO[]` | Trend data — reuses existing |
| GET | `/v1/analytics/students/{id}/detail` | `StudentAnalyticsDetailDTO` | **New** — quick/late breakdown, best streak, class comparison |
| GET | `/v1/analytics/leaderboard` | `CursorPage<LeaderboardEntryDTO>` | Class rank context |

### 4.2 New `StudentAnalyticsDetailDTO`

The Phase 2 implementation will define an enhanced DTO:

```ts
interface StudentAnalyticsDetailDTO {
  // Base (repeated from metrics)
  accuracy: number;
  participation: number;
  averageResponseTimeMs: number;
  streak: number;
  bestStreak: number | null;
  correctCount: number;
  incorrectCount: number;
  notAnsweredCount: number;

  // Quick/Late breakdown
  quickCorrectPercent: number | null;
  lateCorrectPercent: number | null;
  quickIncorrectPercent: number | null;
  lateIncorrectPercent: number | null;

  // Streak timeline
  streakHistory: Array<{ sessionId: string; date: string; streak: number }> | null;

  // Class average comparison
  classAverageAccuracy: number | null;
  classAverageParticipation: number | null;
  classAverageResponseTimeMs: number | null;
  percentileRank: number | null;

  // Trend data (pre-computed by backend)
  trend: 'up' | 'down' | 'stable' | null;
}
```

If the backend returns `null` for a field, the UI shows "—" (not available).

---

## 5. Engineering Decisions

### 5.1 Module location — `src/modules/student-analytics/`

**Decision:** New feature module at `src/modules/student-analytics/`, peer to `student-home/` and `student-live-session/`.

| Alternative | Considered | Rejected because |
|---|---|---|
| Inline in `modules/student/pages/` | considered | Complex page with widgets, hooks, API extensions, tests — warrants its own module boundary |
| New module | **Selected** | Consistent with `student-home` and `student-live-session` pattern |

### 5.2 Chart library — `recharts`

**Decision:** Use `recharts` for all chart visualizations (trend lines, bar charts, streak timeline).

| Alternative | Considered | Rejected because |
|---|---|---|
| `nivo` | considered | Larger bundle; less React-idiomatic API |
| `visx` | considered | Low-level; more code needed per chart |
| Pure CSS/SVG | considered | Too much effort for interactive charts |
| `recharts` | **Selected** | React-native, composable, well-typed, 200 KB gzipped |

**Why:** `recharts` is the most widely adopted React chart library. It supports the chart types required (line for trends, bar for breakdowns) and composable theming with Tailwind.

### 5.3 Layout — workspace layout (inherited)

**Decision:** The analytics page renders inside the existing `StudentWorkspace` layout (sidebar + header). No custom layout.

The route is already registered as a child of `student-root` which is wrapped in `StudentWorkspace`. No layout changes needed.

### 5.4 Data fetching — extend existing service, not replace

**Decision:** Add a `detail()` method to the existing `studentAnalyticsService` rather than creating a separate API service.

| Alternative | Considered | Rejected because |
|---|---|---|
| New `analyticsDetailService.ts` | considered | Duplicates the API pattern; same base URL, same client |
| Extend `AnalyticsService` interface | **Selected** | One service interface evolves with the module |

### 5.5 Caching strategy

| Data | staleTime | gcTime | Refetch on Focus |
|---|---|---|---|
| Basic metrics | 30 s | 5 min | yes |
| Detail analytics (quick/late, etc.) | 30 s | 5 min | yes |
| Historical trends | 5 min | 30 min | no |
| Streak timeline | 30 s | 5 min | yes |
| Class comparison | 30 s | 5 min | yes |

**Reason:** Analytics data does not change intra-session frequently. A 30-second stale time is consistent with the existing `useStudentMetrics` default. Historical trends are slower-changing (5 minutes).

### 5.6 Widget architecture — independent data fetching

**Decision:** Each visual section (MetricsGrid, TrendChart, BreakdownChart, StreakSection, ComparisonSection) fetches its own data via TanStack Query. Following the same per-widget pattern as `student-home`.

| Alternative | Considered | Rejected because |
|---|---|---|
| Single query at page level | considered | One error takes down the whole page; hard to compose |
| Per-widget queries | **Selected** | Partial failure resilience; widgets appear progressively |

### 5.7 Lazy loading — keep existing pattern

**Decision:** The analytics page is already lazy-loaded via `routeRegistry`. No change.

The route registry's lazy import will change from `@/modules/student/pages/Analytics` to `@/modules/student-analytics/StudentAnalytics`.

### 5.8 Responsive layout

**Decision:** CSS Grid layout with 2/3/4 column breakpoints, consistent with `student-home`.

- **Mobile (<640px):** Single column
- **Tablet (640-1023px):** 2 columns
- **Desktop (≥1024px):** 2 columns (metrics row) + full-width charts

### 5.9 Empty / Error / Loading states

**Decision:** Each section handles its own loading skeleton, error banner, and empty state.

| Section | Loading | Error | Empty |
|---|---|---|---|
| Metrics grid | 4x `MetricCard` skeleton | `ErrorBanner` | N/A (always has data or error) |
| Trend chart | `Skeleton` rectangle | `ErrorBanner` | "No trend data yet" |
| Breakdown | `Skeleton` bars | `ErrorBanner` | "Not enough data" |
| Streak section | `Skeleton` | `ErrorBanner` | "No streak data" |
| Comparison | `Skeleton` | `ErrorBanner` | "No comparison data" |

### 5.10 Router integration

**Decision:** Update the lazy import in `routeRegistry.ts` from `@/modules/student/pages/Analytics` to `@/modules/student-analytics/StudentAnalytics`. The nav item in `workspaceNavRegistry` stays unchanged (it references the path `/student/analytics`, not the module).

### 5.11 No additional npm dependencies beyond `recharts`

**Decision:** `recharts` is the only new dependency. All other needed packages are already in `package.json`:
- `react`, `react-dom`, `react-router-dom`
- `@tanstack/react-query`
- `zustand`
- `lucide-react` (icons)
- Tailwind CSS (styling)

### 5.12 Accessibility — WCAG AA

**Decision:** All charts include `aria-label`, `role="img"`, and a text fallback. Keyboard navigation supported. Color contrast meets WCAG AA.

### 5.13 State synchronization from queryKeys

**Decision:** Add an `analyticsDetail` entry to `queryKeys` for the new detail endpoint:

```ts
analyticsDetail: (studentId: string) => ['analytics', 'student', studentId, 'detail'] as const,
```

This keeps the query key convention consistent with the existing `analytics.studentSummary`.

---

## 6. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/student-analytics/context.md` | This file | 250 |
| `src/modules/student-analytics/index.ts` | Barrel | 20 |
| `src/modules/student-analytics/StudentAnalytics.tsx` | Page composition | 80 |
| `src/modules/student-analytics/api/analyticsService.ts` | Detail endpoint + DTO | 60 |
| `src/modules/student-analytics/api/queries.ts` | TanStack Query wrappers | 40 |
| `src/modules/student-analytics/hooks/useAnalyticsDetail.ts` | Detail data hook | 30 |
| `src/modules/student-analytics/hooks/useComparisonData.ts` | Class comparison hook | 30 |
| `src/modules/student-analytics/components/MetricsGrid.tsx` | 4 KPI cards | 60 |
| `src/modules/student-analytics/components/TrendChart.tsx` | Line chart (accuracy, participation, response time) | 80 |
| `src/modules/student-analytics/components/BreakdownChart.tsx` | Stacked bar (quick/late correct/incorrect) | 70 |
| `src/modules/student-analytics/components/StreakSection.tsx` | Current + best streak + timeline | 60 |
| `src/modules/student-analytics/components/ComparisonSection.tsx` | Student vs Class Average | 60 |
| `src/modules/student-analytics/components/SummaryHeader.tsx` | Title + subtitle + period selector | 30 |
| `src/modules/student-analytics/components/SkeletonGrid.tsx` | Loading skeleton for metrics grid | 25 |
| `src/modules/student-analytics/utils/formatters.ts` | Score/time formatting helpers | 30 |
| `src/modules/student-analytics/utils/period.ts` | Time range presets + labels | 20 |
| `src/modules/student-analytics/types.ts` | `StudentAnalyticsDetailDTO` + chart types | 50 |
| `src/modules/student-analytics/__tests__/StudentAnalytics.test.tsx` | Page render + section composition | 80 |
| `src/modules/student-analytics/__tests__/MetricsGrid.test.tsx` | KPI render + loading/error states | 60 |
| `src/modules/student-analytics/__tests__/TrendChart.test.tsx` | Chart render + empty state | 50 |
| `src/modules/student-analytics/__tests__/BreakdownChart.test.tsx` | Breakdown render + null handling | 50 |
| `src/modules/student-analytics/__tests__/StreakSection.test.tsx` | Streak display + timeline | 50 |
| `src/modules/student-analytics/__tests__/ComparisonSection.test.tsx` | Comparison render + null state | 50 |
| `src/modules/student-analytics/__tests__/utils.test.ts` | Formatter + period utility tests | 40 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Change lazy import: `@/modules/student/pages/Analytics` → `@/modules/student-analytics/StudentAnalytics` |
| `src/core/state/queryKeys.ts` | Add `analyticsDetail(studentId)` entry |
| `package.json` | Add `recharts` dependency |

### Files to create at the end (per BARREL FILE RULE)

| Path | Action |
|---|---|
| `src/modules/student-analytics/index.ts` | Barrel — export page, components, hooks, types |

The barrel is **created last** after every file is in place.

---

## 7. Dependencies

### New third-party packages

| Package | Version (expected) | Purpose |
|---|---|---|
| `recharts` | ^2.12.0 | Line charts, bar charts for analytics visualization |

### Existing dependencies used

```json
"react": "^18.3.1",
"react-dom": "^18.3.1",
"react-router-dom": "^6.27.0",
"@tanstack/react-query": "^5.59.0",
"zustand": "^4.5.5",
"lucide-react": "^0.453.0",
"tailwindcss": "^4.0.0"
```

---

## 8. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| Backend `StudentAnalyticsDetailDTO` missing fields | Default to `null`; UI shows "—"; documented as backend gap | Medium |
| `recharts` typing issues | `recharts` v2 ships its own TS types; common with React 18 | Low |
| Chart re-render performance with `recharts` | Memoize data; use `PureComponent` child components | Low |
| No quick/late breakdown endpoint | Fall back to basic metrics display; log warning | Medium |
| No class average endpoint | Hide ComparisonSection entirely | Low |
| Route registry import change fails | Single import in `routeRegistry.ts`; verified at build time | Low |
| Page skeleton flash if cache is cold | Per-section skeletons; prefetch on workspace mount (future) | Low |

---

## 9. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-SA-1 — Analytics prefetch on workspace mount

When the student workspace mounts, prefetch `/v1/analytics/students/{id}/metrics` and `/v1/analytics/students/{id}/detail` so the analytics page renders instantly.

- **Benefits:** Instant render on navigation
- **Trade-offs:** Slightly higher initial bandwidth
- **Impact:** Low

### RE-SA-2 — Export analytics as PDF

Add an "Export as PDF" button that renders the page to an image and generates a downloadable PDF.

- **Benefits:** Offline record
- **Trade-offs:** New dependency (`html2canvas` + `jspdf`)
- **Impact:** Medium

### RE-SA-3 — Date range picker for trends

Replace the period preset selector with a full date-range picker for custom trend analysis.

- **Benefits:** Custom time range
- **Trade-offs:** More complex UI
- **Impact:** Medium

### RE-SA-4 — Animated metric transitions

Use `AnimatedNumber` from the design system for counter-style metrics (accuracy %, score) to animate on load.

- **Benefits:** Polished UX
- **Trade-offs:** Minimal
- **Impact:** Low

### RE-SA-5 — Subject/course filtering

Add a filter to scope analytics to a specific course or subject area.

- **Benefits:** Contextual analytics
- **Trade-offs:** New backend endpoint
- **Impact:** Medium

---

## 10. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: module lives at `src/modules/student-analytics/`
- [ ] Page composition: `StudentAnalytics` page composes 5 sections (metrics, trends, breakdown, streaks, comparison)
- [ ] Per-section data fetching: each section fetches independently, handles loading/error/empty states
- [ ] Backend compatibility: reuses existing `StudentMetricsDTO`; handles null for missing detail fields
- [ ] No calculated metrics: all values come from backend-authoritative endpoints
- [ ] Chart rendering: `recharts` line/bar charts with proper accessibility attributes
- [ ] Responsive: CSS Grid layout with mobile/tablet/desktop breakpoints
- [ ] Loading: per-section skeletons (no page-level spinner)
- [ ] Error: per-section `ErrorBanner` with retry
- [ ] Route integration: lazy import path updated in `routeRegistry.ts`
- [ ] Query keys: `analyticsDetail` added to `queryKeys.ts`
- [ ] Testing: section-level tests with mocked data
- [ ] Accessibility: charts have `role="img"` + `aria-label`; color contrast AA
- [ ] Dependencies: `recharts` only new npm dep

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
