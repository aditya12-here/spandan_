# Spandan Frontend — Teacher Live Monitoring Module (Context)

> Phase 1 deliverable — architecture analysis, registry analysis, backend
> compatibility, engineering decisions, files to create, files to modify,
> dependencies, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Current state

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/teacher/pages/LiveMonitoring.tsx` | 17 | Placeholder card — target for replacement |
| `src/modules/teacher/hooks/useTeacherSession.ts` | 39 | Returns `activeSessionId`, `isLiveSessionActive` |
| `src/modules/teacher/TeacherWorkspaceRoot.tsx` | 31 | Workspace root — already has WS bridge + prefetch |
| `src/modules/teacher/api/sessionsService.ts` | 70 | Session CRUD + `currentQuestion` |
| `src/modules/teacher/api/queries.ts` | 32 | `useSessionsList`, `useSessionDetail`, `useCurrentQuestion` |
| `src/modules/teacher/api/mutations.ts` | 36 | `useStartSessionMutation`, `useEndSessionMutation` |
| `src/core/websocket/eventRegistry.ts` | 111 | `NotificationEvents`, `PollEvents`, `LiveSessionEvents` |
| `src/core/routing/registry/routeRegistry.ts` | 215 | `teacher-live-monitoring` route — lazy import `@/modules/teacher/pages/LiveMonitoring` |
| `src/core/api/queryKeys.ts` | 148 | Factory — no `liveMonitoring` namespace yet |

### 1.2 Wiring status

The route `/teacher/live-monitoring` is fully wired:

| Concern | Location | Status |
|---|---|---|
| Route constant | `src/common/constants/routes.ts:60` | `ROUTE_TEACHER_LIVE_MONITORING = '/teacher/live-monitoring'` |
| Route node | `src/core/routing/registry/routeRegistry.ts:157` | `id: 'teacher-live-monitoring'`, lazy import from `@/modules/teacher/pages/LiveMonitoring` |
| Nav item | `src/core/navigation/registry/workspaceNavRegistry.ts:57` | "Live Monitoring" under "Teach" group |
| Workspace item | `src/core/layout/utils/workspaces.ts:58` | Registered as workspace entry |
| Navigate-to from | `src/modules/teacher-sessions/TeacherSessionDetail.tsx:97` | "View Live Monitoring" button → `/teacher/live-monitoring/${session.id}` |
| Navigate-to from | `src/modules/teacher-dashboard/components/ActiveSessionSummary.tsx:84` | "Go to Live Monitoring" → `/teacher/live-monitoring/${activeSession.id}` |

### 1.3 Existing teacher hooks reused

- `useTeacherSession()` — already returns `activeSessionId: string | null` when on `/teacher/live-monitoring/:sessionId`
- `useTeacherNotificationsBridge()` — already subscribes to `/user/{userId}/queue/notifications`
- `useTeacherPrefetch()` — already warms sessions list + unread count

### 1.4 Existing WebSocket subscriptions by category

| Topic | Event types | Currently used by |
|---|---|---|
| `/topic/quiz/{quizId}` | `PollEvents` (`poll.started`, `poll.ended`, `poll.current`) | Student live session |
| `/topic/quiz/{quizId}/teacher` | Teacher stats (response dist, participation, progress) | **No consumer yet** |
| `/topic/quiz/{quizId}/leaderboard` | `leaderboard.update` | Student live session |
| `/topic/question/{questionId}` | `question.delivered` | Student live session |
| `/user/{userId}/queue/notifications` | `notifications.new`, `notifications.unread-count` | `useTeacherNotificationsBridge` |

### 1.5 Teacher → state flow

```
ActiveSessionSummary / TeacherSessionDetail
  └─ Navigate to /teacher/live-monitoring/:sessionId
       └─ TeacherLiveMonitoring (placeholder) — currently 17 lines
            ├─ Must read :sessionId from URL params
            ├─ Must subscribe to WS topics for that session/quiz
            ├─ Must compose live widgets
            └─ Must offer Question Control (if TEACHER has permission)
```

---

## 2. Registry Analysis

### 2.1 Route registry

**Current entry** (`routeRegistry.ts:157`):
```ts
{ id: 'teacher-live-monitoring', path: '/teacher/live-monitoring', workspace: 'teacher', element: TeacherLiveMonitoring, meta: { title: 'Live Monitoring', icon: Activity } }
```

**Lazy import path** (`routeRegistry.ts:38`):
```ts
const TeacherLiveMonitoring = lazy(() => import('@/modules/teacher/pages/LiveMonitoring').then((m) => ({ default: m.TeacherLiveMonitoring })));
```

**Required change:** Update lazy import path to `@/modules/teacher-live-monitoring/TeacherLiveMonitoring`.

The route currently uses a flat path `/teacher/live-monitoring`. Both `TeacherSessionDetail` and `ActiveSessionSummary` navigate to `/teacher/live-monitoring/${session.id}` — but the route registry only registers the base path without `:sessionId`. This means:

- Navigation to `/teacher/live-monitoring/some-uuid` works (React Router matches the base path)
- The `sessionId` param is available via `useParams` (the extra path segment becomes `:sessionId` through React Router's `*` wildcard or path matching)

Wait — looking at the route path `path: '/teacher/live-monitoring'` with no `:sessionId` segment, React Router v6 will match `/teacher/live-monitoring` exactly and `/teacher/live-monitoring/some-uuid` will NOT match.

But the code in `useTeacherSession.ts` has `LIVE_MONITORING_PREFIX = '/teacher/live-monitoring'` and navigations go to `/teacher/live-monitoring/${session.id}`.

This means **we need to add a `:sessionId` param route** — either as a child or add it to the existing path.

Actually, looking at the route registry more carefully, the `path` in React Router v6 will do prefix matching only if there's a trailing `/*`. Without `/*`, `/teacher/live-monitoring` matches exactly and `/teacher/live-monitoring/xxx` would NOT match.

But wait — those navigation buttons DO exist and presumably work in the existing code. Let me re-check the route path...

The route is `path: '/teacher/live-monitoring'`. In React Router v6, this is an exact match. `/teacher/live-monitoring/some-uuid` would NOT match this route. So either:
1. The navigation buttons don't actually work yet (they navigate but the route doesn't catch the param)
2. There's some other mechanism

Looking at `TeacherSessionDetail.tsx:97` — it navigates to ``/teacher/live-monitoring/${session.id}``. This would cause React Router to show no matching route (404 behavior) unless there's a wildcard.

So: **this is a known gap** — the route path doesn't include `:sessionId`. The module must add a `:sessionId` variant.

Options:
1. Change the route path to `path: '/teacher/live-monitoring/:sessionId'` (breaking existing nav without sessionId)
2. Add a child route `path: '/teacher/live-monitoring/:sessionId'` under the parent
3. Add a separate sibling route with `:sessionId` param

Best: Make the main page accept an optional `:sessionId` param. React Router v6.4+ supports optional params with `?` suffix: `/teacher/live-monitoring/:sessionId?`. Or use a child route pattern.

### 2.2 Event registry

**Existing `PollEvents`:**
```ts
'poll.started': { sessionId: string; at: string }
'poll.ended': { sessionId: string; at: string }
'poll.current': { sessionId: string; questionId: string }
'poll.answer-count': { sessionId: string; questionId: string; count: number }
```

**Existing `LiveSessionEvents`:**
```ts
'quiz.lifecycle': { eventType: 'POLL_STARTED' | ..., quizId, sessionId, questionId, timestamp }
'question.delivered': { questionId, quizId, sessionId, questionText, options, timeLimitSeconds, displayedAt }
'answer.result': { questionId, selectedAnswer, correctAnswer, isCorrect, pointsAwarded, totalScore, correctStreak, responseTimeMs }
'leaderboard.update': { quizId, leaderboard: LeaderboardEntry[], totalParticipants }
```

**Required change:** Add `LiveMonitoringEvents` interface to eventRegistry.ts covering teacher-specific events from `/topic/quiz/{quizId}/teacher`:
- Teacher stats events: response distribution per question, participation rate, student progress
- These events don't exist yet in the EventMap — need to be defined

### 2.3 Query keys

**Current namespace:** `queryKeys.polling.sessions.*`
**Required:** Add `queryKeys.liveMonitoring.*` namespace for:
- `queryKeys.liveMonitoring.all` — root key
- `queryKeys.liveMonitoring.session(sessionId)` — live session state
- `queryKeys.liveMonitoring.attendance(sessionId)` — attendance snapshot  
- `queryKeys.liveMonitoring.participation(sessionId)` — participation metrics
- `queryKeys.liveMonitoring.leaderboard(sessionId)` — leaderboard snapshot

---

## 3. Baseline Analysis (Student Live Session — Module 24)

The student-live-session module is the closest architectural peer. Its realtime subscription patterns, component decomposition, and error handling form the baseline.

### 3.1 Student live session composition

```
StudentLiveSession (page root)
├── useLiveSession(sessionId) — orchestrates WS subscriptions
│   ├── Subscribe /topic/quiz/{quizId} → poll lifecycle
│   ├── Subscribe /topic/question/{questionId} → question delivery
│   ├── Subscribe /topic/quiz/{quizId}/leaderboard → leaderboard updates
│   └── Subscribe /user/{userId}/queue/result → answer results
├── PregameState / LiveQuestionCard / SessionSummaryCard — state-driven views
├── CountdownTimer — server-authoritative timer
├── LeaderboardLive — live ranking display
└── ConnectionBanner — connection state indicator
```

### 3.2 Teacher delta from student baseline

| Aspect | Student | Teacher |
|---|---|---|
| Role on WS | `STUDENT` — can submit answers | `TEACHER` — read-only observer |
| WS subscriptions | Quiz, question, leaderboard, result queue | Quiz, teacher stats, leaderboard, notifications |
| WS commands | `/app/submit-answer`, `/app/activity-ack` | **None** (no WS commands for TEACHER) |
| REST fallback | `useCurrentPoll()` polls for syncing | `useCurrentQuestion()` already exists (5s poll) |
| Answer interaction | Submit, see own result | View all responses, distribution |
| Leaderboard view | Own rank | Full leaderboard |
| Page route | `/student/live-session/:sessionId` | `/teacher/live-monitoring/:sessionId` |
| Session param | `sessionId` always required | Optional — could show session picker |

### 3.3 What does NOT change

- WebSocket subscription pattern (`useStompTopic`)
- Event dispatch handling (`useRealtimeEvent`)
- TanStack Query caching strategy
- Connection state handling (`useRealtimeConnection`)
- Error boundary pattern
- Layout rendering (already in `TeacherWorkspaceRoot`)

### 3.4 What IS different from student

- **No STOMP command submission** — teacher is read-only
- **Additional topic** `/topic/quiz/{quizId}/teacher` for teacher-specific stats
- **No idempotency keys** — no answer submission
- **No per-question result** — teacher sees aggregate distribution, not individual results per WS event
- **Question Control** — may involve REST calls to Polling Service (not WebSocket commands)
- **Session context** — teacher may monitor without participating; sessionId comes from navigation, not URL

---

## 4. Backend Compatibility Analysis

### 4.1 REST endpoints consumed

| Method | Path | Used by | Notes |
|---|---|---|---|
| `GET` | `/v1/sessions/{id}` | `useSessionDetail` | Session metadata |
| `GET` | `/v1/sessions/{id}/current` | `useCurrentQuestion` | Poll every 5s — realtime supplement |
| `GET` | `/v1/quizzes/{id}/current` | New (if needed) | REST fallback for WS sync |
| `GET` | `/v1/sessions/{id}/attendance` | New (if needed) | REST fallback for attendance |
| `GET` | `/v1/sessions/{id}/leaderboard` | New (if needed) | REST fallback for leaderboard |
| `POST` | `/v1/sessions/{id}/question/{questionId}/show` | New (if needed) | Question Control — show question |
| `POST` | `/v1/sessions/{id}/question/{questionId}/close` | New (if needed) | Question Control — close question |
| `POST` | `/v1/sessions/{id}/advance` | New (if needed) | Question Control — advance to next |

**Important:** The REST fallback endpoints above are tentative. The primary data source is WebSocket. REST endpoints for attendance, leaderboard snapshots, and question control may not exist yet in the Polling Service — they are identified as backend gaps.

### 4.2 WebSocket topics consumed (teacher)

| Topic | Payload type | Purpose | Exists |
|---|---|---|---|
| `/topic/quiz/{quizId}` | `poll.*` events | Poll lifecycle (started, ended, current) | ✅ Yes |
| `/topic/quiz/{quizId}/teacher` | TeacherStatsEvent | Response distribution, participation, progress | ✅ Channel exists — payload TBD |
| `/topic/quiz/{quizId}/leaderboard` | `leaderboard.update` | Live ranking | ✅ Yes |
| `/topic/question/{questionId}` | `question.delivered` | Question content | ✅ Yes |
| `/user/{userId}/queue/notifications` | `notifications.*` | Teacher notifications | ✅ Yes (in bridge) |

### 4.3 WebSocket topics NOT consumed (teacher)

| Topic | Reason |
|---|---|
| `/user/{userId}/queue/result` | Student-only — individual answer result |
| `/topic/quiz/{quizId}/admin` | ADMIN-only — assessment control events |
| `/app/submit-answer` | STUDENT-only — teacher never submits |

### 4.4 Backend compatibility verdict

**Partially compatible.** The WS channels exist but `/topic/quiz/{quizId}/teacher` payloads are not fully specified in the frontend event registry. REST endpoints for attendance/leaderboard snapshots and question control may need backend parity.

### 4.5 Question Control feasibility

Per RTC context.md: TEACHER is read-only on WebSocket. The commands `publish-question`, `pause-quiz`, `resume-quiz`, `cancel-quiz`, `end-quiz` are ADMIN-only via STOMP. However:

1. **Polling Service REST API** may expose endpoints for TEACHER to control questions (open/close polls). This is outside RTC's scope.
2. **If REST endpoints exist**, Question Control buttons in the UI call REST mutations.
3. **If REST endpoints don't exist**, Question Control is ADMIN-only and should be hidden for TEACHER.

**Recommendation:** Design the Question Control UI to be feature-flagged / role-gated. Show controls for ADMIN; hide or show in read-only mode for TEACHER. Backfill REST endpoints in a separate backend PR.

---

## 5. Engineering Decisions

### 5.1 Module location — dedicated `teacher-live-monitoring/` directory

**Decision:** Create `src/modules/teacher-live-monitoring/` as a peer to `teacher-dashboard/`, `teacher-sessions/`, etc. Move the page component here and update the route registry import.

**Reason:** Consistent with all other teacher feature modules. The teacher workspace module owns the `teacher/pages/LiveMonitoring.tsx` placeholder but the real implementation belongs in its own module.

| Alternative | Considered | Rejected because |
|---|---|---|
| Keep in `teacher/pages/` | considered | Breaks pattern; all other feature modules are self-contained |
| Keep in `teacher-live/` | considered | Naming should match route and conventions |
| Keep in `live-monitoring/` within shared | considered | Teacher-specific; not shared with student |

### 5.2 Route param — add `:sessionId` to route path

**Decision:** Add a child route `/teacher/live-monitoring/:sessionId` to capture the session context passed by navigation buttons. Keep the parent `/teacher/live-monitoring` for direct navigation (shows session picker or empty state).

**Registry change:**
```ts
// Parent — no sessionId (shows picker)
{ id: 'teacher-live-monitoring', path: '/teacher/live-monitoring', ... }
// Child — with sessionId (shows dashboard)
{ id: 'teacher-live-monitoring-session', path: '/teacher/live-monitoring/:sessionId', ... }
```

This matches the `teacher-sessions/:sessionId` pattern.

| Alternative | Considered | Rejected |
|---|---|---|
| Optional param `:sessionId?` | considered | React Router v6.4+ only; may not be available |
| No child route — rely on `useParams` | considered | Won't match without proper route definition |
| Flat route with `/*` wildcard | considered | Anti-pattern; explicit route is better |

### 5.3 Data ownership — realtime-first, REST fallback

**Decision:** WebSocket is the primary data source for all live metrics. REST endpoints serve as:
1. Initial snapshot on page mount (before WS messages arrive)
2. Recovery sync after WS reconnect
3. Fallback when WS is disconnected

**Pattern per widget:**
```
useLiveSessionStats(sessionId)
├── useQuery({ queryKey, queryFn: sessionsService.detail(sessionId) }) — initial data
├── useStompTopic('/topic/quiz/{quizId}/teacher') — realtime updates
└── return merged state (initialQuery.data ?? wsPayload)
```

| Alternative | Considered | Rejected |
|---|---|---|
| WS-only | considered | No data until first WS message; breaks on reconnect |
| REST-only (polling) | considered | Stale data; defeats purpose of live monitoring |
| WS + REST merge | ✅ **Adopted** | Best UX; consistent with student-live-session pattern |

### 5.4 Component architecture — widget composition

**Decision:** The page composes independent widgets, each owning its data subscription. No shared state between widgets.

```
TeacherLiveMonitoring (page root)
├── LiveMonitoringHeader — session info, controls
├── LiveMonitoringContent (takes sessionId)
│   ├── AttendanceWidget — connected/disconnected count
│   ├── ResponseDistributionWidget — answer distribution for current question
│   ├── ParticipationWidget — who answered, pending, missed
│   ├── LeaderboardWidget — live ranking
│   └── QuestionControlBar — show/close/advance (role-gated)
└── LiveMonitoringEmptyState — shown when no sessionId
```

| Alternative | Considered | Rejected |
|---|---|---|
| Single monolithic component | considered | Unmaintainable; hard to test |
| Shared store (Zustand) for all metrics | considered | Each widget fetches independently; no shared logic |
| Widget composition | ✅ **Adopted** | Consistent with teacher-dashboard widget pattern |

### 5.5 Event registry — extend with `LiveMonitoringEvents`

**Decision:** Add `LiveMonitoringEvents` interface to `eventRegistry.ts` covering teacher-specific channels:

```ts
export interface LiveMonitoringEvents {
  'teacher.stats': {
    sessionId: string;
    quizId: string;
    questionId: string | null;
    totalStudents: number;
    answeredCount: number;
    pendingCount: number;
    responseDistribution: Array<{ optionId: string; count: number; percentage: number }>;
    participationRate: number;
  };
  'teacher.attendance': {
    sessionId: string;
    connectedCount: number;
    disconnectedCount: number;
    recentJoins: Array<{ userId: string; studentName: string; at: string }>;
    recentLeaves: Array<{ userId: string; studentName: string; at: string }>;
  };
}
```

Extend `EventMap` to include `LiveMonitoringEvents`.

### 5.6 Query keys — add `liveMonitoring` namespace

**Decision:** Add `queryKeys.liveMonitoring.*` for REST fallback queries:

```ts
liveMonitoring: {
  all: ['live-monitoring'] as const,
  session: (sessionId: string) =>
    [...queryKeys.liveMonitoring.all, 'session', sessionId] as const,
  attendance: (sessionId: string) =>
    [...queryKeys.liveMonitoring.all, 'attendance', sessionId] as const,
  leaderboard: (sessionId: string) =>
    [...queryKeys.liveMonitoring.all, 'leaderboard', sessionId] as const,
}
```

### 5.7 Question Control — role-gated, REST-based

**Decision:** Question Control buttons (Show Question, Close Question, Advance) call REST endpoints on the Polling Service. The UI is rendered for both TEACHER and ADMIN but buttons are disabled with a tooltip for TEACHER if backend doesn't permit.

If the Polling Service REST API supports TEACHER question control, enable fully. If not, show read-only state.

**Detection:**
```ts
const canControlQuestion = userRole === 'ADMIN' || featureFlags.teacherQuestionControl;
```

### 5.8 WS subscription lifecycle — tied to sessionId

**Decision:** WS subscriptions are established when `sessionId` is known (page mount with param) and cleaned up on unmount or session change. Uses `useStompTopic` which handles ref-counted subscription lifecycle.

### 5.9 Error handling — widget-level fallbacks

**Decision:** Each widget has its own error boundary. If one widget fails (WS timeout, REST error), the others continue to render.

```tsx
<ErrorBoundary fallback={<WidgetError message="Attendance unavailable" />}>
  <AttendanceWidget sessionId={sessionId} />
</ErrorBoundary>
```

### 5.10 Connection state — banner in page header

**Decision:** Mirror the `ConnectionBanner` pattern from student-live-session. Show a banner when `useRealtimeConnection().connection !== 'connected'`.

---

## 6. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/teacher-live-monitoring/TeacherLiveMonitoring.tsx` | Page root — composes widgets | 80 |
| `src/modules/teacher-live-monitoring/hooks/useLiveMonitoring.ts` | Main hook — orchestrates WS + REST | 60 |
| `src/modules/teacher-live-monitoring/hooks/useLiveMonitoringStats.ts` | Subscribe to `/topic/quiz/{quizId}/teacher` | 40 |
| `src/modules/teacher-live-monitoring/hooks/useLiveMonitoringAttendance.ts` | Subscribe to attendance events | 30 |
| `src/modules/teacher-live-monitoring/hooks/useLiveMonitoringLeaderboard.ts` | Subscribe to `/topic/quiz/{quizId}/leaderboard` | 30 |
| `src/modules/teacher-live-monitoring/hooks/useQuestionControl.ts` | Question Control REST mutations | 40 |
| `src/modules/teacher-live-monitoring/components/AttendanceWidget.tsx` | Connected count, recent joins/leaves | 50 |
| `src/modules/teacher-live-monitoring/components/ResponseDistributionWidget.tsx` | Answer distribution bar chart | 70 |
| `src/modules/teacher-live-monitoring/components/ParticipationWidget.tsx` | Who answered / pending | 60 |
| `src/modules/teacher-live-monitoring/components/LeaderboardWidget.tsx` | Live ranking table | 60 |
| `src/modules/teacher-live-monitoring/components/QuestionControlBar.tsx` | Show/close/advance buttons | 50 |
| `src/modules/teacher-live-monitoring/components/LiveMonitoringHeader.tsx` | Session title, status, connection | 40 |
| `src/modules/teacher-live-monitoring/components/LiveMonitoringEmptyState.tsx` | No session selected | 30 |
| `src/modules/teacher-live-monitoring/components/ConnectionBanner.tsx` | WS connection state banner | 25 |
| `src/modules/teacher-live-monitoring/api/liveMonitoringService.ts` | REST API service | 50 |
| `src/modules/teacher-live-monitoring/api/queries.ts` | TanStack Query hooks | 30 |
| `src/modules/teacher-live-monitoring/api/mutations.ts` | Question Control mutations | 40 |
| `src/modules/teacher-live-monitoring/index.ts` | Barrel exports | 10 |

**Total: 18 files, ~795 lines**

---

## 7. Files to Modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Update lazy import path to `@/modules/teacher-live-monitoring/TeacherLiveMonitoring`; add `:sessionId` child route |
| `src/core/websocket/eventRegistry.ts` | Add `LiveMonitoringEvents` interface; extend `EventMap` |
| `src/core/api/queryKeys.ts` | Add `liveMonitoring` namespace |
| `src/modules/teacher/pages/LiveMonitoring.tsx` | **Delete** (or replace with re-export redirect) |

### Files to remove

| Path | Reason |
|---|---|
| `src/modules/teacher/pages/LiveMonitoring.tsx` | Replaced by `teacher-live-monitoring/TeacherLiveMonitoring.tsx` |

---

## 8. Dependencies

**Zero new npm dependencies.** All needed packages are already in `package.json`:
- `@tanstack/react-query` — existing
- `react-router-dom` — existing
- `@stomp/stompjs` — existing
- `lucide-react` — existing (for icons)

---

## 9. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| `/topic/quiz/{quizId}/teacher` payload shape unknown | Define types based on RTC context; make flexible; add runtime validation | Medium |
| REST endpoints for attendance/leaderboard missing | WS-only for those metrics; REST is fallback only; gracefully degrade | Medium |
| Session route with no `:sessionId` param doesn't match navigated URL | Add `:sessionId` child route; existing navigation will then work | High — must fix |
| TEACHER question control not permitted by backend | Role-gate UI; show read-only state for TEACHER | Medium |
| WS message storm on page mount (multiple widgets subscribe to same topic) | `useStompTopic` ref-counted — only one subscription per topic | Low |
| Widgets re-subscribe on every render | Hooks use stable topic string; `useStompTopic` depends on topic, not sessionId object identity | Low |
| Reconnect causes stale widget state | REST fallback resync on reconnect event; widgets re-fetch on `connection === 'connected'` | Medium |

---

## 10. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-LM-1 — Session picker
When navigating to `/teacher/live-monitoring` without a `:sessionId`, show a list of active sessions to pick from (instead of empty state).

### RE-LM-2 — Export live snapshot
Download current attendance/responses as CSV during live monitoring.

### RE-LM-3 — Per-student detail drill-down
Click a student in ParticipationWidget to see their individual response timeline.

### RE-LM-4 — Teacher note-taking
Add a floating text area for the teacher to record observations during live monitoring.

### RE-LM-5 — Multi-session monitoring
Power user feature: monitor two active sessions side by side in split view.

### RE-LM-6 — Live analytics overlay
Overlay engagement trends (average response time, correct rate) on top of response distribution.

---

## 11. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: all imports follow approved directions
- [ ] Route wiring: `/teacher/live-monitoring/:sessionId` renders the page
- [ ] Navigation: "View Live Monitoring" from session detail navigates correctly
- [ ] WS subscriptions: all 4 topics subscribed (quiz, teacher stats, leaderboard, notifications)
- [ ] WS cleanup: subscriptions removed on unmount or session change (ref-counted)
- [ ] REST fallback: widgets show data even when WS is disconnected
- [ ] Reconnect recovery: widgets resync after WebSocket reconnection
- [ ] Question Control: buttons present for ADMIN; read-only/disabled for TEACHER
- [ ] Error handling: widget-level error boundaries; one widget failure does not break others
- [ ] Accessibility: ConnectionBanner has `role="status"`; live region for metric updates
- [ ] Performance: no duplicate WS subscriptions; no render storms on WS events
- [ ] Testing: hook tests for WS subscriptions + REST fallback logic

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
