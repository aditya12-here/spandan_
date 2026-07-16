# Spandan Frontend — Teacher Interventions Module (Context)

> Phase 1 deliverable — architecture analysis, dependency analysis, registry analysis, backend compatibility, engineering decisions, files to create/modify, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Teacher Interventions — current state

The teacher interventions page (`/teacher/interventions`) is a 17-line placeholder:

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/teacher/pages/Interventions.tsx` | 17 | Single `<Card>` with "Recommended actions for struggling students." |

**No intervention creation, no student acknowledgement viewing, no publishing, no effectiveness metrics exist today.**

### 1.2 Available teacher infrastructure

| Component/Hook | Source | Purpose |
|---|---|---|
| `TeacherWorkspaceRoot` | `@/modules/teacher` | Composition root — ErrorBoundary + WorkspaceLoader + WorkspaceLayout + Outlet |
| `useTeacherSession` | `@/modules/teacher/hooks` | Facade: `{ userId, role, fullName, email, currentPath, isLiveSessionActive }` — provides `classroomId` |
| `useClassroomAnalytics(id)` | `@/modules/teacher-analytics/api/queries` | Classroom-level metrics (total students, avg accuracy, avg participation) |
| `useStudentCategories(id)` | `@/modules/teacher-analytics/api/queries` | Categorized student list with accuracy/participation bins |
| `useTeacherNotificationsBridge` | `@/modules/teacher/hooks` | STOMP subscription + invalidation for notifications |
| `useTeacherPrefetch` | `@/modules/teacher/hooks` | Warms sessions list + unread count cache on workspace mount |
| `useSessionsList(params)` | `@/modules/teacher/api/queries` | Returns `OffsetPage<SessionDTO>` |
| `useSessionDetail(id)` | `@/modules/teacher/api/queries` | Returns `SessionDTO` |

### 1.3 Student-side learning support (Module 38 downstream)

The student-learning-support module already exists and provides the **read/view** side of interventions. Teacher interventions must produce the data that this module consumes.

| File | Purpose |
|---|---|
| `src/modules/student-learning-support/StudentLearningSupport.tsx` | Page composing Notes, Discussions, Resources, RepeatSession sections |
| `src/modules/student-learning-support/api/learningSupportService.ts` | GET-only REST calls: `getNotes(sessionId)`, `getDiscussions`, `getResources`, `getRepeatSession` |
| `src/modules/student-learning-support/api/queries.ts` | `useLearningSupportNotes`, `useLearningSupportDiscussions`, `useLearningSupportResources`, `useLearningSupportRepeat` |
| `src/modules/student-learning-support/types.ts` | `TeacherNoteDTO`, `DiscussionDTO`, `ResourceDTO`, `RepeatSessionDTO` |
| `src/modules/student-learning-support/hooks/useLearningSupportSession.ts` | Session ID resolution |

**Key DTOs from student side:**

```ts
interface TeacherNoteDTO {
  id: string; sessionId: string; title: string; content: string;
  createdAt: string; updatedAt: string; attachments?: ResourceDTO[];
}
interface DiscussionDTO {
  id: string; sessionId: string; title: string; body: string;
  createdAt: string; updatedAt: string;
}
interface ResourceDTO {
  id: string; sessionId: string; title: string; description?: string;
  type: 'pdf' | 'video' | 'document' | 'link' | 'image' | 'other';
  url: string; sizeBytes?: number; mimeType?: string; createdAt: string;
}
interface RepeatSessionDTO {
  sessionId: string; originalDate: string; repeatDate: string;
  status: 'scheduled' | 'completed' | 'cancelled'; notes?: string;
}
```

### 1.4 Student acknowledgement model

**Per the prompt requirements, student acknowledgement is structured-selection only.** No free-text comments or replies. The defined options are:

| Option | Meaning |
|---|---|
| `REPEAT_SESSION_REQUIRED` | Student indicates they need a repeat session |
| `NOTES_ARE_SUFFICIENT` | Notes alone are enough for the student |
| `RESOURCES_ARE_SUFFICIENT` | Resources are sufficient |
| `NO_FURTHER_HELP_NEEDED` | Student does not need additional intervention |

These values are predefined and backend-stored. The teacher reads acknowledgement aggregates per session.

### 1.5 Existing API surface for interventions

The student-side `learningSupportService.ts` uses `GET /v1/learning-support/sessions/{sessionId}/notes`, `.../discussions`, `.../resources`, `.../repeat`. These are **student read-only endpoints**.

**No teacher mutation endpoints exist today.** The API registry (`07-api-registry.md`) has no Learning Support Service entry. Backend endpoints for teacher CRUD, publishing, acknowledgement reading, and effectiveness metrics are all new.

### 1.6 Existing query keys

```ts
queryKeys.learningSupport.notes(sessionId)        // ['learning-support', 'notes', sessionId] — existing student key
queryKeys.learningSupport.discussions(sessionId)   // ['learning-support', 'discussions', sessionId] — existing
queryKeys.learningSupport.resources(sessionId)     // ['learning-support', 'resources', sessionId] — existing
queryKeys.learningSupport.repeat(sessionId)        // ['learning-support', 'repeat', sessionId] — existing
```

No intervention-specific query keys exist (publish status, acknowledgements, effectiveness). No mutation keys exist.

### 1.7 Existing routing and navigation

| Concern | Detail |
|---|---|
| Route | `/teacher/interventions` — lazy `TeacherInterventions` from `@/modules/teacher/pages/Interventions` (placeholder) |
| Workspace | `TeacherWorkspace` (lazy from `@/modules/teacher/workspace` → `TeacherWorkspaceRoot`) |
| Guards | `[{ maintenance }, { auth }, { session }, { role, allow: ['TEACHER', 'ADMIN'] }]` |
| Nav tree | "Classroom" group: Interventions (Send icon) |

The route is fully wired with a placeholder. The lazy import path must be updated to point to the new module.

### 1.8 Available design system primitives

| Component | Import path | Use in interventions |
|---|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody`, `CardFooter` | `@/core/design-system/components/Card` | Page containers, intervention cards, detail sections |
| `Button` (7 variants, loading state) | `@/core/design-system/components/Button` | Create, edit, delete, publish actions |
| `Input`, `Textarea` | `@/core/design-system/components/Input` | Note/discussion title, content |
| `Select` | `@/core/design-system/components/Select` | Intervention type, student selection, acknowledgement filter |
| `Badge` | `@/core/design-system/components/Badge` | Status badges (draft/published), acknowledgement counts |
| `StatusBadge` | `@/core/design-system/data-display/status/StatusBadge` | Publish status, repeat session status |
| `Spinner` (4 sizes) | `@/core/design-system/components/Spinner` | Inline loading |
| `Skeleton`, `CardSkeleton` | `@/core/design-system/components/Skeleton` | Loading states |
| `EmptyState`, `InlineEmptyState` | `@/core/design-system/components/EmptyState` | Empty data |
| `ErrorBanner`, `InlineError` | `@/core/design-system/components/ErrorBanner` | Error states with retry |
| `Dialog`, `AlertDialog` | `@/core/design-system/components/Dialog` | Delete confirmation, publish confirmation |
| `Tabs`, `SegmentedControl` | `@/core/navigation` | Session/intervention type switching |
| `Toast` | `@/core/design-system/components/Toast` | Success/error feedback on CRUD |
| `Form`, `FormField`, `FormLabel`, `FormMessage` | `@/core/design-system/components/Form` | Intervention create/edit forms |
| `FileUpload` | `@/core/design-system/components/FileUpload` | Resource upload (if supported) |
| `MetricCard`, `StatisticCard`, `SummaryCard` | `@/core/design-system/data-display` | Effectiveness metrics |
| `InlineAlert` | `@/core/design-system/components/InlineAlert` | Info/warning banners for publish state |

### 1.9 Available hooks and utilities

| Hook/Utility | Source | Usage |
|---|---|---|
| `useDebouncedValue` | `@/core/hooks` | Debounce search/autosave |
| `useForm` | `@/core/hooks` (or react-hook-form) | Form state management |
| `useAuthStore` | `@/core/state/stores/authStore` | Teacher identity |
| `useUiStore` | `@/core/state/stores/uiStore` | Toast notifications |
| `formatDate(iso, opts)` | `@/core/utils/date` | Format timestamps |
| `parseIsoDate(iso)` | `@/core/utils/date` | Parse ISO date strings |

---

## 2. Registry Analysis

### 2.1 Module Registry drift

| Source | Registry claims | Actual |
|---|---|---|
| Interventions page | Listed as part of teacher module (placeholder at `teacher/pages/Interventions.tsx`) | 17-line placeholder — correct |
| Teacher interventions | Not listed as a separate feature module | Module 38 will create `teacher-interventions/` |

**Drift Notice:** No drift detected. Teacher interventions is not yet listed as a separate module.

### 2.2 API Registry — services consumed by Teacher Interventions

| Service | Port | Gateway prefix | Teacher Interventions usage |
|---|---|---|---|
| Learning Support Service | ⚠️ TBD | `/api/v1/learning-support/...` | CRUD for notes, discussions, resources, repeat sessions; publish; acknowledgements; effectiveness |
| Analytics Service | 8086 | `/api/v1/analytics/...` | Classroom analytics — identifying struggling students (read-only context) |
| Notification Service | 8087 | `/api/v1/notifications/...` | Push notification to students when interventions are published |
| Auth Service | 8081 | `/api/v1/auth/...` | Teacher identity (via `useTeacherSession`) |

**Drift Notice:** A Learning Support Service must be added to the API registry with CRUD + publish endpoints. The Notification Service must list teacher interventions as a consumer for publish push.

### 2.3 Route Registry

| Concern | Detail |
|---|---|
| Route id | `teacher-interventions` (child of `teacher-root`) |
| Path | `/teacher/interventions` |
| Lazy import | `@/modules/teacher/pages/Interventions` → `TeacherInterventions` (will change to `@/modules/teacher-interventions/TeacherInterventions`) |
| Guards | Inherited from `teacher-root`: maintenance → auth → session → role |

The route is fully wired. The lazy import path must be updated to point to the new module.

### 2.4 Query keys relevant to interventions

Existing keys that can be reused:
```ts
queryKeys.analytics.classroom(classroomId)          // ['analytics', 'classroom', id] — classroom metrics for context
queryKeys.analytics.classroomStudents(classroomId)   // ['analytics', 'classroom', id, 'students'] — student categories
queryKeys.learningSupport.notes(sessionId)           // ['learning-support', 'notes', sessionId] — existing student key
queryKeys.learningSupport.discussions(sessionId)     // (reuse for teacher read)
queryKeys.learningSupport.resources(sessionId)       // (reuse for teacher read)
queryKeys.learningSupport.repeat(sessionId)          // (reuse for teacher read)
```

New keys needed (see §5.9 for full decisions).

### 2.5 WebSocket topics

| Topic | Purpose | Status |
|---|---|---|
| `/user/{userId}/queue/notifications` | Receive notification that interventions were published (both teacher and student) | ✅ Already wired in `useTeacherNotificationsBridge` |

The teacher interventions module does NOT subscribe to additional WS topics. Publishing triggers a REST call that backend sends notifications via the existing notification channel.

---

## 3. Baseline Analysis (Student Learning Support — Module 23)

The student learning support module is the closest architectural peer. Its DTOs, API patterns, and data flow inform the teacher-side design.

### 3.1 Student learning support composition

```
StudentLearningSupport (page — /student/learning-support)
├── PageHeader (title, subtitle)
├── MobileTabNav (mobile only)
│   ├── NotesSection — teacher-authored notes
│   │   ├── NoteCard (per note: title, content, date)
│   │   └── Empty / Error / Loading states
│   ├── DiscussionsSection — teacher discussions
│   │   ├── DiscussionCard (per discussion)
│   │   └── Empty / Error / Loading states
│   ├── ResourcesSection — teacher resources
│   │   ├── ResourceCard (per resource with download link)
│   │   └── Empty / Error / Loading states
│   └── RepeatSessionCard — repeat session info (hidden when null)
```

### 3.2 Teacher delta from student baseline

| Aspect | Student (M23) | Teacher (M38) |
|---|---|---|
| Access pattern | Read-only: GET endpoints | CRUD: POST/PUT/DELETE + Publish + Read Acknowledgements + Read Effectiveness |
| Primary action | View content | Create, edit, delete, publish interventions |
| Analytics context | None | Uses classroom analytics + student categories to identify need |
| Data entry | None | Forms: Note editor, discussion composer, resource uploader, repeat scheduler |
| Acknowledgement view | Submit acknowledgement (structured options) | View acknowledgement aggregates per session |
| Effectiveness view | None | Read effectiveness metrics (backend-authoritative) |
| Publishing | None | Publish button triggers notification push |

### 3.3 Data flow (end-to-end)

```
Teacher Analytics → Teacher identifies struggling session/students
       ↓
Teacher Interventions (M38)
├── Create Notes / Discussions / Resources / Repeat Sessions
├── Preview interventions (what students will see)
├── Publish → POST /v1/learning-support/sessions/{id}/publish
│       ↓
├── Notification Service → WS push to students
│       ↓
├── Student Learning Support (M23) — reads published content
│       ↓
├── Student submits structured acknowledgement
│       ↓
├── Teacher Interventions — reads acknowledgement aggregates
├── Teacher Interventions — reads effectiveness metrics
└── Effectiveness display (backend-computed)
```

### 3.4 What does NOT change

- DTO shapes for notes, discussions, resources, repeat sessions remain identical to student-side
- API base path remains `/v1/learning-support`
- TanStack Query caching strategy
- Per-widget data ownership
- No WS subscriptions needed (publishing triggers existing notification channel)
- Design system reuse
- Zero new npm deps

### 3.5 What IS different from student

- **Mutations instead of reads** — service layer adds POST/PUT/DELETE
- **Form components** — create/edit views with validation
- **Publish flow** — draft → published state machine
- **Acknowledgement display** — aggregated readout (no individual PII)
- **Effectiveness metrics** — backend-computed display only
- **Analytics integration** — classroom context for intervention targeting
- **Session context** — teacher selects session; not auto-resolved

---

## 4. Backend Compatibility Analysis

### 4.1 Required endpoints for teacher interventions

#### Reading existing interventions (reuse student endpoints)

| Method | Path | Used by | Status |
|---|---|---|---|
| `GET` | `/v1/learning-support/sessions/{sessionId}/notes` | `useLearningSupportNotes` (teacher reads existing) | ✅ Existing (student-side) |
| `GET` | `/v1/learning-support/sessions/{sessionId}/discussions` | `useLearningSupportDiscussions` | ✅ Existing |
| `GET` | `/v1/learning-support/sessions/{sessionId}/resources` | `useLearningSupportResources` | ✅ Existing |
| `GET` | `/v1/learning-support/sessions/{sessionId}/repeat` | `useLearningSupportRepeat` | ✅ Existing |

#### Creating/updating/deleting interventions

| Method | Path | Purpose | Status |
|---|---|---|---|
| `POST` | `/v1/learning-support/sessions/{sessionId}/notes` | Create a note | ⚠️ New |
| `PUT` | `/v1/learning-support/notes/{noteId}` | Update a note | ⚠️ New |
| `DELETE` | `/v1/learning-support/notes/{noteId}` | Delete a note | ⚠️ New |
| `POST` | `/v1/learning-support/sessions/{sessionId}/discussions` | Create a discussion | ⚠️ New |
| `PUT` | `/v1/learning-support/discussions/{discussionId}` | Update a discussion | ⚠️ New |
| `DELETE` | `/v1/learning-support/discussions/{discussionId}` | Delete a discussion | ⚠️ New |
| `POST` | `/v1/learning-support/sessions/{sessionId}/resources` | Add a resource (URL or upload) | ⚠️ New |
| `DELETE` | `/v1/learning-support/resources/{resourceId}` | Remove a resource | ⚠️ New |
| `POST` | `/v1/learning-support/sessions/{sessionId}/repeat` | Schedule a repeat session | ⚠️ New |
| `PUT` | `/v1/learning-support/sessions/{sessionId}/repeat` | Update repeat session | ⚠️ New |
| `DELETE` | `/v1/learning-support/sessions/{sessionId}/repeat` | Cancel repeat session | ⚠️ New |

#### Publishing, acknowledgements, effectiveness

| Method | Path | Purpose | Status |
|---|---|---|---|
| `POST` | `/v1/learning-support/sessions/{sessionId}/publish` | Publish all interventions for a session (triggers notification push) | ⚠️ New |
| `GET` | `/v1/learning-support/sessions/{sessionId}/acknowledgements` | Aggregated student acknowledgement counts | ⚠️ New |
| `GET` | `/v1/learning-support/sessions/{sessionId}/effectiveness` | Backend-computed effectiveness metrics | ⚠️ New |

### 4.2 New DTO shapes (teacher-side additions)

```ts
// Request DTOs
interface CreateNoteRequest {
  title: string;
  content: string;
  attachments?: File[];
}

interface CreateDiscussionRequest {
  title: string;
  body: string;
}

interface CreateResourceRequest {
  title: string;
  description?: string;
  type: 'pdf' | 'video' | 'document' | 'link' | 'image' | 'other';
  url: string;
  sizeBytes?: number;
  mimeType?: string;
}

interface CreateRepeatSessionRequest {
  originalDate: string;
  repeatDate: string;
  notes?: string;
}

interface PublishRequest {
  sections: ('notes' | 'discussions' | 'resources' | 'repeat')[];
  message?: string;  // Optional notification message
}

// Response DTOs
interface AcknowledgementSummaryDTO {
  sessionId: string;
  totalStudents: number;
  acknowledgements: {
    option: AcknowledgementOption;
    count: number;
    percentage: number;
  }[];
}

type AcknowledgementOption =
  | 'REPEAT_SESSION_REQUIRED'
  | 'NOTES_ARE_SUFFICIENT'
  | 'RESOURCES_ARE_SUFFICIENT'
  | 'NO_FURTHER_HELP_NEEDED';

interface InterventionEffectivenessDTO {
  sessionId: string;
  interventionTypes: ('notes' | 'discussions' | 'resources' | 'repeat')[];
  publishedAt: string;
  metrics: {
    studentReached: number;
    acknowledgementRate: number;
    accuracyImprovement?: number;     // Percentage points post-intervention
    participationChange?: number;     // Percentage points post-intervention
    repeatSessionAttendance?: number; // For repeat sessions
  };
}
```

### 4.3 Backend compatibility verdict

**Incompatible — requires new backend endpoints.** The student-side GET endpoints exist but no teacher mutation, publish, acknowledgement, or effectiveness endpoints exist. The Learning Support Service must be created (or existing service extended) with:

1. Teacher CRUD endpoints for notes, discussions, resources, repeat sessions
2. Publish endpoint that transitions content from draft → published and triggers Notification Service
3. Acknowledgement aggregation endpoint (student data aggregated, no individual PII exposed)
4. Effectiveness computation endpoint (backend-authoritative — no frontend calculation)

**No backend contract changes are required for Phase 1 (this document).** Phase 2 implementation will define typed request/response DTOs and call endpoints that may initially return mock/empty data.

### 4.4 Notification integration

When interventions are published via `POST /v1/learning-support/sessions/{sessionId}/publish`, the backend must:
1. Mark interventions as published
2. Push a notification to all students in the session via Notification Service (`/user/{userId}/queue/notifications`)
3. The student notification contains a deep link to `/student/learning-support?sessionId={sessionId}`

The frontend does not directly send WebSocket messages. Publishing is a REST call; the backend handles notification dispatch.

### 4.5 Frontend prohibitions (enforced by architecture)

| Prohibition | Rule |
|---|---|
| No AI recommendations | No LLM calls, no suggestion UI, no ML inference |
| No weak topic detection | Backend is sole authority on weak topics |
| No frontend analytics computation | All analytics displayed come from Analytics Service |
| No auto-publishing | Teacher must click "Publish" |
| No transcript-based weak topic inference | No WebSocket subscription to transcript topics |
| No free-text student comments | Acknowledgement is structured-selection only |
| No frontend effectiveness calculation | Effectiveness `InterventionEffectivenessDTO` is backend-computed |
| No individual student PII in acknowledgement view | Only aggregated counts (no student names linked to options) |

---

## 5. Engineering Decisions

### 5.1 Module location

**Decision: Create a `teacher-interventions/` module at `src/modules/teacher-interventions/`, peer to `teacher-analytics/` and `teacher-students/`. The route registry lazy import changes from `@/modules/teacher/pages/Interventions` to `@/modules/teacher-interventions/TeacherInterventions`.**

| Alternative | Considered | Rejected because |
|---|---|---|
| New `teacher-interventions/` module | **Selected** | Follows the established feature-module pattern; clean separation from teacher workspace infrastructure |
| In-place rewrite of `Interventions.tsx` | considered | Teacher module would accumulate intervention forms, views, and utils |

### 5.2 Page composition

**Decision: Single page `/teacher/interventions` with session selector and tabbed views for each intervention type, plus summary panel for acknowledgements and effectiveness.**

```
TeacherInterventions (page — /teacher/interventions)
├── PageHeader — "Interventions" title, subtitle
├── SessionSelector — dropdown to pick a session (required)
├── InterventionTabs — tabs for Notes, Discussions, Resources, Repeat
│   ├── NotesTab — list of existing notes + "New Note" button
│   │   ├── NoteForm (create/edit) — title, content, attachments
│   │   └── NoteList — existing notes with edit/delete actions
│   ├── DiscussionsTab — list of existing discussions + "New Discussion" button
│   │   ├── DiscussionForm (create/edit) — title, body
│   │   └── DiscussionList — with edit/delete actions
│   ├── ResourcesTab — list of existing resources + "Add Resource" button
│   │   ├── ResourceForm (create) — title, type, URL + description
│   │   └── ResourceList — with delete action
│   └── RepeatTab — repeat session form/view
│       └── RepeatSessionForm (create/edit/cancel)
├── PublishBar — "Publish All" button (disabled if no content)
├── AcknowledgementsPanel — aggregated acknowledgement counts per option
└── EffectivenessPanel — backend-computed metrics display
```

### 5.3 Session context

**Decision: The interventions page requires a session to operate on. A `SessionSelector` dropdown at the top allows selecting a session. The page defaults to the most recent ended session if available.**

The `sessionId` flows to all child components. When session changes, all queries and forms reset. Uses `useSessionsList({ status: 'ended' })` from teacher-API to populate the dropdown, plus `useSessionDetail` for context (title, date).

### 5.4 Intervention types — tab-based organization

**Decision: Use tabs (`SegmentedControl` or `Tabs`) to switch between intervention type management views. Each tab has its own create/edit/delete lifecycle and independent data fetching.**

| Tab | Create | Edit | Delete | Preview |
|---|---|---|---|---|
| Notes | NoteForm (title + content) | NoteForm (pre-populated) | Confirm dialog | Read-only card |
| Discussions | DiscussionForm (title + body) | DiscussionForm (pre-populated) | Confirm dialog | Read-only card |
| Resources | ResourceForm (title, type, url, description) | Not supported in v1 | Confirm dialog | Card with link |
| Repeat | RepeatForm (date, notes) | RepeatForm (pre-populated) | Confirm dialog | Status card |

**Rationale:** Each intervention type has a distinct form shape. Tabs keep the page organized without overwhelming the teacher.

### 5.5 Draft → Published state machine

**Decision: Interventions exist in two states: `draft` (editable, not visible to students) and `published` (read-only, visible to students). Publishing is an explicit bulk action per session.**

```
Draft (default on create)
  ├── Editable (CRUD enabled)
  ├── Not visible to students
  └── → Publish → Published

Published
  ├── Read-only (CRUD disabled)
  ├── Visible to students via M23
  ├── Triggered notification
  └── → (No unpublish in v1)
```

The `PublishBar` button is enabled when at least one intervention type has content. On publish, the page transitions to read-only mode and shows a success toast.

### 5.6 Student acknowledgement display

**Decision: Aggregated acknowledgement counts displayed per session in a summary panel. No individual student names or PII linked to acknowledgement options.**

```tsx
const acknowledgementOptions = [
  { value: 'REPEAT_SESSION_REQUIRED', label: 'Repeat Session Required', icon: RepeatIcon },
  { value: 'NOTES_ARE_SUFFICIENT', label: 'Notes are Sufficient', icon: FileTextIcon },
  { value: 'RESOURCES_ARE_SUFFICIENT', label: 'Resources are Sufficient', icon: PaperclipIcon },
  { value: 'NO_FURTHER_HELP_NEEDED', label: 'No Further Help Needed', icon: ThumbsUpIcon },
];
```

Display: Stacked bar or list of counts with percentages, showing how many students selected each option. Only available after publishing (when acknowledgements have been collected).

### 5.7 Effectiveness metrics display

**Decision: Display backend-computed effectiveness metrics in a read-only panel. No frontend calculation, no inference, no improvement scoring.**

Fields (from `InterventionEffectivenessDTO`):
- `studentReached` — How many students viewed interventions
- `acknowledgementRate` — % of students who acknowledged
- `accuracyImprovement` — Backend-computed accuracy change post-intervention
- `participationChange` — Backend-computed participation change
- `repeatSessionAttendance` — Attendance at scheduled repeat session

### 5.8 Publish flow

**Decision: Single "Publish All" button publishes all draft interventions for the current session at once. Partial publish (per-intervention-type) is deferred to a future enhancement.**

Steps on click:
1. Show confirmation dialog: "Publish all interventions for [session title]? Students will be notified."
2. On confirm → `POST /v1/learning-support/sessions/{sessionId}/publish` with selected sections
3. Backend marks content as published, triggers notification push
4. Frontend shows success toast, invalidates queries, transitions to published state
5. On error → error toast with retry

### 5.9 Cache strategy

| Data | Query | staleTime | Refetch on focus | Notes |
|---|---|---|---|---|
| Session list (ended) | `useSessionsList({ status: 'ended' })` | 30s | Yes | For session selector |
| Session detail | `useSessionDetail(id)` | 30s | Yes | Contextual info |
| Teacher notes | `useLearningSupportNotes(sessionId)` | 30s | Yes | For management (not stale-5min like student — teacher may edit) |
| Teacher discussions | `useLearningSupportDiscussions(sessionId)` | 30s | Yes | Same as above |
| Teacher resources | `useLearningSupportResources(sessionId)` | 30s | Yes | Same |
| Repeat session | `useLearningSupportRepeat(sessionId)` | 30s | Yes | Same |
| Acknowledgements | `useAcknowledgements(sessionId)` | 30s | Yes | Poll for new data |
| Effectiveness | `useEffectiveness(sessionId)` | 5min | No | Slow-changing, backend-computed |

**No new polling or interval-based refresh.** Existing TanStack Query config with focus refetch is sufficient.

### 5.10 Query keys

**Decision: Extend `queryKeys.learningSupport` with mutation-aware keys. Create a nested `teacherInterventions` namespace for publish/acknowledgement/effectiveness keys.**

```ts
// Extend existing learningSupport keys:
learningSupport: {
  // ... existing keys (notes, discussions, resources, repeat)
  teacherInterventions: {
    all: ['learning-support', 'teacher-interventions'] as const,
    publish: (sessionId: string) =>
      [...queryKeys.learningSupport.teacherInterventions.all, 'publish', sessionId] as const,
    acknowledgements: (sessionId: string) =>
      [...queryKeys.learningSupport.teacherInterventions.all, 'acknowledgements', sessionId] as const,
    effectiveness: (sessionId: string) =>
      [...queryKeys.learningSupport.teacherInterventions.all, 'effectiveness', sessionId] as const,
  },
}
```

Invalidation on publish: `qc.invalidateQueries({ queryKey: queryKeys.learningSupport.notes(sessionId) })` (plus discussions, resources, repeat) to reflect published state. Also invalidate acknowledgements/effectiveness.

### 5.11 Refresh strategy after publish

When publish succeeds:
1. Invalidate all learning support query keys for the session
2. Show success toast
3. Switch page to read-only mode (or show "edit" option with warning)

### 5.12 Lazy loading

**Decision: No additional lazy loading. The interventions page itself is already lazy-loaded via route registry. Further code splitting within the module adds overhead without benefit for v1.**

### 5.13 Responsive layout

| Breakpoint | Layout |
|---|---|
| `< 768px` (mobile) | Single column; tabs collapse to dropdown; forms full-width |
| `768-1023px` (tablet) | Two-column: tabs/content left, summary panel right |
| `≥ 1024px` (desktop) | Two-column: tabs/content left, summary+effectiveness right |

### 5.14 Form state management

**Decision: React Hook Form (`useForm`) for all intervention forms with Zod schema validation. Each form manages its own state locally. No Zustand store for form state.**

Forms:
- `NoteForm`: title (required), content (required), attachments (optional)
- `DiscussionForm`: title (required), body (required)
- `ResourceForm`: title (required), type (required), url (required), description (optional)
- `RepeatSessionForm`: originalDate (required, read-only), repeatDate (required), notes (optional)

### 5.15 Error handling

Each section handles its own error state. One section failure does not affect others:
- Intervention form errors → form-level `FormMessage`
- Fetch errors → `ErrorBanner` per tab with retry
- Publish error → `ErrorBanner` at page level + toast
- Mutation errors → inline error on form + toast

### 5.16 Loading states

| Widget | Loading state |
|---|---|
| Session selector | `Skeleton` select |
| Notes list | 3x `CardSkeleton` |
| Discussions list | 3x `CardSkeleton` |
| Resources list | 3x `CardSkeleton` |
| Repeat form | `CardSkeleton` |
| Acknowledgements panel | `CardSkeleton` |
| Effectiveness panel | `CardSkeleton` |
| Forms | No skeleton (renders immediately) |

### 5.17 Empty states

| View | Empty state |
|---|---|
| No session selected | "Select a session to manage interventions" |
| No notes yet | "No notes created yet. Create your first note." |
| No discussions yet | "No discussions created yet." |
| No resources yet | "No resources added yet." |
| No repeat session | "No repeat session scheduled." |
| No acknowledgements yet | "No acknowledgements received yet. Publish to collect feedback." |
| No effectiveness data | "Effectiveness data will appear after publishing." |

### 5.18 No WebSocket subscriptions

The teacher interventions module does not subscribe to additional WS topics. Publishing is a REST call; the backend handles notification dispatch. Acknowledgements and effectiveness are fetched via REST.

### 5.19 Resource file upload

**Decision: Resource creation supports URL entry (type: `link` or URL for downloadable types). File upload is deferred to a future enhancement.**

For v1, the teacher provides a URL and selects the resource type. The Learning Support Service stores the reference. File upload (multipart) requires additional backend infrastructure and is deferred.

If the backend supports upload, the `ResourceForm` can be extended with a `FileUpload` component. For now, URL-based resources are the primary mode.

### 5.20 Accessibility

- Forms use proper `<label>` elements via `FormField`/`FormLabel`
- Tab panels have `role="tabpanel"` with `aria-labelledby`
- Publish confirmation dialog has `role="alertdialog"` with `aria-describedby`
- Error states have `role="alert"`
- Intervention cards have focus management for keyboard navigation
- Color-blind accessible status badges (text + icon, not color-only)
- Keyboard-navigable forms with proper tab order

---

## 6. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/teacher-interventions/context.md` | This file | — |
| `src/modules/teacher-interventions/TeacherInterventions.tsx` | Page root — composes session selector, tabs, publish bar, summary panels | 120 |
| `src/modules/teacher-interventions/api/interventionsService.ts` | REST calls: CRUD, publish, acknowledgements, effectiveness | 100 |
| `src/modules/teacher-interventions/api/queries.ts` | TanStack Query hooks for all interventions data + mutations | 120 |
| `src/modules/teacher-interventions/api/types.ts` | DTOs: CreateNoteRequest, CreateDiscussionRequest, CreateResourceRequest, CreateRepeatSessionRequest, PublishRequest, AcknowledgementSummaryDTO, InterventionEffectivenessDTO, AcknowledgementOption | 80 |
| `src/modules/teacher-interventions/components/SessionSelector.tsx` | Session dropdown for selecting target session | 50 |
| `src/modules/teacher-interventions/components/NotesTab.tsx` | Notes list + create/edit/delete form | 120 |
| `src/modules/teacher-interventions/components/DiscussionsTab.tsx` | Discussions list + create/edit/delete form | 100 |
| `src/modules/teacher-interventions/components/ResourcesTab.tsx` | Resources list + create/delete form | 90 |
| `src/modules/teacher-interventions/components/RepeatTab.tsx` | Repeat session create/edit/cancel form | 80 |
| `src/modules/teacher-interventions/components/InterventionTabs.tsx` | Tab container for intervention types | 40 |
| `src/modules/teacher-interventions/components/PublishBar.tsx` | Publish button with confirmation dialog | 50 |
| `src/modules/teacher-interventions/components/AcknowledgementsPanel.tsx` | Aggregated acknowledgement counts | 60 |
| `src/modules/teacher-interventions/components/EffectivenessPanel.tsx` | Backend-computed effectiveness metrics | 50 |
| `src/modules/teacher-interventions/components/InterventionEmptyState.tsx` | Empty state for no-session-selected | 30 |
| `src/modules/teacher-interventions/hooks/useInterventionSession.ts` | Active session state management | 30 |
| `src/modules/teacher-interventions/__tests__/TeacherInterventions.test.tsx` | Page render + session selector | 70 |
| `src/modules/teacher-interventions/__tests__/NotesTab.test.tsx` | Note CRUD flow | 80 |
| `src/modules/teacher-interventions/__tests__/DiscussionsTab.test.tsx` | Discussion CRUD flow | 70 |
| `src/modules/teacher-interventions/__tests__/ResourcesTab.test.tsx` | Resource create/delete flow | 60 |
| `src/modules/teacher-interventions/__tests__/RepeatTab.test.tsx` | Repeat session CRUD flow | 60 |
| `src/modules/teacher-interventions/__tests__/PublishBar.test.tsx` | Publish confirmation + flow | 50 |
| `src/modules/teacher-interventions/__tests__/AcknowledgementsPanel.test.tsx` | Acknowledgement display | 45 |
| `src/modules/teacher-interventions/__tests__/EffectivenessPanel.test.tsx` | Effectiveness metrics display | 45 |
| `src/modules/teacher-interventions/__tests__/interventionsService.test.ts` | API service calls | 60 |
| `src/modules/teacher-interventions/index.ts` | Barrel export | 15 |

**Total: 26 files, ~1465 lines (est)**

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Change lazy import `TeacherInterventions` from `@/modules/teacher/pages/Interventions` to `@/modules/teacher-interventions/TeacherInterventions` |
| `src/core/state/queryKeys.ts` | Extend `learningSupport` namespace with `teacherInterventions.*` keys (publish, acknowledgements, effectiveness) |
| `src/modules/teacher/pages/Interventions.tsx` | Replace placeholder with re-export redirect (or delete) |
| `docs/constitution/06-module-registry.md` | Add teacher-interventions module entry; update teacher module page count; add dependency graph entry |
| `docs/constitution/07-api-registry.md` | Add Learning Support Service entry with teacher CRUD + publish + acknowledgement + effectiveness endpoints |

### No files to remove

The original `src/modules/teacher/pages/Interventions.tsx` placeholder becomes dead code when the route registry is updated. It should be cleaned up in a future pass.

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

All design system components are from `@/core/design-system/components/`, `@/core/design-system/data-display/`, and `@/core/navigation`. React Hook Form is used in existing modules; if not yet present, a lightweight validation approach using local `useState` can be used instead.

---

## 8. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| Learning Support Service does not exist for teacher mutations | All API calls typed against expected DTOs; service is swappable; frontend shows mock/resilient states | High — blocking for Phase 2 |
| No publish endpoint — backend cannot atomically publish + notify | Design PublishBar to call individual mutation endpoints as fallback; backend push notification may be deferred | High |
| No acknowledgement endpoint — backend does not aggregate | Frontend shows "Not available" empty state | Medium |
| No effectiveness endpoint — backend cannot compute metrics | EffectivenessPanel shows "Coming soon" empty state | Medium |
| Student-side GET endpoints may not return draft content (teacher should see drafts) | If needed, add `?status=draft` query param or use teacher-specific GET endpoints | Medium |
| Session selector requires `useSessionsList` with ended sessions filter | `useSessionsList` supports `ListParams` with status filter; if backend doesn't filter, client can filter | Low |
| File upload not available in v1 | URL-based resources only; FileUpload deferred to future | Low |
| Tab state lost on session change | Reset active tab to first tab when sessionId changes | Low |
| Form state lost on accidental navigation | Use `beforeunload` or form dirty state warning | Low |
| Published interventions cannot be edited | Show clear "Published" badge + read-only view; teacher must contact admin for changes | Low |
| Route registry lazy import pending | Must update `@/modules/teacher/pages/Interventions` → `@/modules/teacher-interventions/TeacherInterventions` | Low |

---

## 9. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-IN-1 — File upload for resources

Extend `ResourceForm` with a `FileUpload` component that sends multipart data to the Learning Support Service.

- **Benefits:** Teachers can upload PDFs, documents, images directly.
- **Estimated impact:** Medium (frontend), High (backend).

### RE-IN-2 — Individual intervention publishing

Instead of "Publish All", allow publishing individual notes, discussions, resources, or repeat sessions independently.

- **Benefits:** Granular control; phased roll-out of interventions.
- **Estimated impact:** Medium.

### RE-IN-3 — Intervention templates

Save frequently used intervention content as templates (e.g., "Standard review note template").

- **Benefits:** Reduce repetitive content creation.
- **Estimated impact:** Medium.

### RE-IN-4 — Session-level intervention summary email

Send a summary email to the teacher after interventions are published with initial acknowledgement data.

- **Benefits:** Teacher awareness without navigating to the page.
- **Estimated impact:** Low (frontend), Medium (backend).

### RE-IN-5 — Bulk publish across multiple sessions

Select multiple sessions and publish the same intervention content to all.

- **Benefits:** Efficient for repeated intervention patterns.
- **Estimated impact:** High.

### RE-IN-6 — Intervention scheduling

Schedule interventions to publish at a future date/time rather than immediately.

- **Benefits:** Plan interventions ahead.
- **Estimated impact:** Medium.

### RE-IN-7 — Intervention effectiveness trend

Show effectiveness metrics across multiple interventions over time (e.g., "accuracy improved 5% after each intervention for session X").

- **Benefits:** Measure long-term impact.
- **Estimated impact:** High (backend), Low (frontend).

### RE-IN-8 — Student-wise acknowledgement drill-down

When backend supports it, show per-student acknowledgement status (acknowledged/not acknowledged) without revealing the specific option chosen.

- **Benefits:** Identify students who haven't acknowledged.
- **Estimated impact:** Medium (needs careful PII consideration).

---

## 10. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: teacher interventions lives at `src/modules/teacher-interventions/`
- [ ] Page composition: session selector → tabs → publish bar → acknowledgement panel → effectiveness panel
- [ ] Backend compatibility: uses new Learning Support Service endpoints; student-side GET endpoints reused for teacher reads
- [ ] Prohibited features enforced: no AI recommendations, no weak topic detection, no frontend analytics, no auto-publishing, no transcript inference, no free-text student comments, no effectiveness calculation
- [ ] Intervention lifecycle: create draft → edit → publish read-only flow works
- [ ] Publish flow: confirmation dialog → REST call → toast + invalidate → read-only state
- [ ] Acknowledgement view: aggregated counts only, no individual PII linked to options
- [ ] Effectiveness display: backend-computed only; no frontend calculation
- [ ] Session selector: dropdown of ended sessions with context info
- [ ] Session change: complete reset of tab state + queries + forms
- [ ] Loading: per-section skeleton loading
- [ ] Error: per-section ErrorBanner with retry; form-level validation errors
- [ ] Empty states: contextual EmptyState per section
- [ ] Route integration: lazy import path updated in `routeRegistry.ts`
- [ ] Query keys: `learningSupport.teacherInterventions.*` added to `queryKeys.ts`
- [ ] Typecheck: zero new TypeScript errors
- [ ] Testing: tab-level tests for CRUD flows; publish flow test; acknowledgement panel test; effectiveness panel test
- [ ] Maintainability: zero new npm dependencies
- [ ] Accessibility: form labels, tab ARIA, dialog roles, keyboard navigation
- [ ] Performance: per-tab data ownership; no duplicate queries; form state local only
- [ ] Student-side forward compatibility: DTOs match `student-learning-support/types.ts` exactly

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.

---

## Phase 2 Update — Complete

All source files created and typecheck clean. See `AGENTS.md` for complete file map and registry changes.

- **16 source files** created under `modules/teacher-interventions/`
- **5 files** modified: routeRegistry.ts, queryKeys.ts, Interventions.tsx, 06-module-registry.md, 07-api-registry.md
- **Typecheck**: zero new errors from teacher-interventions module (279 pre-existing errors unchanged)
- **Tests**: not created (requires test infrastructure — deferred to Phase 3 or pending instruction)
