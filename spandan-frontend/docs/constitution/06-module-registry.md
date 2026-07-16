# 06 — Module Registry

> **Question this answers:** *What modules exist, what files do they contain, what do they export, and what do they depend on?*

---

## 1. Module Inventory

| Module | Path | Type | Public API | Tests |
|--------|------|------|------------|-------|
| Authentication | `modules/authentication/` | Core (cross-role) | `index.ts` | 5 files |
| Student | `modules/student/` | Role workspace | `index.ts` | 3 files |
| Student Home | `modules/student-home/` | Feature | `index.ts` | 6 files |
| Student Notifications | `modules/student-notifications/` | Feature | `index.ts` | 0 |
| Student Profile | `modules/student-profile/` | Feature | `index.ts` | 0 |
| Teacher | `modules/teacher/` | Role workspace | `index.ts` | 0 |
| Teacher Dashboard | `modules/teacher-dashboard/` | Feature | `index.ts` | 8 |
| Teacher Sessions | `modules/teacher-sessions/` | Feature | `index.ts` | 5 |
| Teacher Analytics | `modules/teacher-analytics/` | Feature | `index.ts` | 0 |
| Teacher Students | `modules/teacher-students/` | Feature | `index.ts` | 6 |
| Teacher Question Generation | `modules/teacher-question-generation/` | Feature | `index.ts` | 0 |
| Teacher Transcript | `modules/teacher-transcript/` | Feature | `index.ts` | 0 |
| Teacher Live Monitoring | `modules/teacher-live-monitoring/` | Feature | `index.ts` | 0 |
| Teacher Interventions | `modules/teacher-interventions/` | Feature | `index.ts` | 9 |
| Teacher Resources | `modules/teacher-resources/` | Feature | `index.ts` | 12 |
| Teacher History | `modules/teacher-history/` | Feature | `index.ts` | 0 |
| Teacher Notifications | `modules/teacher-notifications/` | Feature | `index.ts` | 0 |
| Question Editor | `modules/question-editor/` | Feature | `index.ts` | 5 |
| Publish Quiz | `modules/publish-quiz/` | Feature | `index.ts` | 8 |
| Question Library | `modules/question-library/` | Feature | `index.ts` | 8 |
| Admin | `modules/admin/` | Role workspace | `index.ts` | 3 |
| Admin Dashboard | `modules/admin-dashboard/` | Feature | `index.ts` | 4 |
| Shared | `modules/shared/` | Cross-role pages | - | 0 |
| Notifications | `modules/notifications/` | API-only | - | 0 |

---

## 2. Authentication Module (`modules/authentication/`)

**Purpose:** Token lifecycle, session management, login/OTP/forgot-password views, route guards.

### File Map
```
authentication/
├── index.ts                    — barrel: store, types, endpoints, validation, api, hooks, guards, components, views
├── api.ts                      — singleton AuthService (login, logout, refresh, me)
├── AuthLayout.tsx              — shared layout wrapper for auth screens
├── context.md                  — architecture decisions
├── endpoints.ts                — endpoint path constants
├── refreshScheduler.ts         — single-flight token refresh
├── store.ts                    — Zustand authStore (accessToken, refreshToken, user, setSession, clear)
├── types.ts                    — LoginRequest, AuthResponse, User, TokenPair, etc.
├── validation.ts               — Zod schemas for login/OTP forms
├── api/
│   ├── index.ts                — barrel
│   ├── authService.ts          — Axios calls wrapping core/api/client
│   ├── mutations.ts            — TanStack Query mutations (login, logout, refresh)
│   └── queries.ts              — TanStack Query queries (profile, session)
├── components/
│   ├── OtpInput.tsx
│   ├── PasswordField.tsx
│   ├── RememberMeCheckbox.tsx
│   └── SessionExpiredDialog.tsx
├── hooks/
│   ├── useForgotPassword.ts
│   ├── useLogin.ts
│   ├── useLogout.ts
│   ├── useOtp.ts
│   ├── useProfile.ts
│   └── useSessionExpiry.ts
├── views/
│   ├── ForgotPasswordView.tsx
│   ├── LoginView.tsx
│   └── OtpView.tsx
└── __tests__/
    ├── guards.test.tsx
    ├── refreshScheduler.test.ts
    ├── store.test.ts
    ├── useLogin.test.tsx
    └── useSessionExpiry.test.tsx
```

### Dependencies
- `core/api/client` (via authService.ts)
- `core/state/queryClient` (TanStack Query)
- `core/providers/notificationProvider` (toast on session expiry)
- `common/validation/schemas/auth` (Zod schemas)
- `common/constants/routes` (redirect paths)
- `common/constants/storageKeys`

### Public API (via `index.ts`)
```ts
export { useAuthStore, type AuthState } from './store';
export { useLogin, useLogout, useOtp, useForgotPassword, useProfile, useSessionExpiry } from './hooks';
export { AuthLayout, OtpInput, PasswordField, RememberMeCheckbox, SessionExpiredDialog } from './components';
export { LoginView, ForgotPasswordView, OtpView } from './views';
export { AuthGuard, GuestGuard, RoleGuard, SessionGuard } from './route-guards'; // via routing/guards/
export { refreshScheduler } from './refreshScheduler';
export { authValidationSchemas } from './validation';
export type { LoginRequest, AuthResponse, User, TokenPair, SessionStatus } from './types';
```

---

## 3. Student Module (`modules/student/`)

**Purpose:** Student workspace root, shared student hooks, page routing.

### File Map
```
student/
├── index.ts                                — barrel
├── context.md                              — architecture decisions
├── StudentWorkspaceRoot.tsx                — workspace layout assembly
├── StudentWorkspaceErrorFallback.tsx       — error boundary fallback
├── api/
│   ├── index.ts
│   ├── analyticsService.ts                — REST calls to Analytics Service
│   └── queries.ts                         — TanStack Query definitions
├── hooks/
│   ├── useStudentNotificationsBridge.ts   — connects notification WS → student state
│   ├── useStudentPrefetch.ts              — prefetches dashboard data
│   └── useStudentSession.ts               — current session state
├── pages/
│   ├── Analytics.tsx                      — /student/analytics
│   ├── Home.tsx                           — /student/home (legacy, replaced by student-home)
│   ├── Leaderboard.tsx                    — /student/leaderboard
│   ├── LearningSupport.tsx               — /student/learning-support
│   ├── LiveSession.tsx                    — /student/live-session/:sessionId (placeholder, 17 lines)
│   ├── Notifications.tsx                  — /student/notifications
│   └── Profile.tsx                        — /student/profile
├── workspace/
│   └── index.ts                           — workspace nav configuration
└── __tests__/
    ├── useStudentNotificationsBridge.test.tsx
    ├── useStudentPrefetch.test.tsx
    └── useStudentSession.test.tsx
```

### Dependencies
- `modules/authentication` (authStore)
- `core/layout` (WorkspaceLayout)
- `core/routing` (route registry)
- `core/state` (queryClient, queryKeys)
- `core/websocket` (useStompTopic)
- `core/design-system` (components, data-display)
- `core/hooks` (utility hooks)
- `common/helpers` (date, number, string)
- `common/constants` (routes, endpoints)
- `common/permissions` (role checks)

### Public API (via `index.ts`)
```ts
export { StudentWorkspaceRoot } from './StudentWorkspaceRoot';
export { StudentWorkspaceErrorFallback } from './StudentWorkspaceErrorFallback';
export { useStudentSession, useStudentPrefetch, useStudentNotificationsBridge } from './hooks';
export { studentApiQueries } from './api/queries';
export { studentAnalyticsService } from './api/analyticsService';
```

---

## 4. Student Home Module (`modules/student-home/`) — Module 23

**Purpose:** Classroom engagement landing dashboard for the student workspace (`/student/home`).

### File Map
```
student-home/
├── context.md                    — architecture analysis (22 sections, widget strategy)
├── index.ts                      — barrel
├── StudentHome.tsx               — dashboard page composition (engagement focus)
├── components/
│   ├── DashboardSummary.tsx      — Today's Sessions summary card
│   ├── LiveSessionShortcut.tsx   — 1-tap join active session
│   ├── NotificationSummary.tsx   — unread notification count
│   ├── ParticipationSnapshot.tsx — live participation metrics
│   ├── RecentActivity.tsx        — recent classroom activity feed
│   ├── StatCard.tsx              — reusable stat display card
│   └── WelcomeBanner.tsx         — personalized greeting
├── utils/
│   └── relativeTime.ts           — relative time formatting helper
└── __tests__/                    — 6 test files (50 test cases)
```

### Dependencies
- `modules/student` (useStudentSession, useStudentPrefetch, useStudentNotificationsBridge)
- `modules/authentication` (authStore → user)
- `core/design-system` (Card, Button, Badge, Skeleton, EmptyState, ErrorBanner, Spinner, data-display components)
- `core/state` (queryKeys)
- `core/websocket` (useStompTopic for live participation data)
- `core/hooks` (useResponsive)
- `common/helpers` (date, number)
- `common/constants` (routes, endpoints)
- `common/localization` (useTranslate)

### Route
- **Path:** `/student/home`
- **Registration:** `routeRegistry.ts` — lazy import replaced from `@/modules/student/pages/Home` to `@/modules/student-home/StudentHome`
- **Guard:** `AuthGuard → RoleGuard(STUDENT)`

### Architecture Decisions (from context.md)
- Dashboard is engagement-focused, NOT an LMS dashboard
- Forbidden: homework, courses, continue learning, course completion, assignment widgets, LMS progress, study planner
- Widgets are composed, not framework-dictated
- Loading: skeleton per widget section
- Errors: ErrorBanner per widget (partial failure resilience)
- Empty: EmptyState per feature area with CTA
- States covered: loading, error, empty, empty-CTA, stale-data, live-update

---

## 5. Student Live Session Module (`modules/student-live-session/`) — Module 24

**Purpose:** Real-time classroom interaction experience (answer polls, view leaderboard, see participation).

### Status
Phase 1 (context.md) — **complete**. Phase 2 — **not started**.

### Planned File Map (from context.md)
```
student-live-session/
├── LiveSessionPage.tsx           — page composition
├── LiveSessionGuard.tsx          — session validation guard
├── components/
│   ├── ConnectionStatus.tsx      — WS connection indicator
│   ├── CountdownTimer.tsx        — server-authoritative timer
│   ├── LeaderboardPanel.tsx      — real-time leaderboard
│   ├── ProgressMetrics.tsx       — participation progress
│   ├── QuestionCard.tsx          — current question display
│   ├── QuestionFeedback.tsx      — post-answer feedback
│   ├── QuestionList.tsx          — session question list
│   ├── ResultsChart.tsx          — answer distribution chart
│   └── SessionHeader.tsx         — session metadata header
├── hooks/
│   ├── useCurrentQuestion.ts     — live question state
│   ├── useLeaderboard.ts         — leaderboard subscription
│   ├── useSessionConnection.ts   — WebSocket lifecycle
│   ├── useSessionTimer.ts        — server-authoritative countdown
│   ├── useSubmitAnswer.ts        — answer submission
│   └── useValidateSession.ts     — session validity check
├── utils/
│   ├── answerUtils.ts            — answer processing helpers
│   └── pollUtils.ts              — poll state helpers
├── api/
│   └── sessionService.ts         — REST calls
└── types/
    └── liveSession.ts            — DTOs mirroring backend
```

### Architecture Decisions (from context.md)
- Backend-authoritative data only — no client-side evaluation, no inferred participation
- Forbidden: active/inactive participation, improvement over time, multiple ranking systems, AI recommendations/interventions
- Timer: server-authoritative via `CurrentPollResponse.remainingSeconds`
- Layout: bare/minimal layout (not workspace sidebar) — decision D-16
- WebSocket: STOMP topics via `core/websocket/`
- Error recovery: reconnection backoff, session revalidation
- Loading: skeleton for initial load, inline spinners for updates
- Backend contracts mapped across 6 services (Polling, RTC, Response, Analytics, Auth, Notification)

### Route
- **Path:** `/student/live-session/:sessionId`
- **Registration:** `routeRegistry.ts` — currently points to `@/modules/student/pages/LiveSession` (placeholder)
- **Guard:** AuthGuard → RoleGuard(STUDENT) → LiveSessionGuard

---

## 6. Teacher Module (`modules/teacher/`)

**Purpose:** Teacher workspace root, shared teacher hooks, page routing, workspace initialization.

### File Map
```
teacher/
├── index.ts                                — barrel: workspace root, hooks
├── context.md                              — architecture decisions
├── TeacherWorkspaceRoot.tsx                — workspace composition (bridge + prefetch + error boundary)
├── TeacherWorkspaceErrorFallback.tsx       — workspace-level error boundary fallback
├── api/
│   ├── index.ts
│   ├── mutations.ts
│   ├── queries.ts
│   └── sessionsService.ts
├── hooks/
│   ├── useTeacherNotificationsBridge.ts   — STOMP subscription → invalidates notification cache
│   ├── useTeacherPrefetch.ts              — prefetches sessions + unread count on workspace mount
│   └── useTeacherSession.ts               — typed facade: userId, role, currentPath, isLiveSessionActive
├── pages/
│   ├── Analytics.tsx                      — re-export from teacher-analytics
│   ├── Dashboard.tsx                      — re-export from teacher-dashboard
│   ├── Interventions.tsx                  — re-export from teacher-interventions
│   ├── LiveMonitoring.tsx                 — re-export from teacher-live-monitoring
│   ├── Notifications.tsx                  — placeholder (no teacher-notifications module)
│   ├── QuestionGeneration.tsx             — re-export from teacher-question-generation
│   ├── Resources.tsx                      — re-export from teacher-resources
│   ├── ResourcesHistory.tsx               — re-export from teacher-resources
│   ├── SessionDetail.tsx                  — re-export from teacher-sessions
│   ├── Sessions.tsx                       — re-export from teacher-sessions
│   ├── Students.tsx                       — re-export from teacher-students
│   └── Transcript.tsx                     — re-export from teacher-transcript
├── workspace/
│   └── index.ts                            — re-exports TeacherWorkspaceRoot as TeacherWorkspace
└── __tests__/
    └── (planned: 3 test files)
```

### Dependencies
- `modules/authentication` (authStore)
- `core/layout`, `core/routing`, `core/state`, `core/websocket`
- `core/design-system`, `core/hooks`
- `common/helpers`, `common/constants`, `common/permissions`
- `modules/notifications` (query keys, notificationsService for prefetch)

### Public API (via `index.ts`)
```ts
export { TeacherWorkspaceRoot } from './TeacherWorkspaceRoot';
export { TeacherWorkspaceErrorFallback } from './TeacherWorkspaceErrorFallback';
export { useTeacherSession, useTeacherPrefetch, useTeacherNotificationsBridge } from './hooks';
```

---

## 6c. Teacher Sessions Module (`modules/teacher-sessions/`) — Module 32

**Purpose:** Teacher sessions management — list, detail, create, start/end lifecycle, session history and status views.

### File Map
```
teacher-sessions/
├── context.md                    — architecture analysis
├── index.ts                      — barrel
├── TeacherSessions.tsx           — sessions list page with pagination, create dialog, start/end
├── TeacherSessionDetail.tsx      — session detail page with metadata, actions, status
├── components/
│   ├── CreateSessionDialog.tsx   — modal form to create a new session
│   ├── SessionRow.tsx            — card row for a single session with status + actions
│   ├── SessionStatusBadge.tsx    — reusable status badge (draft/scheduled/live/ended)
│   └── SessionTimeline.tsx       — session metadata display
├── hooks/
│   └── useSessionActions.ts      — start/end mutation wrapper
└── __tests__/                    — (planned: 5 test files)
```

### Dependencies
- `modules/teacher` (useSessionsList, useSessionDetail, useStartSessionMutation, useEndSessionMutation, useCreateSessionMutation)
- `modules/authentication` (useAuthStore)
- `core/design-system` (Card, Button, Badge, Modal, Input, Skeleton, EmptyState, ErrorBanner, Pagination)
- `core/routing` (useTypedParams)
- `core/utils` (parseIsoDate, formatDate)
- `common/constants` (routes)
- `common/localization` (useTranslate)

### Route
- **Path:** `/teacher/sessions`
- **Registration:** `routeRegistry.ts` — lazy import from `@/modules/teacher-sessions/TeacherSessions`
- **Guard:** `AuthGuard → RoleGuard(TEACHER)`

- **Path:** `/teacher/sessions/:sessionId`
- **Registration:** `routeRegistry.ts` — lazy import from `@/modules/teacher-sessions/TeacherSessionDetail`
- **Guard:** `AuthGuard → RoleGuard(TEACHER)`

---

## 6d. Teacher Analytics Module (`modules/teacher-analytics/`) — Module 33

**Purpose:** Teacher analytics workspace — classroom-level analytics, session accuracy/participation charts, student categorization, trend visualization, cohort history.

### File Map
```
teacher-analytics/
├── context.md                    — architecture analysis
├── index.ts                      — barrel
├── TeacherAnalytics.tsx          — page composition (summary cards, charts, table, trends, cohort)
├── api/
│   ├── types.ts                  — DTOs: ClassroomAnalyticsDTO, SessionAnalyticsDTO, StudentCategoryDTO, DistributionDTO, TrendDTO, CohortHistoryDTO
│   ├── analyticsService.ts       — REST calls to Analytics Service (classroom, students, distribution, trends, cohortHistory)
│   └── queries.ts               — TanStack Query hooks (useClassroomAnalytics, useStudentCategories, useDistribution, useTrends, useCohortHistory)
├── components/
│   ├── SessionAnalyticsSummary.tsx        — MetricCard row: total students, avg accuracy, avg participation
│   ├── AccuracyChart.tsx                  — BarChart: accuracy per session
│   ├── ParticipationChart.tsx             — BarChart: participation per session
│   ├── AccuracyDistributionChart.tsx      — BarChart: accuracy distribution bins
│   ├── ParticipationDistributionChart.tsx — BarChart: participation distribution bins
│   ├── StudentCategorizationTable.tsx     — Filterable table with accuracy/participation badges
│   ├── TrendChart.tsx                     — LineChart: accuracy + participation over time
│   ├── CohortHistoryCard.tsx              — Joined/removed stat display
│   └── CategoryFilterBar.tsx              — Accuracy + participation category dropdowns
├── hooks/
│   └── useAnalyticsFilters.ts     — Debounced filter state management
└── __tests__/                    — (planned: 11 test files)
```

### Dependencies
- `modules/teacher` (useTeacherSession)
- `modules/authentication` (authStore)
- `core/design-system` (MetricCard, Card, Badge, Skeleton, EmptyState, Select)
- `core/routing` (route registry)
- `core/state` (queryKeys)
- `core/utils` (parseIsoDate, formatDate)
- `recharts` (BarChart, LineChart, ResponsiveContainer)

### Route
- **Path:** `/teacher/analytics`
- **Registration:** `routeRegistry.ts` — lazy import from `@/modules/teacher-analytics/TeacherAnalytics` (replaced `@/modules/teacher/pages/Analytics`)
- **Guard:** `AuthGuard → RoleGuard(TEACHER, ADMIN)`

### Architecture Decisions (from context.md)
- Recharts for charting (already installed, no new deps)
- Backend-authoritative only — no client-side calculations, AI recommendations, risk prediction, or weak-concept inference
- Student categorization uses backend-provided accuracyCategory/participationCategory bins; frontend only filters
- Charts use React.memo + ResponsiveContainer for performance
- Filters use debounced state via useAnalyticsFilters hook
- Session analytics summary from ClassroomAnalyticsDTO; sub-resource endpoints show EmptyState if unavailable
- staleTime: 30s for classroom/students, 60s for distribution/trends, 5min for cohort history

---

## 6b. Teacher Dashboard Module (`modules/teacher-dashboard/`) — Module 31

**Purpose:** Teacher workspace landing dashboard (`/teacher/home`) with 7 widgets: welcome banner, summary stats, active session, recent activity, upcoming reviews, notifications, quick actions.

### File Map
```
teacher-dashboard/
├── context.md                    — architecture analysis
├── index.ts                      — barrel
├── TeacherDashboard.tsx          — dashboard page composition
├── components/
│   ├── DashboardSummary.tsx      — 3 StatCards (active/upcoming/today sessions)
│   ├── ActiveSessionSummary.tsx  — live session card + CTA
│   ├── RecentClassroomActivity.tsx — notifications-as-activity timeline
│   ├── PendingReviewSummary.tsx  — placeholder (no backend endpoint)
│   ├── NotificationSummary.tsx   — unread badge + latest 3
│   ├── QuickActionShortcuts.tsx  — 4 action buttons
│   └── StatCard.tsx              — reusable stat display card (loading/error/empty states)
├── utils/
│   └── relativeTime.ts           — relative time formatting helper
└── __tests__/                    — (planned)
```

### Dependencies
- `modules/teacher` (useTeacherSession)
- `modules/authentication` (authStore → user)
- `modules/notifications` (useNotificationsList, useUnreadCount, useMarkRead)
- `core/design-system` (Card, Button, Badge, Skeleton, EmptyState, ErrorBanner, data-display)
- `core/state` (queryKeys)
- `core/hooks` (useResponsive)
- `common/helpers` (date)
- `common/constants` (routes)
- `common/localization` (useTranslate)

### Route
- **Path:** `/teacher/home`
- **Registration:** `routeRegistry.ts` — lazy import from `@/modules/teacher-dashboard/TeacherDashboard`
- **Guard:** `AuthGuard → RoleGuard(TEACHER)`

---

## 6e. Teacher Question Generation Module (`modules/teacher-question-generation/`) — Module 35

**Purpose:** AI-assisted question generation from session transcripts — three-state UI (form → polling → results), local draft editing, save/regenerate/delete lifecycle.

### File Map
```
teacher-question-generation/
├── context.md                    — architecture analysis
├── index.ts                      — barrel
├── TeacherQuestionGeneration.tsx — page composition (3-state machine: form → generating → results)
├── api/
│   ├── types.ts                  — DTOs: GenerateRequest, GeneratedQuestionDTO, QuestionSetDTO, StatusResponse, etc.
│   ├── questionGenerationService.ts — REST calls to QGS (:8086) — 6 endpoints
│   ├── queries.ts                — TanStack Query hooks (useQuestionGenerationSet, useQuestionGenerationStatus)
│   └── mutations.ts              — TanStack Query mutations (generate, save, regenerate, delete)
├── hooks/
│   ├── useGenerationPoll.ts      — status polling wrapper (5s interval via refetchInterval)
│   └── useLocalDrafts.ts         — React state for in-memory draft edits
├── components/
│   ├── GenerationForm.tsx        — session/transcript ID inputs
│   ├── GenerationStatusCard.tsx  — polling progress display
│   ├── QuestionPreviewCard.tsx   — single question card with difficulty/type badges
│   ├── QuestionList.tsx          — list of question cards
│   ├── QuestionEditDialog.tsx    — modal for local draft editing (question text, correct answer)
│   └── GenerationActions.tsx     — save/regenerate/delete action buttons
└── __tests__/                    — (planned)
```

### Dependencies
- `core/api` (client, errors, queryKeys)
- `core/design-system` (Card, Button, Badge, Modal, Spinner, EmptyState, ErrorBanner)
- `core/routing` (route registry lazy import)
- `modules/authentication` (authStore — via teacher workspace guard)
- `@tanstack/react-query`

### Route
- **Path:** `/teacher/question-generation`
- **Registration:** `routeRegistry.ts` — lazy import from `@/modules/teacher-question-generation/TeacherQuestionGeneration` (replaced `@/modules/teacher/pages/QuestionGeneration`)
- **Guard:** `AuthGuard → RoleGuard(TEACHER, ADMIN)`

### Architecture Decisions (from context.md)
- Three-state page: form (initial), generating (polling with spinner), results (questions + actions)
- Polling: `refetchInterval: 5000` until status === `GENERATED` or `FAILED`
- Local drafts stored in React state only — never persisted to backend
- Forbidden features: Bloom's Taxonomy tagging, difficulty selection, approval/publishing, frontend AI
- Zero new npm dependencies — reuse Card, Button, Badge, Modal, Spinner, EmptyState, ErrorBanner
- Backend compatibility verified against QGS controller source — 6 TEACHER-gated endpoints

---

## 6f. Teacher Interventions Module (`modules/teacher-interventions/`) — Module 38

**Purpose:** Create, manage, publish, and evaluate learning interventions for ended sessions — notes, discussions, resources, repeat sessions, student acknowledgement view, effectiveness metrics.

### File Map
```
teacher-interventions/
├── context.md                    — architecture analysis
├── index.ts                      — barrel
├── TeacherInterventions.tsx      — page composition (session selector → tabs → publish bar → acknowledgements → effectiveness)
├── api/
│   ├── types.ts                  — DTOs: CreateNoteRequest, CreateDiscussionRequest, CreateResourceRequest, CreateRepeatSessionRequest, PublishRequest, AcknowledgementSummaryDTO, InterventionEffectivenessDTO, TeacherNoteDTO, DiscussionDTO, ResourceDTO, RepeatSessionDTO
│   ├── interventionsService.ts   — REST calls (17 functions: CRUD + publish + acknowledgements + effectiveness)
│   └── queries.ts                — TanStack Query hooks + mutations (17 hooks)
├── hooks/
│   └── useInterventionSession.ts — URL search param state for active sessionId
├── components/
│   ├── SessionSelector.tsx       — dropdown of ended sessions
│   ├── InterventionTabs.tsx      — tab container (Notes/Discussions/Resources/Repeat)
│   ├── NotesTab.tsx              — note CRUD with form + list
│   ├── DiscussionsTab.tsx        — discussion CRUD with form + list
│   ├── ResourcesTab.tsx          — resource create/delete with URL entry
│   ├── RepeatTab.tsx             — repeat session create/edit/cancel
│   ├── PublishBar.tsx            — publish button with status banner
│   ├── AcknowledgementsPanel.tsx — aggregated student acknowledgement counts per option
│   ├── EffectivenessPanel.tsx    — backend-computed effectiveness metrics display
│   └── InterventionEmptyState.tsx — empty state for no session selected
└── __tests__/
    ├── TeacherInterventions.test.tsx
    ├── NotesTab.test.tsx
    ├── DiscussionsTab.test.tsx
    ├── ResourcesTab.test.tsx
    ├── RepeatTab.test.tsx
    ├── PublishBar.test.tsx
    ├── AcknowledgementsPanel.test.tsx
    ├── EffectivenessPanel.test.tsx
    └── interventionsService.test.ts
```

### Dependencies
- `modules/teacher` (useSessionsList for ended sessions dropdown)
- `modules/authentication` (authStore — via teacher workspace guard)
- `core/api` (client, errors)
- `core/state` (queryKeys, queryClient)
- `core/design-system` (Card, Button, Input, Select, Tabs, Badge, StatusBadge, Skeleton, EmptyState, ErrorBanner, Spinner)
- `core/design-system/data-display` (status components)
- `@tanstack/react-query`

### Route
- **Path:** `/teacher/interventions`
- **Registration:** `routeRegistry.ts` — lazy import from `@/modules/teacher-interventions/TeacherInterventions` (replaced `@/modules/teacher/pages/Interventions`)
- **Guard:** `AuthGuard → RoleGuard(TEACHER, ADMIN)`

### Architecture Decisions (from context.md)
- Session required: page requires selecting an ended session via SessionSelector
- Tab-based layout: Notes, Discussions, Resources, Repeat Session tabs
- Draft → Published state machine: publish is explicit bulk action per session
- Student acknowledgement is structured-selection only (no free-text): REPEAT_SESSION_REQUIRED, NOTES_ARE_SUFFICIENT, RESOURCES_ARE_SUFFICIENT, NO_FURTHER_HELP_NEEDED
- Effectiveness is backend-authoritative only — no frontend calculation
- Zero new npm dependencies; reuses existing design system primitives
- Forbidden: AI recommendations, weak topic detection, auto-publishing, transcript inference

---

## 6g. Teacher Resources Module (`modules/teacher-resources/`) — Module 39

**Purpose:** Standalone resource management platform — create, edit, delete, publish/unpublish resources for ended sessions, with category management and version history.

### File Map
```
teacher-resources/
├── context.md                    — architecture analysis
├── index.ts                      — barrel
├── TeacherResources.tsx          — page composition (session selector → filters → grid → CRUD dialogs → publish bar)
├── TeacherResourcesHistory.tsx   — history page with per-session version log
├── types.ts                      — DTOs: ResourceDTO, CreateResourceRequest, UpdateResourceRequest, ResourceCategoryDTO, ResourceVersionDTO, ResourcePublishStatusDTO, ResourceFilters
├── api/
│   ├── resourcesService.ts       — REST calls (16 functions: list, get, create, update, delete, publish/unpublish single/bulk, categories CRUD, history)
│   └── queries.ts                — TanStack Query hooks + mutations (17 hooks)
├── hooks/
│   ├── useResourceFilters.ts     — debounced search, category/type/publishStatus filters with reset
│   └── useResourceSession.ts     — session selector state via useSessionsList
├── components/
│   ├── SessionSelector.tsx       — dropdown of sessions with loading state
│   ├── ResourceSearchBar.tsx     — search input with search icon
│   ├── ResourceCard.tsx          — card with type icon, badges, status, actions
│   ├── ResourceGrid.tsx          — responsive grid (1/2/3 columns)
│   ├── ResourceEmptyState.tsx    — contextual empty states
│   ├── CategoryFilter.tsx        — chip row for category selection
│   ├── CategoryManager.tsx       — modal for category CRUD
│   ├── CreateResourceDialog.tsx  — dialog form (title, description, type, URL, category)
│   ├── EditResourceDialog.tsx    — dialog form for editing resource
│   ├── DeleteResourceDialog.tsx  — confirmation dialog for deletion
│   ├── PublishBar.tsx            — bulk publish/unpublish with status summary
│   ├── HistoryList.tsx           — version history list container
│   └── HistoryItem.tsx           — single history entry with change type badge
└── __tests__/
    ├── TeacherResources.test.tsx
    ├── TeacherResourcesHistory.test.tsx
    ├── ResourceCard.test.tsx
    ├── CreateResourceDialog.test.tsx
    ├── EditResourceDialog.test.tsx
    ├── DeleteResourceDialog.test.tsx
    ├── CategoryFilter.test.tsx
    ├── CategoryManager.test.tsx
    ├── PublishBar.test.tsx
    ├── ResourceSearchBar.test.tsx
    ├── HistoryList.test.tsx
    └── resourcesService.test.ts
```

### Dependencies
- `modules/teacher` (useSessionsList for session dropdown)
- `modules/authentication` (indirect via teacher workspace guard)
- `modules/student-learning-support` (shared ResourceDTO base type)
- `core/api` (client, errors)
- `core/state` (queryKeys, queryClient)
- `core/design-system` (Card, Button, Input, Textarea, Select, Dialog, AlertDialog, Badge, StatusBadge, Skeleton, EmptyState, ErrorBanner, Toast, Form, Pagination)
- `@tanstack/react-query`

### Route
- **Path:** `/teacher/resources` + `/teacher/resources/history`
- **Registration:** `routeRegistry.ts` — lazy import from `@/modules/teacher-resources/TeacherResources` and `@/modules/teacher-resources/TeacherResourcesHistory` (replaced `@/modules/teacher/pages/Resources` and `@/modules/teacher/pages/ResourcesHistory`)
- **Guard:** `AuthGuard → RoleGuard(TEACHER, ADMIN)`

### Architecture Decisions (from context.md)
- Standalone module (not part of teacher-interventions) — two pages: Resources + History
- Session-scoped: SessionSelector dropdown → selects ended session → shows that session's resources
- Draft → Published state machine: publish/unpublish single or bulk per session
- Category management: CRUD via CategoryManager dialog
- History page shows version log filtered by session
- ResourceDTO reused from student-learning-support with publishStatus + categoryId added
- Query keys registered under `queryKeys.learningSupport.teacherResources.*` sub-namespace
- Zero new npm dependencies; reuses existing design system primitives

---

## 6h. Teacher Transcript Module (`modules/teacher-transcript/`) — Module 36

**Purpose:** View and search session transcripts — session selection, segmented display with speaker labels and timestamps, client-side search, generate questions from transcript.

### File Map
```
teacher-transcript/
├── context.md                    — architecture analysis
├── index.ts                      — barrel
├── TeacherTranscript.tsx         — page composition (session select, viewer, search, actions)
├── api/
│   ├── types.ts                  — DTOs: TranscriptDTO, TranscriptSegmentDTO, TranscriptSearchMatch, GenerateQuestionsRequest
│   ├── transcriptService.ts      — REST calls to Recording Service (`GET /transcript`) + QGS + LSS
│   ├── queries.ts                — TanStack Query hooks (useTranscript)
│   └── mutations.ts              — TanStack Query mutations (useGenerateQuestionsFromTranscript, useGenerateResourcesFromTranscript)
├── hooks/
│   ├── useTranscriptSearch.ts    — client-side search with debounce and highlight
│   ├── useCopyTranscript.ts      — clipboard copy utility
│   ├── useTimestampFormat.ts     — milliseconds to mm:ss/hh:mm:ss formatter
│   └── useSpeakerColor.ts        — deterministic color per speaker label
└── components/
    ├── TranscriptSessionSelect.tsx — session dropdown + view button
    ├── TranscriptViewer.tsx       — segments list container with grouping
    ├── TranscriptSegment.tsx      — single segment display (timestamp, speaker, text)
    ├── TranscriptSearch.tsx       — search input with debounce
    └── TranscriptToolbar.tsx      — action buttons (generate questions, copy)
```

### Dependencies
- `modules/teacher` (useSessionsList for session dropdown)
- `modules/authentication` (indirect via teacher workspace guard)
- `core/api` (client, errors)
- `core/state` (queryKeys, queryClient)
- `core/design-system` (Card, Button, Badge, Spinner, Skeleton, EmptyState, ErrorBanner, Toast, Input, Select)
- `@tanstack/react-query`

### Route
- **Path:** `/teacher/transcript`
- **Registration:** `routeRegistry.ts` — lazy import from `@/modules/teacher-transcript/TeacherTranscript` (replaced `@/modules/teacher/pages/Transcript`)
- **Guard:** `AuthGuard → RoleGuard(TEACHER, ADMIN)`

### Architecture Decisions (from context.md)
- REST-only for v1 (no live WebSocket transcription)
- Client-side search for small-to-medium transcripts
- Four-state page: session select → loading → viewer → action results
- Actions: "Generate Questions" delegates to QGS; "Copy All" is client-side
- Zero new npm dependencies; reuses existing design system primitives

---

## 6i. Teacher Live Monitoring Module (`modules/teacher-live-monitoring/`) — Module 37

**Purpose:** Real-time teacher dashboard for live sessions — attendance, response distribution, participation metrics, leaderboard, question control.

### File Map
```
teacher-live-monitoring/
├── context.md                    — architecture analysis
├── index.ts                      — barrel
├── TeacherLiveMonitoring.tsx      — page composition (widgets)
├── api/
│   ├── liveMonitoringService.ts  — REST calls (6 functions: session state, attendance, leaderboard, show/close/advance question)
│   ├── queries.ts                — TanStack Query hooks (useLiveSessionState, useAttendanceSnapshot, useLeaderboardSnapshot)
│   └── mutations.ts              — TanStack Query mutations (useShowQuestion, useCloseQuestion, useAdvanceQuestion)
├── hooks/
│   ├── useLiveMonitoring.ts      — orchestrates WS + REST
│   ├── useLiveMonitoringAttendance.ts — attendance events
│   ├── useLiveMonitoringLeaderboard.ts — leaderboard events
│   └── useQuestionControl.ts     — question control REST mutations
└── components/
    ├── AttendanceWidget.tsx       — connected/disconnected count
    ├── ConnectionBanner.tsx       — WS connection state indicator
    ├── LeaderboardWidget.tsx      — live ranking table
    ├── LiveMonitoringEmptyState.tsx — no session selected state
    ├── LiveMonitoringHeader.tsx   — session title, status, connection
    ├── ParticipationWidget.tsx    — who answered / pending
    ├── QuestionControlBar.tsx     — show/close/advance buttons (role-gated)
    └── ResponseDistributionWidget.tsx — answer distribution display
```

### Dependencies
- `modules/teacher` (useTeacherSession for activeSessionId)
- `modules/authentication` (indirect via teacher workspace guard)
- `core/api` (client, errors)
- `core/state` (queryKeys, queryClient)
- `core/websocket` (useStompTopic for realtime subscriptions)
- `core/design-system` (Card, Button, Badge, Spinner, Skeleton, EmptyState, ErrorBanner, data-display)
- `@tanstack/react-query`

### Route
- **Path:** `/teacher/live-monitoring` (+ child `/teacher/live-monitoring/:sessionId`)
- **Registration:** `routeRegistry.ts` — lazy import from `@/modules/teacher-live-monitoring/TeacherLiveMonitoring` (replaced `@/modules/teacher/pages/LiveMonitoring`)
- **Guard:** `AuthGuard → RoleGuard(TEACHER, ADMIN)`

### Architecture Decisions (from context.md)
- Realtime-first: WebSocket primary, REST fallback for initial snapshot + reconnect sync
- Widget composition: each widget owns its data subscription; no shared state
- Question Control role-gated: ADMIN fully enabled; TEACHER read-only/disabled
- WS subscriptions tied to sessionId lifecycle; ref-counted via useStompTopic
- Zero new npm dependencies; reuses existing design system primitives

---

## 6j. Teacher Notifications Module (`modules/teacher-notifications/`) — Module 41

**Purpose:** Centralized notification hub for teachers — infinite-scroll list, category/sort/search filters, detail view, delete, mark-read, and deep-link navigation to related resources.

### File Map
```
teacher-notifications/
├── context.md                    — architecture analysis
├── index.ts                      — barrel
├── TeacherNotifications.tsx       — page composition (search, filter, sort, list, detail)
├── types.ts                      — TeacherNotificationDTO, NotificationCategory, NotificationPriority, SortMode, FilterKind
├── hooks/
│   ├── useNotificationsInfinite.ts — infinite scroll via useInfiniteQuery
│   └── useNotificationDelete.ts   — delete mutation with optimistic removal
├── utils/
│   ├── relativeTime.ts           — relative time formatting helpers
│   └── deepLink.ts               — notification path resolution
├── components/
│   ├── Skeleton.tsx              — loading skeleton
│   ├── Empty.tsx                 — empty state (search/no-notifications)
│   ├── Actions.tsx               — mark-all-read + delete-all actions
│   ├── Search.tsx                — search input
│   ├── Sort.tsx                  — sort mode selector
│   ├── Filter.tsx                — category filter chips
│   ├── Item.tsx                  — single notification row
│   ├── Detail.tsx                — full notification detail view
│   ├── List.tsx                  — paginated notification list container
│   └── PageHeader.tsx            — header with unread count badge
└── __tests__/                    — (planned)
```

### Dependencies
- `modules/notifications` (notificationsService, useUnreadCount, useMarkReadMutation, useMarkAllReadMutation, queryKeys)
- `modules/authentication` (indirect via teacher workspace guard)
- `core/api` (client, errors, queryKeys)
- `core/design-system` (IconButton, Button, Badge, Select, Input, InputGroup, InputLeftElement, HStack, VStack, Box, Container, Wrap, Heading, Text, Skeleton, SkeletonText, Spinner, Divider)
- `core/routing` (route registry lazy import)
- `@tanstack/react-query`
- `react-icons/fi` (Feather icons)
- `react-router-dom` (useNavigate)

### Route
- **Path:** `/teacher/notifications`
- **Registration:** `routeRegistry.ts` — lazy import from `@/modules/teacher-notifications/TeacherNotifications` (replaced `@/modules/teacher/pages/Notifications`)
- **Guard:** `AuthGuard → RoleGuard(TEACHER, ADMIN)`

### Architecture Decisions (from context.md)
- Infinite scroll via cursor-based pagination using `useInfiniteQuery` (D-1)
- Category, priority, and action metadata as extended DTO fields (D-2)
- Centralized source: API is the single source of truth for unread state (D-3)
- Local search + sort + filter for the current loaded set (D-4)
- Delete optimistic removal with rollback (D-5)
- Detail view in-page (not a separate route, modal, or slide-out) (D-6)
- Notification path resolution via `deeplink.ts` (D-7)
- Reuses existing notification queries/mutations (D-8)
- TeacherNotificationDTO extends NotificationDTO (D-9)
- Teacher-only (no shared NotificationArea or admin reuse) (D-10)
- routeRegistry entry already points to /teacher/notifications (D-11)
- WorkspaceNavRegistry entry already exists (D-12)
- refetchInterval: 60s for cache freshness (D-13)
- Zero new npm dependencies (D-14)

## 7. Admin Module (`modules/admin/`)

**Purpose:** Admin workspace — question authoring, publishing, platform management.

### File Map
```
admin/
├── index.ts                                — barrel: workspace root, hooks
├── context.md                              — architecture decisions
├── AdminWorkspaceRoot.tsx                  — workspace composition (bridge + prefetch + error boundary)
├── AdminWorkspaceErrorFallback.tsx         — workspace-level error boundary fallback
├── api/
│   ├── index.ts                            — barrel
│   ├── analyticsService.ts                — REST calls to Analytics Service
│   ├── queries.ts                         — TanStack Query definitions (platformMetrics)
│   └── mutations.ts                       — (currently empty — review mutations removed)
├── hooks/
│   ├── useAdminNotificationsBridge.ts     — connects notification WS → admin state
│   ├── useAdminPrefetch.ts                — prefetches dashboard data
│   └── useAdminSession.ts                 — current session state
├── pages/
│   ├── Dashboard.tsx                      — re-export from admin-dashboard (placeholder)
│   ├── EvaluationProfiles.tsx             — placeholder
│   ├── LiveControl.tsx                    — placeholder
│   ├── Notifications.tsx                  — placeholder
│   ├── Publish.tsx                        — placeholder
│   ├── QuestionEditor.tsx                 — placeholder
│   ├── QuestionLibrary.tsx                — placeholder
│   ├── ReviewDetail.tsx                   — (removed — no admin review workflow)
│   └── ReviewQueue.tsx                    — (removed — no admin review workflow)
├── workspace/
│   └── index.ts                           — re-exports AdminWorkspaceRoot as AdminWorkspace
└── __tests__/
    ├── useAdminSession.test.tsx
    ├── useAdminPrefetch.test.tsx
    └── useAdminNotificationsBridge.test.tsx
```

### Dependencies
- `modules/authentication` (authStore)
- `modules/notifications` (query keys, notificationsService for prefetch)
- `core/layout`, `core/routing`, `core/state`, `core/websocket`
- `core/design-system`, `core/hooks`
- `common/helpers`, `common/constants`, `common/permissions`

### Public API (via `index.ts`)
```ts
export { AdminWorkspaceRoot } from './AdminWorkspaceRoot';
export { AdminWorkspaceErrorFallback } from './AdminWorkspaceErrorFallback';
export { useAdminSession, useAdminPrefetch, useAdminNotificationsBridge } from './hooks';
```

---

---

## 7b. Admin Dashboard Module (`modules/admin-dashboard/`) — Module 43

**Purpose:** Admin workspace landing dashboard (`/admin/dashboard`) — Platform Health status and Active Sessions summary widgets.

### File Map
```
admin-dashboard/
├── context.md                    — architecture analysis
├── index.ts                      — barrel
├── AdminDashboard.tsx            — dashboard page composition (2 widgets in responsive grid)
├── api/
│   ├── index.ts                  — barrel
│   └── healthService.ts          — REST call for GET /v1/admin/health
├── hooks/
│   ├── index.ts                  — barrel
│   └── usePlatformHealth.ts      — TanStack Query for health data
├── components/
│   ├── PlatformHealthWidget.tsx  — per-service health status card
│   └── ActiveSessionsWidget.tsx  — live sessions summary card
└── __tests__/
    ├── AdminDashboard.test.tsx
    ├── PlatformHealthWidget.test.tsx
    ├── ActiveSessionsWidget.test.tsx
    └── usePlatformHealth.test.tsx
```

### Dependencies
- `modules/teacher` (useSessionsList for active sessions)
- `core/api` (client, errors, queryKeys)
- `core/design-system` (Card, Badge, Skeleton, EmptyState, ErrorBanner)
- `@tanstack/react-query`

### Route
- **Path:** `/admin/dashboard`
- **Registration:** `routeRegistry.ts` — lazy import from `@/modules/admin-dashboard/AdminDashboard` (replaced `@/modules/admin/pages/Dashboard`)
- **Guard:** `AuthGuard → RoleGuard(ADMIN)`

### Architecture Decisions (from context.md)
- Widget composition: PlatformHealthWidget + ActiveSessionsWidget with independent loading
- Platform Health calls dedicated backend endpoint `GET /v1/admin/health`
- Active Sessions reuses `useSessionsList` from teacher module with client-side `status === 'live'` filter
- Widget-level skeleton-first loading with per-widget error handling
- No new stores, providers, or npm dependencies
- Responsive layout: 2 columns (desktop), 1 column (mobile)

---

## 7c. Question Editor Module (`modules/question-editor/`) — Module 45

**Purpose:** Manual question creation form for teachers — create, edit, preview, validate, and publish questions (MCQ, True/False, Short Answer) without an approval workflow.

### File Map
```
question-editor/
├── CONTEXT.md                    — architecture analysis
├── index.ts                      — barrel
├── QuestionEditor.tsx            — page composition (form + preview + actions)
├── types.ts                      — DTOs: QuestionEditorFormValues, SavePayload, PublishPayload
├── validation.ts                 — Zod schema with superRefine per question type
├── api/
│   ├── index.ts                  — barrel
│   ├── questionEditorService.ts  — REST calls (save, publish)
│   └── mutations.ts              — TanStack Query mutations (save, publish)
├── components/
│   ├── EditorHeader.tsx          — title + save status badge + preview toggle + publish button
│   ├── QuestionTypeSelector.tsx  — type dropdown (MCQ/TF/SA)
│   ├── QuestionForm.tsx          — form fields wired to RHF
│   ├── QuestionPreview.tsx       — read-only preview card
│   └── MetadataPanel.tsx         — read-only ID + creation date display
└── __tests__/
    ├── QuestionEditor.test.tsx
    ├── QuestionForm.test.tsx
    ├── QuestionPreview.test.tsx
    ├── validation.test.ts
    └── questionEditorService.test.ts
```

### Dependencies
- `core/api` (client, errors, queryKeys)
- `core/design-system` (Card, Button, Badge, Input, ErrorBanner)
- `core/routing` (route registry lazy import)
- `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers`, `zod`
- `modules/teacher-question-generation` (QuestionType enum)
- `modules/admin/pages/QuestionEditor` (rewritten as re-export)

### Route
- **Path:** `/teacher/question-editor`
- **Registration:** `routeRegistry.ts` — lazy import from `@/modules/question-editor/QuestionEditor` (new route)
- **Guard:** `AuthGuard → RoleGuard(TEACHER)`

- **Path:** `/admin/question-editor`
- **Registration:** `routeRegistry.ts` — re-exports same component via admin placeholder
- **Guard:** `AuthGuard → RoleGuard(ADMIN)`

### Architecture Decisions (from CONTEXT.md)
- D-1: Route in teacher workspace (not admin); admin route becomes re-export
- D-2: Module at `modules/question-editor/` (peer to teacher-question-generation)
- D-3: React Hook Form with Zod validation
- D-4: Three question types: MCQ, TRUE_FALSE, SHORT_ANSWER
- D-5: Read-only preview using same form component in disabled mode
- D-6: Auto-validation on field change + explicit pre-publish check
- D-7: No approval workflow — teachers publish directly
- D-8: Local DTO mirrors GeneratedQuestionDTO minus generation fields
- D-9: Metadata (ID + creation date) from backend, read-only
- D-10: Auto-save on field blur (2s debounce), explicit publish
- D-11: Empty state = new question form (no library browser)
- D-12: Responsive layout (1-col mobile, 2-col desktop)
- D-13: Inline field errors + API error banner
- D-14: Zero new npm dependencies

---

## 8. Shared Module (`modules/shared/`)

**Purpose:** Pages accessible across roles (Settings, Help).

---

## 7d. Publish Quiz Module (`modules/publish-quiz/`) — Module 46

**Purpose:** Guided 5-step wizard for teachers to select questions from the library, choose a live session, arrange publication order, preview, and publish.

### File Map
```
publish-quiz/
├── index.ts                      — barrel
├── PublishWizard.tsx             — page composition (5-step wizard)
├── types.ts                      — DTOs: WizardState, WizardAction, QuestionLibraryItem, PublishQuestionsRequest/Response
├── api/
│   ├── index.ts                  — barrel
│   ├── questionLibraryService.ts — REST call for GET /v1/questions/library
│   ├── publishService.ts         — REST call for POST /v1/quiz/{sessionId}/questions
│   ├── queries.ts                — useQuestionsLibrary hook
│   └── mutations.ts              — usePublishQuestionsMutation hook
├── hooks/
│   └── useWizardState.ts         — useReducer-based wizard state (step, selection, order)
├── components/
│   ├── index.ts                  — barrel
│   ├── StepIndicator.tsx         — 5-step horizontal stepper
│   ├── QuestionSelector.tsx      — multi-select checkbox list with search
│   ├── SessionSelector.tsx       — radio card list for live/scheduled sessions
│   ├── QuestionOrderEditor.tsx   — drag-and-drop + up/down reorder
│   ├── PublicationPreview.tsx    — read-only preview of session + ordered questions
│   ├── PublishResult.tsx         — success/error/pending publish states
│   └── WizardNavigation.tsx      — back/next/publish buttons
└── __tests__/
    ├── useWizardState.test.ts
    ├── questionLibraryService.test.ts
    ├── publishService.test.ts
    ├── QuestionSelector.test.tsx
    ├── SessionSelector.test.tsx
    ├── QuestionOrderEditor.test.tsx
    ├── PublicationPreview.test.tsx
    └── PublishResult.test.tsx
```

### Dependencies
- `modules/teacher` (useSessionsList for session dropdown)
- `modules/teacher-question-generation` (QuestionType enum)
- `modules/authentication` (indirect via teacher workspace guard)
- `core/api` (client, errors, queryKeys)
- `core/design-system` (Card, Button, Badge, Spinner)
- `@tanstack/react-query`
- `lucide-react`

### Route
- **Path:** `/teacher/publish`
- **Registration:** `routeRegistry.ts` — lazy import from `@/modules/publish-quiz/PublishWizard`
- **Guard:** `AuthGuard → RoleGuard(TEACHER, ADMIN)`

- **Path:** `/admin/publish`
- **Registration:** `routeRegistry.ts` — re-exports same component via admin placeholder
- **Guard:** `AuthGuard → RoleGuard(ADMIN)`

### Architecture Decisions (from CONTEXT.md)
- D-1: 5-step wizard (Select → Session → Order → Preview → Result)
- D-2: Reuses existing useSessionsList from teacher module
- D-3: Zero new npm dependencies — native HTML5 Drag and Drop API
- D-4: No question editing — questions flow from Module 45
- D-5: Client-side search + filter for question library selection
- D-6: Drag-and-drop + up/down buttons for order arrangement
- D-7: Preview shows session + ordered question list (read-only)
- D-8: Publish calls POST /v1/quiz/{sessionId}/questions
- D-9: useReducer-based wizard state management
- D-10: Error states: per-step loading/error/empty + publish error with retry
- D-11: Accessibility: aria-labels, roles, stepper announces current step
- D-12: Responsive: step labels collapse on mobile
- D-13: Registry updates: routeRegistry, navRegistry, queryKeys, module-registry, api-registry
- D-14: Backend gap: two new endpoints required

## 7e. Question Library Module (`modules/question-library/`) — Module 48

**Purpose:** Browse, search, filter, and reuse published questions from the question library. Multi-select for bulk reuse, single-question delete with confirmation, and integration with Publish Wizard.

### File Map
```
question-library/
├── context.md                              — architecture analysis
├── index.ts                                — barrel
├── QuestionLibrary.tsx                      — page composition (search, filter, grid, pagination, select, delete)
├── types.ts                                — DeleteResponse
├── api/
│   ├── index.ts                            — barrel
│   ├── questionLibraryService.ts            — DELETE /v1/questions/library/{id}
│   └── mutations.ts                        — useDeleteQuestionMutation
├── hooks/
│   ├── useLibraryFilters.ts                — debounced search, questionType filter, date range, pagination
│   └── index.ts                            — barrel
├── components/
│   ├── index.ts                            — barrel
│   ├── LibrarySearchBar.tsx                — debounced search input
│   ├── LibraryFilterBar.tsx                — type checkboxes + date range
│   ├── QuestionCard.tsx                    — single card with checkbox, badge, actions
│   ├── QuestionGrid.tsx                    — responsive card grid (1/2/3 cols)
│   ├── ReuseButton.tsx                     — navigate to publish wizard with selection
│   ├── DeleteConfirmDialog.tsx             — confirmation dialog for delete
│   └── LibraryEmptyState.tsx               — contextual empty state
└── __tests__/                              — (planned: 6 test files)
```

### Dependencies
- `modules/publish-quiz` (useQuestionsLibrary, QuestionLibraryItem, questionLibraryService.list)
- `modules/teacher-question-generation` (QuestionType enum)
- `modules/authentication` (indirect via workspace guard)
- `core/api` (client, errors, queryKeys)
- `core/design-system` (Card, Button, Badge, Spinner, Skeleton, EmptyState, ErrorBanner, Input, Select, Dialog, Toast)
- `@tanstack/react-query`
- `lucide-react`

### Route
- **Path:** `/teacher/question-library`
- **Registration:** `routeRegistry.ts` — lazy import from `@/modules/question-library/QuestionLibrary` (new route)
- **Guard:** `AuthGuard → RoleGuard(TEACHER)`

- **Path:** `/admin/question-library`
- **Registration:** `routeRegistry.ts` — re-exports from `@/modules/admin/pages/QuestionLibrary` which re-exports `QuestionLibrary` as `AdminQuestionLibrary`
- **Guard:** `AuthGuard → RoleGuard(ADMIN)`

### Architecture Decisions (from context.md)
- D-1: Module at `modules/question-library/` (peer to publish-quiz, question-editor)
- D-2: Route in teacher workspace + admin workspace (shared component, backend-enforced delete ownership)
- D-3: Reuses publish-quiz's useQuestionsLibrary + QuestionLibraryItem (sibling import exception)
- D-4: Card grid layout (responsive: 1/2/3 columns)
- D-5: Client-side debounced search (300ms) + server-side filtering
- D-6: Filters: questionType checkboxes, date range, clear all
- D-7: Delete with confirmation dialog, cache invalidation, error banner
- D-8: Delete scope: teacher-owned only (backend-enforced; 403 handled via ErrorBanner)
- D-9: Reuse navigates to `/teacher/publish?selected=<ids>`
- D-10: Multi-select with checkboxes + "Reuse Selected (N)" button
- D-11: Server-side OffsetPage pagination, page size 12
- D-12: Responsive layout: 1 col mobile, 2 col tablet, 3 col desktop
- D-13: Error handling: per-query ErrorBanner + per-mutation ErrorBanner
- D-14: Zero new npm dependencies
- D-15: Publish Wizard modified to read `?selected=` URL param on mount (Section 8.2 of context.md)

## 8. Shared Module (`modules/shared/`)

**Purpose:** Pages accessible across roles (Settings, Help).

### File Map
```
shared/
└── pages/
    ├── Help.tsx
    └── Settings.tsx
```

---

## 9. Notifications Module (`modules/notifications/`)

**Purpose:** API layer for notification service. Currently API-only; UI lives in `core/layout/header/NotificationArea`.

### File Map
```
notifications/
└── api/
    ├── index.ts
    ├── mutations.ts
    ├── notificationsService.ts
    └── queries.ts
```

---

## 10. Route Registry (all student routes)

| Path | Page Component | Status |
|------|---------------|--------|
| `/student/home` | `modules/student-home/StudentHome` | Active (Module 23) |
| `/student/analytics` | `modules/student/pages/Analytics` | Active |
| `/student/leaderboard` | `modules/student/pages/Leaderboard` | Active |
| `/student/learning-support` | `modules/student/pages/LearningSupport` | Active |
| `/student/live-session/:sessionId` | `modules/student/pages/LiveSession` | Placeholder (to be replaced by Module 24) |
| `/student/notifications` | `modules/student/pages/Notifications` | Active |
| `/student/profile` | `modules/student-profile/StudentProfile` | Active (Module 29) |
| `/teacher/home` | `modules/teacher-dashboard/TeacherDashboard` | Active (Module 31) |
| `/teacher/sessions` | `modules/teacher-sessions/TeacherSessions` | Active (Module 32) |
| `/teacher/sessions/:sessionId` | `modules/teacher-sessions/TeacherSessionDetail` | Active (Module 32) |
| `/teacher/analytics` | `modules/teacher-analytics/TeacherAnalytics` | Active (Module 33) |
| `/teacher/students` | `modules/teacher-students/TeacherStudents` | Active (Module 34) |
| `/teacher/students/:studentId` | `modules/teacher-students/TeacherStudentDetail` | Active (Module 34) |
| `/teacher/question-generation` | `modules/teacher-question-generation/TeacherQuestionGeneration` | Active (Module 35) |
| `/teacher/transcript` | `modules/teacher-transcript/TeacherTranscript` | Active (Module 36) |
| `/teacher/live-monitoring` | `modules/teacher-live-monitoring/TeacherLiveMonitoring` | Active (Module 37) |
| `/teacher/live-monitoring/:sessionId` | `modules/teacher-live-monitoring/TeacherLiveMonitoring` | Active (Module 37) |
| `/teacher/interventions` | `modules/teacher-interventions/TeacherInterventions` | Active (Module 38) |
| `/teacher/resources` | `modules/teacher-resources/TeacherResources` | Active (Module 39) |
| `/teacher/resources/history` | `modules/teacher-resources/TeacherResourcesHistory` | Active (Module 39) |
| `/teacher/history` | `modules/teacher-history/TeacherHistory` | Active (Module 40) |
| `/teacher/notifications` | `modules/teacher-notifications/TeacherNotifications` | Active (Module 41) |
| `/teacher/question-editor` | `modules/question-editor/QuestionEditor` | Active (Module 45) |
| `/admin/question-editor` | `modules/question-editor/QuestionEditor` | Active (Module 45, re-export) |
| `/teacher/publish` | `modules/publish-quiz/PublishWizard` | Active (Module 46) |
| `/admin/publish` | `modules/publish-quiz/PublishWizard` | Active (Module 46, re-export) |
| `/teacher/question-library` | `modules/question-library/QuestionLibrary` | Active (Module 48) |
| `/admin/question-library` | `modules/question-library/QuestionLibrary` via `modules/admin/pages/QuestionLibrary` re-export | Active (Module 48) |
| `/admin/dashboard` | `modules/admin-dashboard/AdminDashboard` | Active (Module 43) |

---

## 11. Module File Counts

| Module | Source Files | Test Files | Total |
|--------|-------------|------------|-------|
| authentication | 25 | 5 | 30 |
| student | 17 | 3 | 20 |
| student-home | 10 | 6 | 16 |
| student-live-session | 20 | 6 | 26 |
| student-notifications | 11 | 0 | 11 |
| student-profile | 9 | 0 | 9 |
| teacher | 23 | 0 | 23 |
| teacher-dashboard | 11 | 8 | 19 |
| teacher-sessions | 8 | 5 | 13 |
| teacher-analytics | 15 | 0 | 15 |
| teacher-students | 10 | 6 | 16 |
| teacher-question-generation | 14 | 0 | 14 |
| teacher-transcript | 15 | 0 | 15 |
| teacher-live-monitoring | 19 | 0 | 19 |
| teacher-interventions | 16 | 9 | 25 |
| teacher-resources | 21 | 12 | 33 |
| teacher-history | 10 | 0 | 10 |
| teacher-notifications | 16 | 0 | 16 |
| admin | 16 | 3 | 19 |
| admin-dashboard | 9 | 4 | 13 |
| publish-quiz | 15 | 8 | 23 |
| question-library | 14 | 0 | 14 |
| shared | 2 | 0 | 2 |
| notifications | 4 | 0 | 4 |
| **Total** | **330** | **75** | **405** |

---

## 12. Dependency Graph

```
modules/student-home
  → modules/student (hooks, API)
  → modules/authentication (authStore)
  → core/design-system, core/state, core/websocket, core/hooks
  → common/helpers, common/constants, common/localization

modules/student-live-session (planned)
  → modules/student (hooks)
  → modules/authentication (authStore)
  → core/design-system, core/state, core/websocket, core/hooks
  → common/helpers, common/constants

modules/teacher-dashboard
  → modules/teacher (useTeacherSession)
  → modules/authentication (authStore)
  → modules/notifications (query keys, useNotificationsList)
  → core/design-system, core/state, core/hooks
  → common/helpers, common/constants, common/localization

modules/teacher-sessions
  → modules/teacher (useSessionsList, useSessionDetail, useStartSessionMutation, useEndSessionMutation, useCreateSessionMutation)
  → modules/authentication (authStore)
  → core/design-system, core/routing, core/utils
  → common/constants, common/localization

modules/teacher-analytics
  → modules/teacher (useTeacherSession)
  → modules/authentication (authStore)
  → core/design-system, core/routing, core/state, core/utils
  → recharts

modules/teacher-students
  → modules/teacher (useTeacherSession)
  → modules/authentication (authStore)
  → modules/teacher-analytics (StudentCategoryDTO, useStudentCategories)
  → core/design-system, core/routing, core/state, core/utils
  → core/auth

modules/teacher-question-generation
  → core/api (client, errors, queryKeys)
  → core/design-system (Card, Button, Badge, Modal, Spinner, EmptyState, ErrorBanner)
  → core/routing (route registry)
  → modules/authentication (indirect via teacher workspace guard)
  → @tanstack/react-query

modules/teacher-transcript
  → modules/teacher (useSessionsList for session dropdown)
  → modules/authentication (indirect via teacher workspace guard)
  → core/api (client, errors, queryKeys)
  → core/design-system (Card, Button, Badge, Spinner, Skeleton, EmptyState, ErrorBanner, Toast, Input, Select)
  → core/state (queryClient)
  → @tanstack/react-query

modules/teacher-live-monitoring
  → modules/teacher (useTeacherSession for activeSessionId)
  → modules/authentication (indirect via teacher workspace guard)
  → core/api (client, errors, queryKeys)
  → core/design-system (Card, Button, Badge, Spinner, Skeleton, EmptyState, ErrorBanner, data-display)
  → core/websocket (useStompTopic for realtime subscriptions)
  → core/state (queryClient)
  → @tanstack/react-query

modules/teacher-interventions
  → modules/teacher (useSessionsList for ended sessions dropdown)
  → modules/authentication (indirect via teacher workspace guard)
  → core/api (client, errors)
  → core/state (queryKeys, queryClient)
  → core/design-system (Card, Button, Input, Select, Tabs, Badge, Skeleton, EmptyState, ErrorBanner, Spinner)
  → core/design-system/data-display (status components)
  → @tanstack/react-query

modules/teacher-notifications
  → modules/notifications (notificationsService, useUnreadCount, useMarkReadMutation, useMarkAllReadMutation, queryKeys)
  → modules/authentication (indirect via teacher workspace guard)
  → core/api (client, errors, queryKeys)
  → core/design-system (IconButton, Button, Badge, Select, Input, InputGroup, InputLeftElement, HStack, VStack, Box, Container, Wrap, Heading, Text, Skeleton, SkeletonText, Spinner, Divider)
  → core/routing (route registry lazy import)
  → @tanstack/react-query
  → react-icons/fi
  → react-router-dom

modules/teacher
  → modules/authentication (authStore)
  → modules/notifications (notificationService for prefetch)
  → core/*, common/*

modules/admin
  → modules/authentication
  → core/*, common/*

modules/admin-dashboard
  → modules/teacher (useSessionsList for active sessions)
  → core/api (client, errors, queryKeys)
  → core/design-system (Card, Badge, Skeleton, EmptyState, ErrorBanner)
  → @tanstack/react-query
  → react-router-dom (useNavigate)

modules/publish-quiz
  → modules/teacher (useSessionsList for session dropdown)
  → modules/teacher-question-generation (QuestionType enum)
  → modules/authentication (indirect via teacher workspace guard)
  → core/api (client, errors, queryKeys)
  → core/design-system (Card, Button, Badge, Spinner)
  → @tanstack/react-query
  → lucide-react

modules/question-library
  → modules/publish-quiz (useQuestionsLibrary, QuestionLibraryItem)
  → modules/teacher-question-generation (QuestionType enum)
  → modules/authentication (indirect via workspace guard)
  → core/api (client, errors, queryKeys)
  → core/design-system (Card, Button, Badge, Spinner, Skeleton, EmptyState, ErrorBanner, Input, Select, Dialog, Toast)
  → @tanstack/react-query
  → lucide-react

No module imports a sibling module (except student-home → student, student-live-session → student, teacher-dashboard → teacher, teacher-sessions → teacher, teacher-analytics → teacher, admin-dashboard → teacher, and question-library → publish-quiz).
All modules import from core and common.
```


