# Spandan Frontend — Student Leaderboard Module (Context)

> Phase 1 deliverable — existing architecture analysis, backend compatibility,
> engineering decisions, implementation plan.
> Phase 2 will produce the production-ready code based on this document.

---

## 1. Existing Architecture Analysis

### 1.1 Current Student Leaderboard Page

| File | Lines | Purpose |
|---|---|---|
| `src/modules/student/pages/Leaderboard.tsx` | 17 | Placeholder `<Card>` — "Leaderboard table will render here." |
| `src/modules/student/api/analyticsService.ts` | 57 | `studentAnalyticsService`: `metrics()`, `leaderboard()`, `historical()` |
| `src/modules/student/api/queries.ts` | 32 | `useStudentMetrics()`, `useLeaderboard()` — TanStack Query wrappers |

The leaderboard page at `/student/leaderboard` is a **17-line placeholder** — no data fetching, no ranking display, no filters.

### 1.2 Existing Leaderboard Infrastructure

**`LeaderboardEntryDTO`** — the core leaderboard DTO:

```ts
interface LeaderboardEntryDTO {
  rank: number;
  studentId: string;
  displayName: string;
  score: number;
  correctCount: number;
}
```

**API methods (`analyticsService.ts`):**
- `leaderboard(params, signal)` → `GET /v1/analytics/leaderboard` → `CursorPage<LeaderboardEntryDTO>`

**TanStack Query wrapper (`queries.ts`):**
- `useLeaderboard(params?)` — `staleTime: 10_000`, keyed by `queryKeys.analytics.leaderboard(params)`

### 1.3 Existing Design System Leaderboard Component

A production-ready `LeaderboardList` exists at `@/core/design-system/data-display/leaderboard/Leaderboard.tsx`:

| Feature | Detail |
|---|---|
| Windowed rendering | Default window 50, initial 25 rows, intersection-observer-driven |
| Podium styling | Top 3 (gold/silver/bronze) with ring highlight |
| Movement indicators | ArrowUp/ArrowDown/Minus based on `previousRank` |
| Avatar + name | Uses `@/core/design-system/components/Avatar` |
| Animated score | Uses `AnimatedNumber` |
| Breakdown | Optional correct/incorrect/notAnswered counts |
| Badges | Optional streak badges, quiz master, etc. |
| Empty state | Built-in "No rankings yet." fallback |
| Load more | Intersection observer + "Load more" button |

**`LeaderboardEntry` interface:**
```ts
interface LeaderboardEntry {
  id: string;
  name: string;
  avatarSrc?: string;
  score: number;
  correct?: number;
  incorrect?: number;
  notAnswered?: number;
  previousRank?: number;
  badges?: Array<{ id: string; label: string; tone?: 'success' | 'warning' | 'info' }>;
  onClick?: () => void;
}
```

**Existing consumer:** `modules/student-live-session/components/LeaderboardLive.tsx` uses a narrower `LeaderboardEntry` type for the live-session sidebar — distinct from the standalone leaderboard page.

### 1.4 Routing Integration

- **Path:** `/student/leaderboard`
- **Route ID:** `student-leaderboard`
- **Workspace:** StudentWorkspace
- **Lazy import:** `@/modules/student/pages/Leaderboard` → exports `StudentLeaderboard`
- **Guards:** `[{ maintenance }, { auth }, { session }, { role, allow: ['STUDENT'] }]`
- **Icon:** `Award`
- **Nav tree:** Group "Learn" in `workspaceNavRegistry.STUDENT` (line 32) — `{ id: 'student-leaderboard', label: 'Leaderboard', to: '/student/leaderboard', icon: Award, keywords: ['ranking', 'top'] }`

### 1.5 Available Design System Components

| Component | Import | Relevance |
|---|---|---|
| `LeaderboardList` | `@/core/design-system/data-display/leaderboard/Leaderboard` | Ranked list with windowing, podium, movement, animated scores |
| `LeaderboardEntry` (type) | `@/core/design-system/data-display/leaderboard/Leaderboard` | Entry shape matching backend DTO |
| `MetricCard` | `@/core/design-system/data-display/cards/MetricCard` | KPI tile for user's rank/score |
| `StatisticCard` | `@/core/design-system/data-display/cards/StatisticCard` | Hero numeric display |
| `AnimatedNumber` | `@/core/design-system/data-display/number/AnimatedNumber` | Animated score values |
| `Card` variants | `@/core/design-system/components/Card` | Card, CardHeader, CardTitle, etc. |
| `EmptyState` | `@/core/design-system/components/EmptyState` | Empty state placeholder |
| `InlineEmptyState` | `@/core/design-system/components/EmptyState` | Compact empty state |
| `ErrorBanner` | `@/core/design-system/components/ErrorBanner` | Error display with retry |
| `InlineError` | `@/core/design-system/components/ErrorBanner` | Inline error |
| `Skeleton` | `@/core/design-system/components/Skeleton` | Loading skeletons |
| `Badge` | `@/core/design-system/components/Badge` | Rank/info badges |

### 1.6 Available Hooks & State

| Hook | Source | Usage |
|---|---|---|
| `useLeaderboard()` | `@/modules/student/api/queries` | Fetches `CursorPage<LeaderboardEntryDTO>` with 10s staleTime |
| `useAuthStore` | `@/core/state/stores/authStore` | `user?.userId` for identifying current user in ranking |
| `useStudentSession()` | `@/modules/student/hooks/useStudentSession` | `userId`, `fullName`, `role` |
| `useResponsive` | `@/core/hooks/useResponsive` | Responsive breakpoints |

### 1.7 Query Keys (existing, analytics namespace)

```ts
analytics: {
  all: ['analytics'] as const,
  student: (studentId: string) => ['analytics', 'student', studentId] as const,
  studentSummary: (studentId: string) => ['analytics', 'student', studentId, 'summary'] as const,
  studentDetail: (studentId: string) => ['analytics', 'student', studentId, 'detail'] as const,
  studentTrends: (studentId: string, period: string) => ['analytics', 'student', studentId, 'trends', period] as const,
  leaderboard: (params: { courseId?: string; limit?: number } = {}) =>
    ['analytics', 'all', 'leaderboard', params] as const,
  historical: (params) => ['analytics', 'student', params.studentId, 'historical', params.from, params.to] as const,
}
```

The existing `queryKeys.analytics.leaderboard(params)` key is sufficient. No new query keys needed.

---

## 2. Registry Analysis

### 2.1 Architecture Manifest (§4)

Lists `modules/student/pages/Leaderboard.tsx` as an active student page. The student module's API layer exports `studentAnalyticsService` and `studentApiQueries`.

**Drift notice:** The manifest does not yet reference a `student-leaderboard` module. Phase 2 will update the affected section.

### 2.2 Module Registry (§10 — Student Routes)

| Path | Page Component | Status |
|---|---|---|
| `/student/leaderboard` | `modules/student/pages/Leaderboard` | Active |

Also listed in §3 Student Module file map: `pages/Leaderboard.tsx`.

The registry lists `student-live-session` as planned (0 source files). The leaderboard module is not yet listed.

**Drift notice:** Phase 2 will add a `student-leaderboard` entry to the module inventory table (§1) and the file map.

### 2.3 API Registry (§2.6 — Analytics Service)

| Method | Path | Auth | Consumer | Notes |
|---|---|---|---|---|
| GET | `/api/v1/analytics/leaderboard` | JWT | `modules/student/pages/Leaderboard.tsx` | Leaderboard data |

The existing endpoint is fully compatible. No new endpoints needed.

**Caching strategy** (from §7 of API registry):
| Data | staleTime | gcTime | Refetch on Focus | WS Updates |
|---|---|---|---|---|
| Leaderboard | 10 s | 5 min | no | yes (live WS) |

---

## 3. Gap Analysis: Business Requirements vs Current Backend DTOs

### 3.1 Required Business Features

| Feature | In `LeaderboardEntryDTO`? | Notes |
|---|---|---|
| Current Individual Rank | ✅ `rank` | Available |
| Leaderboard Position | ✅ Via `CursorPage<LeaderboardEntryDTO>` | Available |
| Student Score Summary | ✅ `score`, `correctCount` | Available |
| Rank Changes | ⚠️ `previousRank` not in DTO | **Not in current DTO.** Movement tracking requires backend to provide previous rank. |
| Participant Count | ❌ Not in response | **Not in current response.** Would require `totalCount` or `totalParticipants` from backend. |
| Leaderboard Filters | ⚠️ `courseId` param exists | The existing `LeaderboardEntryDTO` supports `courseId` and `limit` params. Backend-authoritative. |

### 3.2 Verdict

**Fully compatible for core features; partially compatible for enhancements.**

| Feature | Status | Action |
|---|---|---|
| Current rank | ✅ Available | Map `rank` to display |
| Leaderboard entries | ✅ Available | Map to `LeaderboardEntry` for `LeaderboardList` |
| Score | ✅ Available | Display via `AnimatedNumber` |
| Correct count | ✅ Available | Show breakdown |
| Rank change (previousRank) | ❌ Not in DTO | Omit movement indicator; show "—" as fallback |
| Participant count | ❌ Not in response | Derive from leaderboard list length or omit |
| Filters | ✅ Supported via `params` | Pass `courseId` etc. as query params |

**Missing fields default to null.** If the backend adds `previousRank` and `totalParticipants` in the future, the UI will render them without code changes (forward-compatible).

---

## 4. Backend Compatibility Strategy

### 4.1 Endpoint Used

| Method | Path | Expected DTO | Purpose |
|---|---|---|---|
| GET | `/v1/analytics/leaderboard` | `CursorPage<LeaderboardEntryDTO>` | Reuses existing — no extension needed |

### 4.2 DTO Compatibility

```ts
// Current backend DTO:
interface LeaderboardEntryDTO {
  rank: number;           // ✅ Used — display rank
  studentId: string;      // ✅ Used — identify current user
  displayName: string;    // ✅ Used — map to LeaderboardEntry.name
  score: number;          // ✅ Used — animated score display
  correctCount: number;   // ✅ Used — breakdown display
}

// Future fields (when backend provides):
// previousRank: number | null — rank movement indicator
// totalParticipants: number — participant count display
```

### 4.3 Cursor Pagination

The existing `CursorPage<LeaderboardEntryDTO>` response provides cursor-based pagination. The `LeaderboardList` component uses windowed rendering (intersection observer) which naturally supports cursor pagination — the component renders visible rows and loads more on scroll.

---

## 5. Engineering Decisions

### 5.1 Module location — `src/modules/student-leaderboard/`

**Decision:** New feature module at `src/modules/student-leaderboard/`, peer to `student-analytics/` and `student-home/`.

| Alternative | Considered | Rejected because |
|---|---|---|
| Inline in `modules/student/pages/` | considered | Leaderboard has distinct rendering (windowed list, filters), a barrel surface, and test requirements that warrant its own boundary |
| New module | **Selected** | Consistent with `student-analytics` and `student-home` pattern |

### 5.2 Component architecture — compose existing `LeaderboardList`, not reinvent

**Decision:** Use the existing `LeaderboardList` from `@/core/design-system/data-display/leaderboard/Leaderboard` as the primary ranking display. No custom list rendering.

| Alternative | Considered | Rejected because |
|---|---|---|
| Custom leaderboard list | considered | `LeaderboardList` already handles windowing, podium styling, movement indicators, avatar, animated scores, badges, and empty state |
| Compose `LeaderboardList` | **Selected** | Zero new rendering infrastructure; consistent with live-session leaderboard |
| Use `LeaderboardLive` from live session | considered | Too coupled to live session context (websocket, currentUserId) |

**Why:** The `LeaderboardList` component is production-ready, accessible (`role="list"`, `aria-label`), and already in the design system. The only missing piece is mapping from `LeaderboardEntryDTO` to `LeaderboardEntry`.

### 5.3 Data fetching — reuse existing `useLeaderboard()`, not replace

**Decision:** Use the existing `useLeaderboard()` hook from `@/modules/student/api/queries`. No new service or query wrapper.

| Alternative | Considered | Rejected because |
|---|---|---|
| New `useStudentLeaderboard` in new module | considered | Duplicates existing hook; same `queryKey`, same `staleTime`, same endpoint |
| Extend `useLeaderboard` with more params | considered | Existing hook already accepts `{ courseId?, limit? }` |

### 5.4 Layout — workspace layout (inherited)

**Decision:** The leaderboard page renders inside the existing `StudentWorkspace` layout (sidebar + header). No custom layout.

The route is already registered as a child of `student-root` which is wrapped in `StudentWorkspace`. No layout changes needed.

### 5.5 Caching strategy — inherit existing

| Data | staleTime | gcTime | Refetch on Focus |
|---|---|---|---|
| Leaderboard entries | 10 s (existing) | 5 min (existing) | no (existing) |

**Reason:** Inherit the existing `useLeaderboard` defaults. 10-second stale time is appropriate for leaderboard data which may change frequently during a session.

### 5.6 Widget architecture — single page component with inline sections

**Decision:** `StudentLeaderboard` composes a summary header (user's rank/score) + `LeaderboardList` in a single page layout. Simpler than the analytics multi-widget approach because leaderboard data comes from one endpoint.

```
StudentLeaderboard (page)
├── SummaryHeader (user rank, score, participant count)
└── LeaderboardList (ranked entries from useLeaderboard)
```

### 5.7 Lazy loading — change import path only

**Decision:** Update the lazy import in `routeRegistry.ts` from `@/modules/student/pages/Leaderboard` to `@/modules/student-leaderboard/StudentLeaderboard`. The nav item in `workspaceNavRegistry` stays unchanged (references path, not module).

### 5.8 Windowed rendering — built into LeaderboardList

**Decision:** The `LeaderboardList` component already handles windowed rendering (default window 50, initial 25 visible). No additional virtualization layer needed.

### 5.9 Filters — backend-authoritative only

**Decision:** The only filter parameter is `courseId` (existing). No frontend-side filtering, no client-side rank calculation. Filters are passed as query params to `useLeaderboard`.

### 5.10 Current-user highlighting

**Decision:** Pass `currentUserId` to a wrapper component that highlights the current user's row in the leaderboard. The `LeaderboardList` component does not natively support highlighting — a thin wrapper adds styling to the matching row.

### 5.11 Empty state — built into LeaderboardList

**Decision:** `LeaderboardList` has a built-in empty state ("No rankings yet") with `Award` icon. No custom empty state needed.

### 5.12 Error state — ErrorBanner at page level

**Decision:** Single `ErrorBanner` at the page level when `useLeaderboard` returns an error. Simpler than per-widget error handling because there is only one data source.

### 5.13 No dependency on recharts or any new npm package

**Decision:** Zero new npm dependencies. `LeaderboardList` from the design system is the only rendering component, and it depends only on existing packages (`lucide-react`, `react`).

### 5.14 Barrel file rule

**Decision:** Generate `index.ts` only after all implementation files are complete.

### 5.15 No AI features

**Decision:** Per the requirements, the leaderboard module does not implement any AI-generated insights, AI recommendations, or any form of frontend rank/score calculation.

### 5.16 Responsive layout

**Decision:** Full-width leaderboard on mobile (<768px), constrained layout (max-w-4xl) on desktop (≥1024px). The `LeaderboardList` component already adapts via `compact` prop.

---

## 6. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/student-leaderboard/context.md` | This file | 250 |
| `src/modules/student-leaderboard/index.ts` | Barrel | 15 |
| `src/modules/student-leaderboard/StudentLeaderboard.tsx` | Page composition | 80 |
| `src/modules/student-leaderboard/types.ts` | `StudentLeaderboardDTO` + filter types | 25 |
| `src/modules/student-leaderboard/api/queries.ts` | Re-export of `useLeaderboard` with leaderboard module types | 20 |
| `src/modules/student-leaderboard/components/LeaderboardSummary.tsx` | User rank/score/participant count header | 60 |
| `src/modules/student-leaderboard/components/LeaderboardFilters.tsx` | Course/period filter controls | 40 |
| `src/modules/student-leaderboard/__tests__/StudentLeaderboard.test.tsx` | Page render + data states | 70 |
| `src/modules/student-leaderboard/__tests__/LeaderboardSummary.test.tsx` | Summary header states | 50 |
| `src/modules/student-leaderboard/__tests__/LeaderboardFilters.test.tsx` | Filter interaction tests | 40 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Change lazy import: `@/modules/student/pages/Leaderboard` → `@/modules/student-leaderboard/StudentLeaderboard` |

### Files to create at the end (per BARREL FILE RULE)

| Path | Action |
|---|---|
| `src/modules/student-leaderboard/index.ts` | Barrel — export page, components, types |

The barrel is **created last** after every file is in place.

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

---

## 8. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| `previousRank` not in backend DTO | Omit movement indicator icons; show position-only leaderboard | Low |
| `totalParticipants` not in response | Derive from leaderboard entry count or omit entirely | Low |
| Large leaderboard payload | `LeaderboardList` uses windowed rendering (50-row window); cursor pagination limits payloads | Low |
| CursorPage type mismatch | `CursorPage<LeaderboardEntryDTO>` maps to `LeaderboardEntry[]` via transform function | Low |
| `useLeaderboard` is in student module, not leaderboard module | Re-export or import directly from `@/modules/student/api/queries` — already the approved pattern | Low |
| Route registry import change fails | Single import in `routeRegistry.ts`; verified at build time | Low |

---

## 9. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-LB-1 — Rank movement visualization

When the backend adds `previousRank` to `LeaderboardEntryDTO`, the `LeaderboardList` will automatically render movement arrows (the `LeaderboardEntry` interface already includes `previousRank`).

- **Benefits:** At-a-glance rank change visibility.
- **Trade-offs:** Backend change required.
- **Impact:** Low (frontend is already compatible).

### RE-LB-2 — Participant count

Add a "Participants: N" badge to the summary header when the backend provides `totalParticipants` or the `CursorPage` includes total count.

- **Benefits:** Context for rank.
- **Trade-offs:** Backend change required.
- **Impact:** Low.

### RE-LB-3 — WebSocket live updates

Subscribe to `/topic/quiz/{quizId}/leaderboard` to receive real-time leaderboard updates during an active session. Invalidate `queryKeys.analytics.leaderboard` on each event.

- **Benefits:** Live rank changes without polling.
- **Trade-offs:** Requires active session context; WebSocket topic already used by student-live-session.
- **Impact:** Medium.

### RE-LB-4 — Filter by course/subject

When the backend adds more filter dimensions (subject, date range, classroom), extend the `LeaderboardFilters` component.

- **Benefits:** Contextual leaderboard views.
- **Trade-offs:** Backend change required.
- **Impact:** Medium.

### RE-LB-5 — Per-student drill-down

Click on a leaderboard entry to navigate to that student's analytics profile (future teacher feature).

- **Benefits:** Teacher insight.
- **Trade-offs:** Teacher-only; not in scope for student module.
- **Impact:** Low.

---

## 10. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: module lives at `src/modules/student-leaderboard/`
- [ ] Page composition: `StudentLeaderboard` composes summary header + `LeaderboardList`
- [ ] Data fetching: reuses existing `useLeaderboard()` from student module
- [ ] Backend compatibility: uses only existing `GET /v1/analytics/leaderboard` endpoint
- [ ] No frontend calculation: rank, score, movement all backend-authoritative
- [ ] No AI features: no AI insights, recommendations, or frontend computation
- [ ] Windowed rendering: `LeaderboardList` handles virtualization (50-row window)
- [ ] Responsive: full-width mobile, constrained desktop
- [ ] Loading: skeleton rows (via LeaderboardList's built-in loading)
- [ ] Error: `ErrorBanner` at page level
- [ ] Empty: built-in "No rankings yet." via LeaderboardList
- [ ] Route integration: lazy import path updated in `routeRegistry.ts`
- [ ] Query keys: no new keys needed (reuses `queryKeys.analytics.leaderboard`)
- [ ] Testing: page-level + component-level tests with mocked data
- [ ] Accessibility: `LeaderboardList` has `role="list"`, `aria-label`, keyboard navigation
- [ ] Dependencies: zero new npm dependencies

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
