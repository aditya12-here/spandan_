# Spandan Frontend — Student Live Session Module (Context)

> Phase 1 deliverable — existing frontend analysis, backend
> contract analysis across 6 microservices, WebSocket/STOMP
> integration strategy, realtime architecture, timer strategy,
> error recovery strategy, engineering decisions, files to create,
> files to modify, dependencies, risks.

---

## 1. Existing Frontend Analysis

### 1.1 Student Live Session page — current state

The live session page (`/student/live-session/:sessionId`) is a **17-line placeholder**:

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/student/pages/LiveSession.tsx` | 17 | Single `<Card>` with "Live session content will render here." |

No data fetching, no WebSocket subscriptions, no timer logic, no answer submission exist today. The page is purely decorative.

### 1.2 Existing WebSocket / STOMP infrastructure

Already implemented in `src/core/websocket/`:

| File | Purpose |
|---|---|
| `connectionManager.ts` | Singleton STOMP client lifecycle (connect, disconnect, reconnect, auth via token) |
| `subscriptionManager.ts` | Ref-counted topic subscriptions |
| `eventRegistry.ts` | Typed event maps for `NotificationEvents` + `PollEvents` |
| `eventDispatcher.ts` | Parse, validate, dispatch typed events |
| `heartbeat.ts` | Heartbeat watchdog (2x negotiated interval) |
| `backoff.ts` | Exponential backoff + jitter (capped 30s) |
| `store.ts` | Zustand `useWebSocketStore` (connection state, reconnect info, last frame) |
| `RealtimeProvider.tsx` | Boots WebSocket `connect()` when `accessToken` exists |

Existing hooks:

| Hook | File | Returns |
|---|---|---|
| `useRealtimeConnection` | `hooks/useRealtimeConnection.ts` | `{ connection, reconnect, lastFrameAt }` |
| `useStompTopic` | `hooks/useStompTopic.ts` | `{ lastMessage, receivedAt, connection }` |
| `useRealtimeEvent` | `hooks/useRealtimeEvent.ts` | `void` (side effect: registers handler) |

Existing event types in `eventRegistry.ts`:

```ts
NotificationEvents:
  'notifications.new': { id, kind, title, body, link? }
  'notifications.unread-count': { count }

PollEvents:
  'poll.started': { sessionId, at }
  'poll.ended': { sessionId, at }
  'poll.current': { sessionId, questionId }
  'poll.answer-count': { sessionId, questionId, count }
```

### 1.3 Existing student workspace infrastructure

| Component/Hook | Purpose |
|---|---|
| `StudentWorkspaceRoot` | Composition root — ErrorBoundary + WorkspaceLoader + WorkspaceLayout + Outlet |
| `useStudentNotificationsBridge` | STOMP subscription → invalidates `queryKeys.notifications.all` |
| `useStudentSession` | Facade: `{ userId, role, fullName, email, currentPath, isLiveSessionActive, activeSessionId }` |

### 1.4 Existing routing

| Concern | Detail |
|---|---|
| Route | `/student/live-session/:sessionId` — lazy `StudentLiveSession` |
| Import path | `@/modules/student/pages/LiveSession` |
| Guards | `[{ maintenance }, { auth }, { session }, { role, allow: ['STUDENT'] }]` |

### 1.5 Existing design system components

Available for live session UI:

| Component | Import |
|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody` | `@/core/design-system/components/Card` |
| `Button` (7 variants, 3 sizes, loading state) | `@/core/design-system/components/Button` |
| `Spinner` (4 sizes) | `@/core/design-system/components/Spinner` |
| `Skeleton`, `CardSkeleton` | `@/core/design-system/components/Skeleton` |
| `Badge` | `@/core/design-system/components/Badge` |
| `ProgressBar` | `@/core/design-system/components/ProgressBar` |
| `RadioButton` | `@/core/design-system/components/RadioButton` |
| `Toast` | `@/core/design-system/components/Toast` |
| `EmptyState` | `@/core/design-system/components/EmptyState` |
| `ErrorBanner`, `InlineError` | `@/core/design-system/components/ErrorBanner` |

---

## 2. Backend Contract Analysis

### 2.1 Polling Service — REST endpoints

**Base path:** `/api/v1/polling`

| Method | Path | Auth | Response | Purpose |
|---|---|---|---|---|
| GET | `/quizzes/{quizId}/current` | `permitAll` | `CurrentPollResponse` | Get current poll state (question, timer, counts) |

**`CurrentPollResponse` (Java record):**
```ts
interface CurrentPollResponse {
  quizId: string;              // UUID
  currentQuestionNumber: number;
  questionId: string;          // UUID (nullable — null = no active question)
  questionStatus: string;      // 'SCHEDULED' | 'PUBLISHED' | 'RUNNING' | 'TIMER_EXPIRED' | 'CLOSED' | 'POLL_OPEN' | 'POLL_CLOSED'
  remainingSeconds: number;
  quizStatus: string;          // 'DRAFT' | 'SCHEDULED' | 'RUNNING' | 'PAUSED' | 'COMPLETED' | 'CANCELLED'
}
```

### 2.2 Response Service — REST endpoints

**Base path:** `/api/v1/interactions`

| Method | Path | Auth | Response | Purpose |
|---|---|---|---|---|
| GET | `/session/{sessionId}/student/{studentId}` | TEACHER, ADMIN, STUDENT | `List<InteractionResponse>` | Get student's interactions for a session |
| GET | `/session/{sessionId}/summary` | TEACHER, ADMIN | `SessionSummaryResponse` | Get session summary |

**`InteractionResponse` (Java record):**
```ts
interface InteractionResponse {
  id: string;                  // UUID
  sessionId: string;           // UUID
  lectureId: string;           // UUID (nullable)
  studentId: string;           // UUID
  questionId: string;          // UUID
  selectedAnswer: string;      // nullable
  correctAnswer: string;       // nullable
  isCorrect: boolean;          // nullable
  responseTimeMs: number;      // nullable (long)
  questionDisplayedAt: string; // Instant (nullable)
  questionAnsweredAt: string;  // Instant (nullable)
  answered: boolean;
  timeout: boolean;
  createdAt: string;           // Instant
}
```

**`SessionSummaryResponse` (Java record):**
```ts
interface SessionSummaryResponse {
  sessionId: string;           // UUID
  totalInteractions: number;   // long
  totalAnswered: number;       // long
  totalTimedOut: number;       // long
  totalCorrect: number;        // long
  totalIncorrect: number;      // long
}
```

### 2.3 Analytics Service — REST endpoints

**Base path:** `/api/v1/analytics`

| Method | Path | Auth | Response | Purpose |
|---|---|---|---|---|
| GET | `/session/{sessionId}/students/me` | STUDENT | `StudentPerformanceResponse` | My performance in this session |
| GET | `/session/{sessionId}/leaderboard` | (default) | `List<LeaderboardEntryResponse>` | Leaderboard for session |

**`StudentPerformanceResponse` (POJO):**
```ts
interface StudentPerformanceResponse {
  studentId: string;              // UUID
  totalAnswered: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  accuracyPct: number;            // BigDecimal
  totalScore: number;             // BigDecimal
  averageResponseTimeSeconds: number; // BigDecimal
}
```

**`LeaderboardEntryResponse` (POJO):**
```ts
interface LeaderboardEntryResponse {
  rank: number;
  studentId: string;              // UUID
  totalScore: number;             // BigDecimal
  accuracyPct: number;            // BigDecimal
}
```

### 2.4 Realtime Communication Service — STOMP destinations

| Direction | Destination | Payload | Purpose |
|---|---|---|---|
| Subscribe | `/topic/quiz/{quizId}` | `QuizLifecycleEvent` | Broadcast quiz lifecycle events (started, question started, question ended, quiz completed) |
| Subscribe | `/topic/question/{questionId}` | `QuestionDeliveryEvent` | Per-question delivery (question text, options, timer) |
| Subscribe | `/topic/quiz/{quizId}/leaderboard` | `LeaderboardUpdateEvent` | Live ranking updates |
| Subscribe | `/user/{userId}/queue/result` | `AnswerResultEvent` | Individual answer result |
| Subscribe | `/user/{userId}/queue/notifications` | `LiveSessionNotification` | Personal session notifications |
| Send | `/app/submit-answer` | `AnswerSubmission` | Student submits answer |
| Send | `/app/question-display-ack` | `QuestionDisplayAck` | Student acks question displayed |
| Send | `/app/activity-ack` | `ActivityAck` | Student activity heartbeat |

**`AnswerSubmission` (POJO):**
```ts
interface AnswerSubmission {
  quizId: string;
  questionId: string;
  answer: string;
  idempotencyKey: string;
}
```

**`QuestionDisplayAck` (POJO):**
```ts
interface QuestionDisplayAck {
  questionId: string;
  clientDisplayedAt: string;     // ISO instant
}
```

**`ActivityAck` (POJO):**
```ts
interface ActivityAck {
  quizId: string;
  active: boolean;
}
```

### 2.5 WebSocket Event Payloads (pushed over STOMP)

**QuizLifecycleEvent** (pushed to `/topic/quiz/{quizId}`):
```ts
interface QuizLifecycleEvent {
  eventType: string;             // 'POLL_STARTED' | 'POLL_ENDED' | 'QUESTION_STARTED' | 'QUESTION_ENDED' | 'QUIZ_COMPLETED'
  quizId: string;
  sessionId: string;
  questionId: string;            // nullable
  timestamp: string;             // ISO instant
}
```

**QuestionDeliveryEvent** (pushed to `/topic/question/{questionId}`):
```ts
interface QuestionDeliveryEvent {
  questionId: string;
  quizId: string;
  sessionId: string;
  questionText: string;
  options: Array<{ id: string; text: string; }>;
  timeLimitSeconds: number;
  displayedAt: string;           // ISO instant
}
```

**AnswerResultEvent** (pushed to `/user/{userId}/queue/result`):
```ts
interface AnswerResultEvent {
  questionId: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  pointsAwarded: number;
  totalScore: number;
  correctStreak: number;
  responseTimeMs: number;
}
```

**LeaderboardUpdateEvent** (pushed to `/topic/quiz/{quizId}/leaderboard`):
```ts
interface LeaderboardEntry {
  rank: number;
  userId: string;
  studentName: string;
  score: number;
  correctCount: number;
  totalAnswered: number;
  avatarUrl?: string;
}

interface LeaderboardUpdateEvent {
  quizId: string;
  leaderboard: LeaderboardEntry[];
  totalParticipants: number;
}
```

### 2.6 Session lifecycle event flow

```
Time ────────────────────────────────────────────────────────>
     │                    │                    │
  Quiz STARTED        Question STARTED      Quiz COMPLETED
     │                    │                    │
     ▼                    ▼                    ▼
  ┌─────────────┐  ┌──────────────┐     ┌────────────┐
  │ Pregame      │  │ Question     │ ... │ Post-game  │
  │ (waiting)    │  │ Answering    │     │ (Summary)  │
  └─────────────┘  └──────────────┘     └────────────┘
                         │
                    ┌────┴────┐
                    │         │
               Student    Timer
               answers    expires
                    │         │
                    ▼         ▼
               ┌──────┐  ┌──────┐
               │Feedback│  │Timeout│
               └──────┘  └──────┘
```

1. Instructor starts quiz → `QuizLifecycleEvent(POLL_STARTED)` on `/topic/quiz/{quizId}`
2. Instructor delivers question → `QuestionDeliveryEvent` on `/topic/question/{questionId}`
3. Student acks → sends `/app/question-display-ack`
4. Student answers → sends `/app/submit-answer` with `idempotencyKey`
5. System evaluates → `AnswerResultEvent` on `/user/{userId}/queue/result`
6. Leaderboard updates → `LeaderboardUpdateEvent` on `/topic/quiz/{quizId}/leaderboard`
7. Quiz ends → `QuizLifecycleEvent(QUIZ_COMPLETED)` → show session summary

---

## 3. Gap Analysis

### 3.1 Current vs Required

| Dimension | Current | Required |
|---|---|---|
| Event types in `eventRegistry.ts` | 4 poll events (started, ended, current, answer-count) | 5+ additional events (quiz lifecycle, question delivery, answer result, leaderboard update, session notification) |
| Live session page | 17-line placeholder | Full realtime quiz experience |
| Question display | None | Full-screen question with options, timer, states |
| Answer submission | None | STOMP-based submission with idempotency |
| Answer feedback | None | Correct/incorrect overlay, points, streak |
| Leaderboard | Static page (`/student/leaderboard`) | Live leaderboard updates during session |
| Timer | None | Server-authoritative countdown |
| Session summary | None | Final results after quiz ends |
| WebSocket subscription | Student notifications bridge only | 4+ live session topics |
| Error recovery | None on live session | Reconnect + resync workflow |

### 3.2 Event registry gap

The current `eventRegistry.ts` has a `PollEvents` interface with 4 events aligned to a **previous** backend contract. The actual backend pushes `QuizLifecycleEvent` and `QuestionDeliveryEvent` — these are different payloads. The registry must be extended with new event maps.

### 3.3 Missing React infrastructure

| What's missing | Why needed |
|---|---|
| `useCurrentPoll` hook | REST query for `GET /api/v1/polling/quizzes/{quizId}/current` (fallback on reconnect) |
| `useSubmitAnswer` hook | STOMP send to `/app/submit-answer` |
| `useLiveSessionSubscription` hook | Multi-topic subscription lifecycle (quiz, question, result, leaderboard) |
| `useSessionSummary` hook | TanStack Query for `GET /api/v1/interactions/session/{sessionId}/summary` |
| `useStudentMetrics` (per-session) | TanStack Query for `GET /api/v1/analytics/session/{sessionId}/students/me` |
| `useLiveSessionTimer` hook | Server-authoritative countdown timer |
| Idempotency utility | Key generation for answer submissions |

---

## 4. Engineering Decisions

### D-1 — Module location: `src/modules/student-live-session/`

**Decision:** New module at `src/modules/student-live-session/`, peer to `student-home/` and `student/`.

| Alternative | Considered | Rejected because |
|---|---|---|
| Replace `src/modules/student/pages/LiveSession.tsx` in-place | considered | Consistent with other pages, but live session has distinct WebSocket lifecycle, timer logic, and component surface that warrants its own module boundary |
| Inline in `src/modules/student/pages/` | considered | Would clutter student module with heavy realtime infrastructure; clear separation of concerns favors a new module |

The route registry lazy import for `StudentLiveSession` will change from `@/modules/student/pages/LiveSession` to `@/modules/student-live-session/StudentLiveSession`.

### D-2 — Event types: extend `eventRegistry.ts` (not separate)

**Decision:** Add new event maps directly to `eventRegistry.ts` as additional interfaces that the existing `EventMap` extends.

```ts
export interface LiveSessionEvents {
  'quiz.lifecycle': QuizLifecycleEvent;
  'question.delivered': QuestionDeliveryEvent;
  'answer.result': AnswerResultEvent;
  'leaderboard.update': LeaderboardUpdateEvent;
}

// EventMap already extends NotificationEvents + PollEvents; now also extends LiveSessionEvents
export interface EventMap extends NotificationEvents, PollEvents, LiveSessionEvents { }
```

| Alternative | Considered | Rejected because |
|---|---|---|
| Separate `liveSessionEventRegistry.ts` | considered | Avoids touching core file, but makes event lookup non-obvious; `eventRegistry.ts` is designed to be extended per the WS context.md |
| Inline event types in the module | considered | Causes type duplication; `eventDispatcher.ts` needs the global `EventMap` to dispatch |

### D-3 — Topic subscription strategy: multi-topic hook

**Decision:** Create a single `useLiveSessionSubscription` hook that manages subscriptions to all four topics (`/topic/quiz/{quizId}`, `/topic/question/{questionId}`, `/topic/quiz/{quizId}/leaderboard`, `/user/{userId}/queue/result`), using `subscriptionManager.subscribe()` internally.

| Alternative | Considered | Rejected because |
|---|---|---|
| 4 separate `useStompTopic` calls | considered | Individual lifecycle per topic; harder to coordinate initial state and resync on reconnect |
| Single god-hook | considered for ergonomics, but component-level hooks are cleaner | Single `useLiveSession(sessionId)` hook returns structured state |

**Design:**
```ts
function useLiveSession(sessionId: string, quizId: string | null): LiveSessionState {
  // subscribe to /topic/quiz/{quizId} — lifecycle events
  // when a question is delivered, subscribe to /topic/question/{questionId}
  // subscribe to /topic/quiz/{quizId}/leaderboard
  // subscribe to /user/{userId}/queue/result
  // return structured state
}
```

The hook subscribes to topics based on available entity IDs. When `quizId` is null (before quiz starts), only the quiz topic is subscribed. When a question is active, the question topic is also subscribed.

### D-4 — Timer strategy: server-authoritative

**Decision:** The timer is driven by `CurrentPollResponse.remainingSeconds` on connect and `QuestionDeliveryEvent.timeLimitSeconds` on each question. Local `setInterval` counts down; resync via REST on reconnect.

| Alternative | Considered | Rejected because |
|---|---|---|
| Client-only timer (Date.now) | rejected | Drift + cheating possible; backend is source of truth |
| STOMP-pushed timer ticks | considered | Too chatty; backend publishes `CurrentPollEvent` periodically but timer state is already in `remainingSeconds` |

**Flow:**
1. Question delivered → `timeLimitSeconds` from `QuestionDeliveryEvent`
2. Local countdown renders from `timeLimitSeconds` down to 0
3. On WS reconnect → resync via `GET /api/v1/polling/quizzes/{quizId}/current` → get `remainingSeconds`
4. When timer hits 0 → show "Time's up" → auto-mark as timed out

### D-5 — Answer submission: STOMP with idempotency

**Decision:** Send `/app/submit-answer` directly via the STOMP client (not REST). Generate `idempotencyKey` as `sessionId-questionId-uuid`.

| Alternative | Considered | Rejected because |
|---|---|---|
| REST POST to `/api/v1/interactions` | considered | Slower (HTTP round trip); no server push for result; Response Service expects STOMP path |
| STOMP `send()` | **Selected** | Matches backend design; result arrives on `/user/{userId}/queue/result` via the same connection |

The module uses `@stomp/stompjs` `Client.send()` directly — no additional abstraction.

### D-6 — Answer result feedback: reactive, optimistic

**Decision:** Show a "Submitted" state immediately on send; replace with correct/incorrect overlay when `AnswerResultEvent` arrives on `/user/{userId}/queue/result`.

| State | Visual |
|---|---|
| Idle (no answer) | Radio buttons enabled |
| Submitted (pending) | Disabled radio buttons + "Submitted" badge |
| Correct | Green overlay + points + streak |
| Incorrect | Red overlay + correct answer shown |
| Timed out | Orange overlay + "Time's up" |

### D-7 — Session summary: TanStack Query + WS-driven trigger

**Decision:** Use TanStack Query for `GET /api/v1/interactions/session/{sessionId}/summary` and `GET /api/v1/analytics/session/{sessionId}/students/me`. Trigger the queries when `QuizLifecycleEvent(QUIZ_COMPLETED)` is received.

| Alternative | Considered | Rejected because |
|---|---|---|
| Summary pushed via WS | considered | Backend does not push session summary over WS; summary is REST-only |
| Poll for summary | rejected | Extra requests; WS event is the natural trigger |

### D-8 — Pregame state: waiting for first question

**Decision:** Before the first `QuestionDeliveryEvent`, show a "Waiting for instructor" state with a subtle animation.

```tsx
function PregameState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <Spinner size="lg" />
      <p className="text-body text-text-secondary">Waiting for instructor to start...</p>
    </div>
  );
}
```

### D-9 — Session ended state: summary card

**Decision:** After `QuizLifecycleEvent(QUIZ_COMPLETED)`, show a summary card with:
- Score (from `StudentPerformanceResponse.totalScore`)
- Correct/incorrect/skipped counts
- Accuracy percentage
- Rank and total participants
- "View Leaderboard" and "Back to Home" buttons

### D-10 — Error recovery: reconnect + resync

**Decision:** On WebSocket reconnect (detected via `useRealtimeConnection().connection === 'reconnecting'`), the `useLiveSessionSubscription` hook will:
1. Re-subscribe to all topics (subscriptionManager handles this via ref-counts)
2. Re-fetch current poll state via `GET /api/v1/polling/quizzes/{quizId}/current`
3. Display a "Reconnected" toast

**Reconnection states:**
| WS State | UI |
|---|---|
| `connected` | Normal operation |
| `connecting` | Waiting (initial connect) |
| `reconnecting` | "Reconnecting..." banner at top |
| `offline` | "Connection lost" banner + auto-reconnect |
| `error` | "Connection failed" + manual retry button |

### D-11 — Page-level guard: session validity check

**Decision:** Use a `LiveSessionGuard` component that checks if the session is accessible on mount. If the API returns 404/403, redirect to student home with an error toast.

The guard calls `GET /api/v1/polling/quizzes/{quizId}/current` with the quizId derived from session params. If it fails, the guard shows an error state and does not render the live session content.

### D-12 — Hook composition: one per concern

**Decision:** Split live session logic into focused hooks, not one god-hook:

| Hook | Responsibility |
|---|---|
| `useLiveSession(sessionId, quizId?)` | Orchestrates WS subscriptions, returns `{ connection, quiz, question, timer, answer, leaderboard }` |
| `useCurrentPoll(quizId)` | REST fallback for current poll state |
| `useSubmitAnswer()` | STOMP send + idempotency key generation |
| `useSessionSummary(sessionId)` | TanStack Query for session summary |
| `useStudentLiveMetrics(sessionId)` | TanStack Query for per-session student performance |
| `useLiveSessionTimer(timeLimitSeconds, onExpire)` | Client-side countdown |

This keeps each hook testable and avoids the complexity of a single hook managing every concern.

### D-13 — Client-side evaluation forbidden

**Decision:** The frontend NEVER computes correctness, score, points, or streak. Every evaluation result comes from the server via `AnswerResultEvent`. The frontend displays what the server says.

| Alternative | Considered | Rejected because |
|---|---|---|
| Optimistic evaluation on the client | rejected | Defeats backend-authoritative design; allows cheating; diverges from server state |

### D-14 — Answer option interaction: radio buttons

**Decision:** Use the existing `RadioButton` component from the design system for single-select answers. Each option shows:
- Default state: unfilled radio
- Selected state: filled radio + highlight
- Submitted state: disabled
- Correct revealed: green border
- Incorrect revealed: red border (selected) + green border (correct answer)

### D-15 — No new npm dependencies

**Decision:** Zero new packages. All infrastructure (STOMP, TanStack Query, Zustand, routing, design system) is already in `package.json`.

---

## 5. Proposed Architecture

### 5.1 Module structure

```
src/modules/student-live-session/
├── context.md                              this file
├── index.ts                                barrel
├── StudentLiveSession.tsx                  page composition
├── components/
│   ├── LiveSessionGuard.tsx                session validity check
│   ├── PregameState.tsx                    waiting for instructor
│   ├── LiveQuestionCard.tsx                question + options + timer
│   ├── CountdownTimer.tsx                  server-authoritative countdown
│   ├── AnswerOption.tsx                    single answer option (all states)
│   ├── AnswerFeedbackOverlay.tsx           result overlay (correct/incorrect/timeout)
│   ├── LeaderboardLive.tsx                 live ranking sidebar
│   ├── SessionSummaryCard.tsx              post-quiz summary
│   └── ConnectionBanner.tsx                reconnection status bar
├── hooks/
│   ├── useLiveSession.ts                  WS subscription orchestrator
│   ├── useCurrentPoll.ts                   REST fallback query
│   ├── useSubmitAnswer.ts                  STOMP send + idempotency
│   ├── useSessionSummary.ts                TanStack Query for summary
│   ├── useStudentLiveMetrics.ts            TanStack Query for per-session metrics
│   └── useLiveSessionTimer.ts             server-authoritative countdown
├── utils/
│   ├── idempotencyKey.ts                   generate idempotency keys
│   └── formatScore.ts                      score display helpers
└── __tests__/
    ├── useLiveSession.test.tsx             WS subscription tests
    ├── useSubmitAnswer.test.tsx            STOMP send tests
    ├── useLiveSessionTimer.test.ts         timer logic tests
    ├── LiveQuestionCard.test.tsx           question display tests
    └── SessionSummaryCard.test.tsx        summary display tests
```

### 5.2 Page composition

```tsx
function StudentLiveSession() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { userId } = useStudentSession();
  const { connection, lastMessage, ...liveSession } = useLiveSession(sessionId);

  if (!liveSession.quizId && connection === 'connected') {
    return <PregameState />;
  }

  // During quiz
  return (
    <div className="flex gap-6">
      <div className="flex-1 max-w-3xl">
        <ConnectionBanner connection={connection} />
        <LiveQuestionCard
          question={liveSession.currentQuestion}
          timer={liveSession.timer}
          onSubmit={liveSession.submitAnswer}
        />
        <AnswerFeedbackOverlay result={liveSession.lastResult} />
      </div>
      <aside className="w-80 hidden lg:block">
        <LeaderboardLive entries={liveSession.leaderboard} />
      </aside>
    </div>
  );
}
```

### 5.3 WebSocket subscription flow

```
Mount → useLiveSession(sessionId)
  ├── Subscribe /topic/quiz/{quizId}
  │     └── On QuizLifecycleEvent(POLL_STARTED):
  │           └── Subscribe /topic/question/{questionId} (when question starts)
  │           └── Unsubscribe old question topic
  ├── Subscribe /topic/quiz/{quizId}/leaderboard
  │     └── On LeaderboardUpdateEvent: update leaderboard state
  ├── Subscribe /user/{userId}/queue/result
  │     └── On AnswerResultEvent: set answer result, clear pending
  ├── Subscribe /user/{userId}/queue/notifications (delegated to StudentNotificationsBridge)
  │
  └── On reconnect (useRealtimeConnection watcher):
        └── Re-subscribe all topics (handled by subscriptionManager)
        └── Resync via useCurrentPoll(quizId)
```

### 5.4 Data flow

```
[Backend]                          [Frontend]
    │                                  │
    │  ── QuestionDeliveryEvent ─────> │  → set currentQuestion
    │                                  │  → start timer (timeLimitSeconds)
    │  ←──── /app/question-display-ack │  → ack question displayed
    │                                  │
    │  ←──── /app/submit-answer ────── │  → show "Submitted" state
    │                                  │  → generate idempotencyKey
    │  ── AnswerResultEvent ─────────> │  → show feedback overlay
    │                                  │  → update score, streak
    │  ── LeaderboardUpdateEvent ────> │  → update leaderboard
    │                                  │
    │  ── QuizLifecycleEvent(COMPLETED)>│  → hide question, show summary
    │                                  │  → fetch GET /session/{id}/summary
    │                                  │  → fetch GET /session/{id}/students/me
```

### 5.5 Layout

The live session page is intentionally **minimal and focused**. It does NOT render the standard workspace layout (sidebar, header). The student is in an immersive quiz-taking mode.

**Decision D-16: Use `bare: true` from route registry or a no-layout wrapper.**

| Alternative | Considered | Rejected because |
|---|---|---|
| Standard workspace layout (sidebar + header) | rejected | Distracting during quiz; live session is immersive |
| Bare/minimal layout | **Selected** | Focused on question; no sidebar, minimal header |

Implementation: The live session route will use a minimal layout variant. If the route registry supports a `bare` meta flag, the workspace layout will render only the `<Outlet />`. Otherwise, the page itself styles without sidebar/header chrome.

### 5.6 State ownership

| State | Owner | Persisted? |
|---|---|---|
| Current question | `useLiveSession` hook (React state) | No (transient) |
| Timer remaining | `useLiveSessionTimer` hook (React state) | No |
| Answer result | `useLiveSession` hook (React state) | No |
| Leaderboard entries | `useLiveSession` hook (React state) | No |
| Connection status | `useWebSocketStore` (Zustand) | No |
| Idempotency keys | `useSubmitAnswer` hook (local Set) | No (transient per session) |
| Session summary | TanStack Query cache | Yes (standard caching) |
| Student live metrics | TanStack Query cache | Yes (standard caching) |

**No new Zustand stores.** All live session state is local to the page (React state), with TanStack Query for REST-backed data.

---

## 6. Loading Strategy

### 6.1 Page mount states

| Stage | Component | Visual |
|---|---|---|
| 1. Auth + route guard | (handled by route) | Redirect or pass |
| 2. Session guard | `LiveSessionGuard` | Spinner + validating |
| 3. Guard pass → WS connection | `PregameState` | Spinner + "Joining session..." |
| 4. Connected, waiting | `PregameState` | Subtle pulse + "Waiting for instructor..." |
| 5. Question received | `LiveQuestionCard` | Show question |
| 6. Answer submitted → result | Overlay | Feedback + score |
| 7. Quiz complete | `SessionSummaryCard` | Full summary |
| 8. Error / invalid | Redirect | Toast + navigate home |

### 6.2 Per-component skeletons

| Component | Loading state |
|---|---|
| `LiveQuestionCard` | `CardSkeleton` with question placeholder |
| `LeaderboardLive` | `Skeleton` list (5 rows) |
| `SessionSummaryCard` | `CardSkeleton` with summary placeholder |

---

## 7. Error Handling Strategy

### 7.1 Layer isolation

| Layer | Error | Recovery |
|---|---|---|
| WebSocket | Disconnect | Auto-reconnect + resync |
| WebSocket | 401 on reconnect | Token refresh + retry |
| REST (currentPoll) | 404 (session not found) | Redirect home + toast |
| REST (currentPoll) | 5xx | Retry (2 attempts) + error state |
| STOMP send | Connection not ready | Queue submission, send on reconnect |
| STOMP send | Send failure | Toast + manual retry |
| Component render | Unexpected error | ErrorBoundary → StudentWorkspaceErrorFallback |

### 7.2 Reconnection workflow

```
WS Reconnect detected
  ├── subscriptionManager re-subscribes all topics (ref-count preserved)
  ├── useLiveSession detects connection change
  ├── Resync: useCurrentPoll(quizId)
  │     ├── Success → update currentQuestion + timer
  │     └── Failure → show error state
  ├── Show "Reconnected" toast
  └── Continue normal operation
```

### 7.3 Duplicate handling

| Scenario | Mitigation |
|---|---|
| Duplicate `AnswerResultEvent` | Check `idempotencyKey` against a Set; ignore duplicates |
| Duplicate `QuestionDeliveryEvent` | Check `questionId` against current; ignore if same |
| Duplicate submission | Server ignores duplicates by `idempotencyKey`; client disables submit button after first send |
| Duplicate leaderboard update | Replace state in-place (idempotent) |

---

## 8. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/student-live-session/StudentLiveSession.tsx` | Page composition (question, timer, summary, layout) | 120 |
| `src/modules/student-live-session/components/LiveSessionGuard.tsx` | Session validity check + redirect | 40 |
| `src/modules/student-live-session/components/PregameState.tsx` | Waiting for instructor UI | 25 |
| `src/modules/student-live-session/components/LiveQuestionCard.tsx` | Question display + options + submit | 100 |
| `src/modules/student-live-session/components/CountdownTimer.tsx` | Visual countdown progress | 60 |
| `src/modules/student-live-session/components/AnswerOption.tsx` | Single option (all states) | 50 |
| `src/modules/student-live-session/components/AnswerFeedbackOverlay.tsx` | Result overlay | 70 |
| `src/modules/student-live-session/components/LeaderboardLive.tsx` | Live ranking list | 60 |
| `src/modules/student-live-session/components/SessionSummaryCard.tsx` | Post-quiz summary | 80 |
| `src/modules/student-live-session/components/ConnectionBanner.tsx` | Reconnection status bar | 35 |
| `src/modules/student-live-session/hooks/useLiveSession.ts` | Multi-topic WS subscription orchestrator | 120 |
| `src/modules/student-live-session/hooks/useCurrentPoll.ts` | REST fallback query for current poll | 30 |
| `src/modules/student-live-session/hooks/useSubmitAnswer.ts` | STOMP send + idempotency key generation | 50 |
| `src/modules/student-live-session/hooks/useSessionSummary.ts` | TanStack Query for session summary | 30 |
| `src/modules/student-live-session/hooks/useStudentLiveMetrics.ts` | TanStack Query for per-session student metrics | 30 |
| `src/modules/student-live-session/hooks/useLiveSessionTimer.ts` | Server-authoritative countdown | 50 |
| `src/modules/student-live-session/utils/idempotencyKey.ts` | Idempotency key generation | 10 |
| `src/modules/student-live-session/utils/formatScore.ts` | Score display helpers | 15 |
| `src/modules/student-live-session/__tests__/useLiveSession.test.tsx` | WS subscription tests | 100 |
| `src/modules/student-live-session/__tests__/useSubmitAnswer.test.tsx` | STOMP send tests | 80 |
| `src/modules/student-live-session/__tests__/useLiveSessionTimer.test.ts` | Timer logic tests | 60 |
| `src/modules/student-live-session/__tests__/LiveQuestionCard.test.tsx` | Question display + answer tests | 80 |
| `src/modules/student-live-session/__tests__/SessionSummaryCard.test.tsx` | Summary display tests | 60 |
| `src/modules/student-live-session/__tests__/useCurrentPoll.test.tsx` | REST fallback tests | 50 |
| `src/modules/student-live-session/index.ts` | Barrel export | 15 |

**Total: 25 files to create, ~1,430 estimated lines.**

### Files to modify

| Path | Change |
|---|---|
| `src/core/websocket/eventRegistry.ts` | Add `LiveSessionEvents` interface with 4 event types; extend `EventMap` |
| `src/core/routing/registry/routeRegistry.ts` | Change lazy import for `StudentLiveSession` from `@/modules/student/pages/LiveSession` to `@/modules/student-live-session/StudentLiveSession` |

### Files to create at the end (per BARREL FILE RULE)

| Path | Action |
|---|---|
| `src/modules/student-live-session/index.ts` | Barrel: export page, all components, hooks, utilities |

The barrel is **created last** after every student-live-session file is in place.

---

## 9. Dependencies

**Zero new npm dependencies.** All needed packages are already in `package.json`:

```json
"react": "^18.3.1",
"react-router-dom": "^6.27.0",
"@tanstack/react-query": "^5.59.0",
"zustand": "^4.5.5",
"@stomp/stompjs": "^7.3.0"
```

Implementation uses only existing design system components from `@/core/design-system/components/`.

---

## 10. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| WebSocket disconnection during answer submission | Queue submission, retry on reconnect; show "Submitted" optimistically | Medium |
| Timer drift between server and client | Resync via `useCurrentPoll` on reconnect; server-authoritative at all times | Low |
| Duplicate `AnswerResultEvent` received | Idempotency key check in hook; ignore duplicates | Low |
| Multiple rapid question deliveries | `QuestionDeliveryEvent` replaces current question in-place; old subscriptions cleaned up | Low |
| Session ended mid-question | `QuizLifecycleEvent(QUIZ_COMPLETED)` overrides any active question state | Low |
| User navigates away mid-session | `useLiveSession` cleanup unsubscribes all topics on unmount | Low |
| Invalid sessionId in URL | `LiveSessionGuard` catches 404, redirects home with toast | Low |
| Browser tab hidden during quiz | `ActivityAck` heartbeat handles this; timer continues in background | Low |
| Large leaderboard payload | `LeaderboardUpdateEvent` paginated by backend; frontend shows top N + current user | Low |
| Backend sends unknown event type | `eventDispatcher.ts` logs warning and drops; no crash | Low |

---

## 11. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-LS-1 — Touch-optimized answer options
Add larger touch targets for mobile; swipe-to-select gesture.

### RE-LS-2 — Sound effects for correct/incorrect
Optional audio feedback on answer result (respects `prefers-reduced-motion`).

### RE-LS-3 — Live session history replay
After session ends, allow reviewing past questions with correct answers (requires backend endpoint).

### RE-LS-4 — Multi-question view
Show question number indicator (Q2/10) with navigation to previous questions (read-only).

### RE-LS-5 — Score multiplier animation
Animated score counter when points are awarded (gamification).

---

## 12. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: module lives at `src/modules/student-live-session/`
- [ ] Route integration: lazy import path updated in `routeRegistry.ts`
- [ ] Event registry: `LiveSessionEvents` added to `eventRegistry.ts`
- [ ] No client-side evaluation: every correctness/score/streak value comes from server
- [ ] WebSocket: subscriptions managed via `subscriptionManager` (ref-counted)
- [ ] WebSocket: reconnection triggers resync via `useCurrentPoll`
- [ ] Timer: server-authoritative via `remainingSeconds` + `timeLimitSeconds`
- [ ] Answer submission: STOMP with `idempotencyKey`; no REST path
- [ ] Answer feedback: reactive to `AnswerResultEvent`
- [ ] Session summary: triggered by `QuizLifecycleEvent(QUIZ_COMPLETED)`
- [ ] Error recovery: `ConnectionBanner`, auto-reconnect, resync
- [ ] Loading: skeletons for question and leaderboard
- [ ] Testing: per-hook and per-component tests
- [ ] Backend compatibility: all topic names, event types, and REST paths match backend contracts
- [ ] Zero new npm dependencies

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
