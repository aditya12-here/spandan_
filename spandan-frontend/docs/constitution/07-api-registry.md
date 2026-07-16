# 07 — API Registry

> **Question this answers:** *What REST endpoints and WebSocket topics exist, which services own them, and which frontend modules consume them?*

---

## 1. Backend Service Map

| # | Service | Port | Gateway Path | Transport | Role Gate |
|---|---------|------|-------------|-----------|-----------|
| 1 | API Gateway | `8080` | `/api/v1/...` | REST + `/ws` proxy | JWT filter |
| 2 | Auth Service | `8081` | `/api/v1/auth/...` | REST | public + JWT |
| 3 | Polling Service | `8082` | `/api/v1/quiz/...` | REST + STOMP | role-gated |
| 4 | Question Generation | `8086` | `/api/v1/question-generation/...` | REST | TEACHER |
| ~~5~~ | ~~Question Review~~ | ~~`8084`~~ | ~~`/api/v1/reviews/...`~~ | ~~REST~~ | ~~TEACHER (read-only), ADMIN (mutating)~~ |
| 6 | Response Service | `8085` | `/api/v1/interactions` | REST | role-gated |
| 7 | Analytics Service | `8086` | `/api/v1/analytics/...` | REST | role-gated |
| 8 | Notification Service | `8087` | `/api/v1/notifications` | REST + STOMP | JWT |
| 9 | Reporting Service | `8088` | `/api/v1/reports/...` | REST | TEACHER |
| 10 | Recording Service | `8091` | `/api/v1/stream/...` | REST + STOMP | TEACHER |
| 11 | RTC Service | `8090` | `/topic/...` (STOMP only) | STOMP | JWT |
| 12 | Learning Support Service | `8092` | `/api/v1/learning-support/...` | REST | role-gated |

All requests route through the Gateway at `:8080`. The frontend never hits a service directly. WebSocket connects to the Gateway's `/ws` endpoint which proxies to RTC Service.

---

## 2. REST Endpoint Registry

### 2.1 Auth Service (`:8081`)

| Method | Path | Auth | Consumer | Notes |
|--------|------|------|----------|-------|
| `POST` | `/api/v1/auth/login` | public | `modules/authentication/api/authService.ts` | Returns `{ accessToken, refreshToken, expiresIn, user }` |
| `POST` | `/api/v1/auth/logout` | JWT | `modules/authentication/api/authService.ts` | Blacklists jti in Redis |
| `POST` | `/api/v1/auth/refresh` | JWT | `modules/authentication/refreshScheduler.ts` | Single-flight; returns new token pair |
| `GET` | `/api/v1/auth/me` | JWT | `modules/authentication/api/queries.ts` | Current user profile + role |
| `POST` | `/api/v1/auth/otp/send` | public | `modules/authentication/hooks/useOtp.ts` | |
| `POST` | `/api/v1/auth/otp/verify` | public | `modules/authentication/hooks/useOtp.ts` | |
| `POST` | `/api/v1/auth/forgot-password` | public | `modules/authentication/hooks/useForgotPassword.ts` | |
| `PATCH` | `/api/v1/auth/me` | JWT | (not implemented) | **Missing** — profile editing blocked |
| `PUT` | `/api/v1/auth/password` | JWT | (not implemented) | **Missing** — password change blocked |
| `POST` | `/api/v1/auth/avatar` | JWT | (not implemented) | **Missing** — avatar upload blocked |
| `GET` | `/api/v1/auth/preferences` | JWT | (not implemented) | **Missing** — preferences display blocked |
| `PUT` | `/api/v1/auth/preferences` | JWT | (not implemented) | **Missing** — preferences editing blocked |
| `POST` | `/api/v1/auth/admin/users` | ADMIN | (planned) | Admin user management |
| `PATCH` | `/api/v1/auth/admin/users/{id}/role` | ADMIN | (planned) | |
| `PATCH` | `/api/v1/auth/admin/users/{id}/status` | ADMIN | (planned) | |

### 2.2 Polling Service (`:8082`)

| Method | Path | Auth | Consumer | Notes |
|--------|------|------|----------|-------|
| `GET` | `/api/v1/quiz` | JWT | `modules/teacher/api/sessionsService.ts`, `modules/teacher-dashboard/components/DashboardSummary.tsx`, `modules/teacher-dashboard/components/ActiveSessionSummary.tsx`, `modules/teacher-sessions/TeacherSessions.tsx` | List quizzes (teacher) |
| `POST` | `/api/v1/quiz` | TEACHER | `modules/teacher/api/sessionsService.ts`, `modules/teacher-sessions/components/CreateSessionDialog.tsx` | Create quiz |
| `GET` | `/api/v1/quiz/{id}` | JWT | `modules/student-live-session/api/sessionService.ts`, `modules/teacher-sessions/TeacherSessionDetail.tsx` | Session detail |
| `POST` | `/api/v1/quiz/{id}/start` | TEACHER | `modules/teacher/api/sessionsService.ts`, `modules/teacher-sessions/TeacherSessions.tsx`, `modules/teacher-sessions/TeacherSessionDetail.tsx` | Start live session |
| `POST` | `/api/v1/quiz/{id}/end` | TEACHER | `modules/teacher/api/sessionsService.ts`, `modules/teacher-sessions/TeacherSessions.tsx`, `modules/teacher-sessions/TeacherSessionDetail.tsx` | End live session |
| `GET` | `/api/v1/quiz/active` | STUDENT | `modules/student-home/StudentHome.tsx` | Current active session(s) |
| `GET` | `/api/v1/quiz/{id}/polls/current` | STUDENT | `modules/student-live-session/api/sessionService.ts` | Current active poll with `remainingSeconds` |

| `GET` | `/v1/questions/library` | TEACHER | `modules/publish-quiz/api/questionLibraryService.ts`, `modules/question-library/api/index.ts` (reuses publish-quiz hook) | List published questions — consumer: publish-quiz (question selector), question-library (browse/search/filter) |
| `POST` | `/v1/quiz/{sessionId}/questions` | TEACHER | `modules/publish-quiz/api/publishService.ts` | Publish selected questions to a session — **must be added** |

### 2.3 Question Generation Service (`:8086`)

| Method | Path | Auth | Consumer | Notes |
|--------|------|------|----------|-------|
| `POST` | `/api/v1/question-generation/generate` | TEACHER | `modules/teacher-question-generation/api/questionGenerationService.ts` | Async generation (returns `{ id }` or `Location` header for polling) |
| `GET` | `/api/v1/question-generation/{setId}/status` | TEACHER | `modules/teacher-question-generation/api/questionGenerationService.ts` | Poll generation status (`StatusResponse`) |
| `GET` | `/api/v1/question-generation/{setId}` | TEACHER | `modules/teacher-question-generation/api/questionGenerationService.ts` | Full `QuestionSetDTO` with all questions |
| `POST` | `/api/v1/question-generation/{setId}/save` | TEACHER | `modules/teacher-question-generation/api/questionGenerationService.ts` | Persist existing generated set (no body) |
| `POST` | `/api/v1/question-generation/save` | TEACHER | `modules/question-editor/api/questionEditorService.ts` | Create a new question set from form data — **must be added to QGS** |
| `POST` | `/api/v1/question-generation/publish` | TEACHER | `modules/question-editor/api/questionEditorService.ts` | Publish a saved question set — **must be added to QGS** |
| `POST` | `/api/v1/question-generation/{setId}/regenerate` | TEACHER | `modules/teacher-question-generation/api/questionGenerationService.ts` | Re-request generation (returns 202) |
| `DELETE` | `/api/v1/question-generation/{setId}` | TEACHER | `modules/teacher-question-generation/api/questionGenerationService.ts` | Remove set |
| `DELETE` | `/v1/questions/library/{id}` | TEACHER, ADMIN | `modules/question-library/api/questionLibraryService.ts` | Delete single question from library — teacher-scoped (ownership enforced server-side) |

### 2.4 Response Service (`:8085`)

| Method | Path | Auth | Consumer | Notes |
|--------|------|------|----------|-------|
| `POST` | `/api/v1/interactions` | STUDENT | `modules/student-live-session/hooks/useSubmitAnswer.ts` | Submit answer to current poll |
| `GET` | `/api/v1/sessions/{id}/summary` | JWT | `modules/student/api/analyticsService.ts` | Session summary |

### 2.6 Analytics Service (`:8086`)

| Method | Path | Auth | Consumer | Notes |
|--------|------|------|----------|-------|
| `GET` | `/api/v1/analytics/student/{id}` | STUDENT | `modules/student/api/analyticsService.ts` | Student dashboard metrics |
| `GET` | `/api/v1/analytics/classroom/{id}` | TEACHER | `modules/teacher-analytics/api/queries.ts` | Classroom-level analytics |
| `GET` | `/api/v1/analytics/classroom/{id}/students` | TEACHER | `modules/teacher-analytics/api/queries.ts`, `modules/teacher-students/api/queries.ts` | Categorized students |
| `GET` | `/api/v1/analytics/classroom/{id}/distribution` | TEACHER | `modules/teacher-analytics/api/queries.ts` | Accuracy + participation distribution bins |
| `GET` | `/api/v1/analytics/classroom/{id}/trends` | TEACHER | `modules/teacher-analytics/api/queries.ts` | Historical trend data |
| `GET` | `/api/v1/analytics/classroom/{id}/cohort-history` | TEACHER | `modules/teacher-analytics/api/queries.ts` | Cohort membership changes |
| `GET` | `/api/v1/analytics/leaderboard` | JWT | `modules/student/pages/Leaderboard.tsx` | Leaderboard data |
| `GET` | `/api/v1/analytics/engagement` | JWT | `modules/student-home/components/ParticipationSnapshot.tsx` | Engagement/participation metrics |
| `GET` | `/api/v1/analytics/historical` | JWT | (various analytics pages) | Historical trends |
| `GET` | `/api/v1/analytics/student/{id}/home` | STUDENT | `modules/student-home/StudentHome.tsx` | Dashboard home aggregates |

### 2.6a Student Management Service (assumed endpoints)

| Method | Path | Auth | Consumer | Notes |
|--------|------|------|----------|-------|
| `GET` | `/v1/students/{id}` | TEACHER | `modules/teacher-students/api/queries.ts` | Individual student detail — assumed endpoint |
| `GET` | `/v1/students/{id}/summary` | TEACHER | `modules/teacher-students/api/queries.ts` | Individual student summary — assumed endpoint |
| `GET` | `/v1/students/{id}/cohort-history` | TEACHER | `modules/teacher-students/api/queries.ts` | Individual cohort history — assumed endpoint |

### 2.7 Notification Service (`:8087`)

| Method | Path | Auth | Consumer | Notes |
|--------|------|------|----------|-------|
| `GET` | `/api/v1/notifications` | JWT | `modules/notifications/api/queries.ts`, `modules/teacher-dashboard/components/NotificationSummary.tsx`, `modules/teacher-dashboard/components/RecentClassroomActivity.tsx`, `modules/teacher-notifications/hooks/useNotificationsInfinite.ts` | Paginated history |
| `PATCH` | `/api/v1/notifications/{id}/read` | JWT | `modules/notifications/api/mutations.ts` | Mark single as read |
| `PATCH` | `/api/v1/notifications/read-all` | JWT | `modules/notifications/api/mutations.ts` | Mark all as read |
| `DELETE` | `/api/v1/notifications/{id}` | JWT | `modules/teacher-notifications/hooks/useNotificationDelete.ts`, `modules/notifications/api/mutations.ts` (useDeleteNotificationMutation) | Delete single notification |

### 2.8 Reporting Service (`:8088`)

| Method | Path | Auth | Consumer | Notes |
|--------|------|------|----------|-------|
| `GET` | `/api/v1/reports/...` | TEACHER | `modules/teacher-sessions/TeacherSessions.tsx` | Session reports, exports |

### 2.9a Learning Support Service (`:8092`)

| Method | Path | Auth | Consumer | Notes |
|--------|------|------|----------|-------|
| `GET` | `/api/v1/learning-support/sessions/{sessionId}/notes` | JWT | `modules/student-learning-support/api/learningSupportService.ts`, `modules/teacher-interventions/api/interventionsService.ts` | Student: read-only; Teacher: reads existing notes |
| `GET` | `/api/v1/learning-support/sessions/{sessionId}/discussions` | JWT | Same pattern as notes | Read discussions |
| `GET` | `/api/v1/learning-support/sessions/{sessionId}/resources` | JWT | Same pattern | Read resources |
| `GET` | `/api/v1/learning-support/sessions/{sessionId}/repeat` | JWT | Same pattern | Read repeat session |
| `POST` | `/api/v1/learning-support/sessions/{sessionId}/notes` | TEACHER | `modules/teacher-interventions/api/interventionsService.ts` | Create note |
| `PUT` | `/api/v1/learning-support/notes/{noteId}` | TEACHER | `modules/teacher-interventions/api/interventionsService.ts` | Update note |
| `DELETE` | `/api/v1/learning-support/notes/{noteId}` | TEACHER | `modules/teacher-interventions/api/interventionsService.ts` | Delete note |
| `POST` | `/api/v1/learning-support/sessions/{sessionId}/discussions` | TEACHER | `modules/teacher-interventions/api/interventionsService.ts` | Create discussion |
| `PUT` | `/api/v1/learning-support/discussions/{discussionId}` | TEACHER | `modules/teacher-interventions/api/interventionsService.ts` | Update discussion |
| `DELETE` | `/api/v1/learning-support/discussions/{discussionId}` | TEACHER | `modules/teacher-interventions/api/interventionsService.ts` | Delete discussion |
| `POST` | `/api/v1/learning-support/sessions/{sessionId}/resources` | TEACHER | `modules/teacher-interventions/api/interventionsService.ts` | Add resource (URL-based) |
| `DELETE` | `/api/v1/learning-support/resources/{resourceId}` | TEACHER | `modules/teacher-interventions/api/interventionsService.ts` | Remove resource |
| `POST` | `/api/v1/learning-support/sessions/{sessionId}/repeat` | TEACHER | `modules/teacher-interventions/api/interventionsService.ts` | Schedule repeat |
| `PUT` | `/api/v1/learning-support/sessions/{sessionId}/repeat` | TEACHER | `modules/teacher-interventions/api/interventionsService.ts` | Update repeat |
| `DELETE` | `/api/v1/learning-support/sessions/{sessionId}/repeat` | TEACHER | `modules/teacher-interventions/api/interventionsService.ts` | Cancel repeat |
| `POST` | `/api/v1/learning-support/sessions/{sessionId}/publish` | TEACHER | `modules/teacher-interventions/api/interventionsService.ts` | Publish all interventions → triggers WS notification |
| `GET` | `/api/v1/learning-support/sessions/{sessionId}/acknowledgements` | TEACHER | `modules/teacher-interventions/api/interventionsService.ts` | Aggregated acknowledgement counts per option |
| `GET` | `/api/v1/learning-support/sessions/{sessionId}/effectiveness` | TEACHER | `modules/teacher-interventions/api/interventionsService.ts` | Backend-computed effectiveness metrics |
| `GET` | `/v1/learning-support/resources/{resourceId}` | JWT | `modules/teacher-resources/api/resourcesService.ts` | Single resource detail |
| `PUT` | `/v1/learning-support/resources/{resourceId}` | TEACHER | `modules/teacher-resources/api/resourcesService.ts` | Update resource metadata |
| `POST` | `/v1/learning-support/resources/{resourceId}/publish` | TEACHER | `modules/teacher-resources/api/resourcesService.ts` | Publish a single resource |
| `POST` | `/v1/learning-support/resources/{resourceId}/unpublish` | TEACHER | `modules/teacher-resources/api/resourcesService.ts` | Unpublish a resource |
| `POST` | `/v1/learning-support/sessions/{sessionId}/resources/publish-all` | TEACHER | `modules/teacher-resources/api/resourcesService.ts` | Publish all draft resources for a session |
| `POST` | `/v1/learning-support/sessions/{sessionId}/resources/unpublish-all` | TEACHER | `modules/teacher-resources/api/resourcesService.ts` | Unpublish all published resources |
| `GET` | `/v1/learning-support/sessions/{sessionId}/resources/publish-status` | TEACHER | `modules/teacher-resources/api/resourcesService.ts` | Publish status summary (draft/published counts) |
| `GET` | `/v1/learning-support/resource-categories` | JWT | `modules/teacher-resources/api/resourcesService.ts` | List all resource categories |
| `POST` | `/v1/learning-support/resource-categories` | TEACHER | `modules/teacher-resources/api/resourcesService.ts` | Create a resource category |
| `PUT` | `/v1/learning-support/resource-categories/{categoryId}` | TEACHER | `modules/teacher-resources/api/resourcesService.ts` | Update a resource category |
| `DELETE` | `/v1/learning-support/resource-categories/{categoryId}` | TEACHER | `modules/teacher-resources/api/resourcesService.ts` | Delete a resource category |
| `GET` | `/v1/learning-support/resources/{resourceId}/history` | TEACHER | `modules/teacher-resources/api/resourcesService.ts` | Version history for a single resource |
| `GET` | `/v1/learning-support/sessions/{sessionId}/resources/history` | TEACHER | `modules/teacher-resources/api/resourcesService.ts` | All resource changes for a session |

### 2.9 Admin Health Endpoint

| Method | Path | Auth | Consumer | Notes |
|--------|------|------|----------|-------|
| `GET` | `/api/v1/admin/health` | ADMIN | `modules/admin-dashboard/api/healthService.ts`, `modules/admin-dashboard/components/PlatformHealthWidget.tsx` | Returns per-service health status with `{ services: [{ name, status, lastUpdated }], summary }` — must be added to backend |

### 2.9b Recording Service (`:8091`)

| Method | Path | Auth | Consumer | Notes |
|--------|------|------|----------|-------|
| `POST` | `/api/v1/stream/start` | TEACHER | `modules/teacher-live-monitoring/TeacherLiveMonitoring.tsx` | Start recording |
| `POST` | `/api/v1/stream/stop` | TEACHER | `modules/teacher-live-monitoring/TeacherLiveMonitoring.tsx` | Stop recording |
| `GET` | `/api/v1/recordings/{sessionId}/transcript` | TEACHER | `modules/teacher-transcript/api/transcriptService.ts` | Get full transcript segments |

### 2.9c Live Monitoring REST Endpoints (Polling Service compat)

| Method | Path | Auth | Consumer | Notes |
|--------|------|------|----------|-------|
| `GET` | `/v1/sessions/{id}/current` | TEACHER | `modules/teacher-live-monitoring/api/liveMonitoringService.ts` | Current question state |
| `GET` | `/v1/sessions/{id}/attendance` | TEACHER | `modules/teacher-live-monitoring/api/liveMonitoringService.ts` | Attendance snapshot |
| `GET` | `/v1/sessions/{id}/leaderboard` | TEACHER | `modules/teacher-live-monitoring/api/liveMonitoringService.ts` | Leaderboard snapshot |
| `POST` | `/v1/sessions/{id}/questions/{qId}/show` | TEACHER | `modules/teacher-live-monitoring/api/liveMonitoringService.ts` | Show question |
| `POST` | `/v1/sessions/{id}/questions/{qId}/close` | TEACHER | `modules/teacher-live-monitoring/api/liveMonitoringService.ts` | Close question |
| `POST` | `/v1/sessions/{id}/advance` | TEACHER | `modules/teacher-live-monitoring/api/liveMonitoringService.ts` | Advance to next question |

---

## 3. WebSocket Topic Registry

All subscriptions go through `core/websocket/`. The `useStompTopic` hook manages lifecycle.

| Topic | Emitter | Subscribers | Payload Type | Notes |
|-------|---------|------------|--------------|-------|
| `/user/{userId}/queue/notifications` | Notification Service | `core/layout/header/NotificationArea`, `core/websocket/eventDispatcher` → student notification bridge, `modules/teacher/hooks/useTeacherNotificationsBridge` | `NotificationEvent` | User-specific queue; one subscription per auth'd user |
| `/topic/poll/{quizId}` | RTC Service | `modules/student-live-session/hooks/useCurrentQuestion.ts`, `modules/teacher-live-monitoring/hooks/useLiveMonitoring.ts` | `PollStateEvent` | Broadcast topic per quiz; live poll state changes |
| `/topic/quiz/{quizId}/answers` | RTC Service | `modules/teacher-live-monitoring/components/ResponseDistributionWidget.tsx` | `AnswerCountEvent` | Live answer distribution (teacher only) |
| `/topic/quiz/{quizId}/teacher` | RTC Service | `modules/teacher-live-monitoring/hooks/useLiveMonitoringStats.ts` | `TeacherStatsEvent` | Teacher-specific stats (response dist, participation) |
| `/topic/quiz/{quizId}/leaderboard` | RTC Service | `modules/student-live-session/hooks/useLeaderboard.ts`, `modules/teacher-live-monitoring/hooks/useLiveMonitoringLeaderboard.ts` | `LeaderboardEvent` | Real-time leaderboard updates |
| `/topic/quiz/{quizId}/timer` | RTC Service | `modules/student-live-session/hooks/useSessionTimer.ts` | `TimerEvent` | Server-driven countdown sync |
| `/user/{userId}/queue/presence` | RTC Service | `core/layout/header/RealtimeStatusBadge` | `PresenceEvent` | WS connection status changes |
| `/topic/session/{sessionId}/transcript` | Recording Service | `modules/teacher-transcript/TeacherTranscript.tsx` | `TranscriptSegment` | Live transcription (teacher) — future enhancement |

### Topic Subscription Flow
```
Component uses useStompTopic(topic) on mount
  → subscriptionManager.subscribe(topic, callback)
    → client.ts sends SUBSCRIBE frame
      → Server pushes messages
        → eventDispatcher.dispatch(topic, payload)
          → callback invoked
Component unsubscribes on unmount
  → subscriptionManager.unsubscribe(topic)
```

---

## 4. Data Flow: REST Request Lifecycle

```
Component
  → Feature hook (useQuery/useMutation)
    → Feature API service (wraps core/api/client)
      → core/api/client.ts (Axios instance)
        → Interceptor: injects Bearer token from authStore
          → HTTP request to Gateway :8080
            → Gateway routes to target service
              → Service processes, returns typed response
        ← Interceptor: on 401 → single-flight refresh → retry
      ← Response mapped to typed DTO
    ← TanStack Query caches result
  ← Component re-renders with data
```

### Query Key Convention (from `core/state/queryKeys.ts`)
```ts
queryKeys: {
  auth: { me: ['auth', 'me'], session: ['auth', 'session'] },
  analytics: { student: (id) => ['analytics', 'student', id], classroom: (id) => ['analytics', 'classroom', id], ... },
  students: { home: ['students', 'home'], session: (id) => ['students', 'session', id] },
  sessions: { list: ['sessions', 'list'], detail: (id) => ['sessions', 'detail', id] },
  notifications: { list: ['notifications', 'list'] },
  liveSession: { currentPoll: (id) => ['live-session', id, 'current-poll'] },
  // + polling, realtime, resources, interventions, questions, reports, transcription
}
```

---

## 5. Data Flow: WebSocket Message Lifecycle

```
Backend service emits message to topic
  → STOMP broker fans out to subscribers
    → client.ts receives MESSAGE frame
      → subscriptionManager routes to registered callback
        → eventDispatcher dispatches typed event
          → Hook receives payload (e.g., PollStateEvent)
            → setQueryData updates TanStack Query cache
              → Component re-renders with live data
```

### WebSocket → TanStack Query Cache Integration
WebSocket updates use `queryClient.setQueryData()` to patch the cache without triggering a refetch. This avoids flashing skeletons during live sessions. Feature hooks own the mapping:

```ts
// Pattern used in student-live-session hooks:
useStompTopic(`/topic/poll/${quizId}`, (event: PollStateEvent) => {
  queryClient.setQueryData(queryKeys.liveSession.currentPoll(quizId), event.poll);
});
```

---

## 6. Error Response Contract

All services return a consistent error shape:

```ts
interface ErrorResponse {
  code: string;              // e.g., "TOKEN_EXPIRED", "QUIZ_NOT_FOUND"
  message: string;           // Human-readable (dev-facing; FE localizes per code)
  retryAfterSeconds?: number; // For 429 responses
  lockedUntil?: string;      // ISO date for account lockout
  field?: string;            // For 400 validation errors (which field)
  details?: unknown;         // Additional context
}
```

### Error-to-UI Mapping (from `common/helpers/error.ts`)

| Code Range | UI Treatment |
|------------|-------------|
| 2xx | Success → component renders data |
| 400 (validation) | Inline field error via `common/validation/integration/rhf.ts` |
| 401 | Interceptor → refresh → retry → on fail: authStore.clear() + redirect /login |
| 403 | `ErrorBanner variant="permission"` |
| 404 | Feature-specific `EmptyState` |
| 409 | Inline conflict banner |
| 423 | Locked-account dialog |
| 429 | `ErrorBanner variant="rate-limit" retryAfter={seconds}` |
| 5xx | `ErrorBanner variant="server" onRetry={refetch}` |
| Network error | `ErrorBanner variant="network"` |

---

## 7. Caching Strategy (per endpoint family)

| Data | staleTime | gcTime | Refetch on Focus | WS Updates |
|------|-----------|--------|------------------|------------|
| Auth `/me` | 5 min | 30 min | yes | no |
| Student dashboard home | 30 s | 5 min | yes | yes (participation metrics) |
| Student analytics | 30 s | 5 min | yes | no |
| Teacher classroom analytics | 30 s | 5 min | yes | no |
| Teacher student categories | 30 s | 5 min | yes | no |
| Teacher student roster | 30 s | 5 min | yes | no |
| Teacher student detail | 30 s | 5 min | yes | no |
| Teacher student summary | 30 s | 5 min | yes | no |
| Teacher student cohort history | 5 min | 30 min | no | no |
| Teacher distribution | 60 s | 5 min | yes | no |
| Teacher trends | 60 s | 5 min | no | no |
| Teacher cohort history | 5 min | 30 min | no | no |
| Leaderboard | 10 s | 5 min | no | yes (live WS) |
| Live session detail | 0 | 30 min | no | yes (primary via WS) |
| Current poll | 0 | 30 min | no | yes (primary via WS, `remainingSeconds` is authoritative) |
| Quiz list (teacher) | 30 s | 5 min | yes | no |
| Notifications history | 60 s | 5 min | yes | yes (new notifs via WS) |
| Learning Support notes (teacher) | 30 s | 5 min | yes | no |
| Learning Support discussions (teacher) | 30 s | 5 min | yes | no |
| Learning Support resources (teacher) | 30 s | 5 min | yes | no |
| Learning Support repeat (teacher) | 30 s | 5 min | yes | no |
| Acknowledgements | 30 s | 5 min | yes | no |
| Effectiveness | 5 min | 30 min | no | no |
| Resource list (teacher) | 30 s | 5 min | yes | no |
| Resource detail (teacher) | 30 s | 5 min | yes | no |
| Resource categories | 5 min | 30 min | no | no |
| Resource publish status | 30 s | 5 min | yes | no |
| Resource history (teacher) | 2 min | 10 min | no | no |
| Transcript segments (teacher) | 0 | 5 min | yes | no (future via WS) |
| Live session state (teacher) | 10 s | 5 min | yes | yes (primary via WS) |
| Live attendance (teacher) | 10 s | 5 min | yes | yes (primary via WS) |
| Live leaderboard (teacher) | 10 s | 5 min | yes | yes (primary via WS) |
| Admin platform health | 30 s | 5 min | yes | no |
| Reports | 5 min | 30 min | no | no |
| Question library list | 30 s | 5 min | yes | no |

---

## 8. API Client Configuration

| Property | Value |
|----------|-------|
| Base URL | Gateway URL (from env or `/api/v1`) |
| Default headers | `Content-Type: application/json` |
| Auth injection | Axios request interceptor reads `useAuthStore.getState().accessToken` → `Authorization: Bearer <token>` |
| 401 handling | Axios response interceptor → refreshScheduler (single-flight) → retry original request |
| Timeout | 30s (configurable per request) |
| Retry | TanStack Query: 2 retries, exponential backoff (1s → 2s) |
| Response type | JSON (default) |

---

## 9. WebSocket Client Configuration

| Property | Value |
|----------|-------|
| Connection URL | Gateway `/ws` endpoint (proxies to RTC Service `:8090`) |
| Protocol | STOMP 1.2 over WebSocket |
| Auth | JWT token sent in CONNECT frame header |
| Heartbeat | Client → Server: 10s, Server → Client: 10s |
| Reconnection | Exponential backoff with jitter (1s → 5s → 10s → 30s max) |
| Subscription dedup | subscriptionManager prevents duplicate subscriptions to same topic |
| Disconnect handling | All subscriptions cleared; components resubscribe on reconnect via lifecycle |
