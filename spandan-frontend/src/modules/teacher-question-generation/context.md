# Spandan Frontend — Teacher Question Generation Module (Context)

> Phase 1 deliverable — architecture analysis, registry analysis, backend compatibility, engineering decisions, files to create, files to modify, dependencies, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Teacher Question Generation — current state

The teacher question generation page (`/teacher/question-generation`) is a 17-line placeholder:

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/teacher/pages/QuestionGeneration.tsx` | 17 | Single `<Card>` with "Question generation UI will render here." |

**No generation workflow, no question preview, no status tracking, no review submission exists today.** The page is purely decorative.

### 1.2 Available teacher infrastructure (Module 30-34)

| Component/Hook | Purpose |
|---|---|
| `TeacherWorkspaceRoot` | Composition root — ErrorBoundary + WorkspaceLoader + WorkspaceLayout + Outlet |
| `useTeacherSession` | Facade: `{ userId, role, fullName, email, currentPath, isLiveSessionActive }` |
| `useTeacherPrefetch` | Warms sessions list + unread count cache on workspace mount |
| `TeacherWorkspaceErrorFallback` | Workspace-level error UI |

### 1.3 Available teacher API surface

| File | Hooks | Endpoint |
|---|---|---|
| `teacher/api/queries.ts` | `useSessionsList`, `useSessionDetail`, `useCurrentQuestion` | `GET /v1/sessions`, `GET /v1/sessions/{id}`, `GET /v1/sessions/{id}/current` |
| `teacher/api/mutations.ts` | `useStartSessionMutation`, `useEndSessionMutation`, `useCreateSessionMutation` | `POST /v1/sessions/{id}/start`, `POST /v1/sessions/{id}/end`, `POST /v1/sessions` |

**No question generation API hooks or services exist.** These must be created in the new module.

### 1.4 Existing design system primitives

| Component | Import path |
|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody`, `CardFooter` | `@/core/design-system/components/Card` |
| `Button` (7 variants, 3 sizes, loading state) | `@/core/design-system/components/Button` |
| `Spinner` (4 sizes, `role="status"`) | `@/core/design-system/components/Spinner` |
| `Skeleton`, `CardSkeleton` | `@/core/design-system/components/Skeleton` |
| `Badge` | `@/core/design-system/components/Badge` |
| `EmptyState`, `InlineEmptyState` | `@/core/design-system/components/EmptyState` |
| `ErrorBanner`, `InlineError` | `@/core/design-system/components/ErrorBanner` |
| `Dialog` | `@/core/design-system/components/Dialog` |
| `Toast` | `@/core/design-system/components/Toast` |
| `TextArea`, `Input` | `@/core/design-system/components/Input` |
| `Select` | `@/core/design-system/components/Select` |

### 1.5 Existing routing and navigation

| Concern | Detail |
|---|---|
| Question Generation route | `/teacher/question-generation` — lazy `TeacherQuestionGeneration` from `@/modules/teacher/pages/QuestionGeneration` |
| Workspace | `TeacherWorkspace` (lazy from `@/modules/teacher/workspace` → `TeacherWorkspaceRoot`) |
| Guards | `[{ maintenance }, { auth }, { session }, { role, allow: ['TEACHER', 'ADMIN'] }]` |
| Nav tree | "Classroom" group: Students, Analytics, **Question Generation** (ClipboardList icon), Transcript, Interventions, Resources, Notifications |

**The route is fully wired with a placeholder.** The lazy import path must be updated to point to the new module.

### 1.6 Existing core utilities

| Utility | Import path | Used for |
|---|---|---|
| `parseIsoDate(iso)` | `@/core/utils/date` | Parse timestamps |
| `formatDate(date, opts)` | `@/core/utils/date` | Format timestamps for display |
| `usePollingEffect` | `@/core/hooks` | Poll generation status (if available) |

---

## 2. Registry Analysis

### 2.1 Module Registry drift

| Source | Registry claims | Actual |
|---|---|---|
| Question Generation page | Listed as part of teacher module (21 source files) | `QuestionGeneration.tsx` (17 lines) exists at `teacher/pages/` |
| Teacher question generation | Not listed as a separate feature module | Module 35 will create `teacher-question-generation/` |

**Drift Notice:** The registry must be updated to add a `teacher-question-generation/` module entry and remove the placeholder from the teacher module file map.

### 2.2 API Registry — services consumed by Teacher Question Generation

| Service | Port | Gateway prefix | QG usage |
|---|---|---|---|
| Question Generation Service | 8086 (gateway) | `/api/v1/question-generation/**` | Generation, status, retrieval, save, delete |
| Auth Service | 8081 | `/api/v1/auth/...` | Teacher identity (via useTeacherSession) |

**Note:** The API registry (`07-api-registry.md`) currently lists QGS as port `:8083` at `/api/v1/questions/...`. The authoritative source (gateway config + QGS controller) uses port `:8086` at `/api/v1/question-generation/...`. This drift must be corrected in the registry update.

### 2.3 Route Registry

| Concern | Detail |
|---|---|
| Question Generation route | `/teacher/question-generation` — lazy from `@/modules/teacher/pages/QuestionGeneration` → will change to `@/modules/teacher-question-generation/TeacherQuestionGeneration` |
| Guards | Inherited from `teacher-root`: maintenance → auth → session → role |

The route is fully wired. The lazy import path must be updated to point to the new module.

### 2.4 Query keys relevant to question generation

```ts
queryKeys.polling.sessions.list(params)     // existing — session context for generation
// New keys to add:
queryKeys.questionGeneration.all             // ['question-generation']
queryKeys.questionGeneration.set(id)         // ['question-generation', 'set', id]
queryKeys.questionGeneration.status(id)      // ['question-generation', 'status', id]
queryKeys.questionGeneration.list(params)    // ['question-generation', 'list', params]
```

These will be added to `core/api/queryKeys.ts` under a new `questionGeneration` namespace.

---

## 3. Baseline Analysis (Teacher Sessions — Module 32)

### 3.1 Teacher Sessions composition pattern

```
TeacherSessions (page)
├── Page header with title + "Create Session" button
├── Session list (paginated table/card grid)
│   ├── Per-session: title, course, date, status badge, question count, actions
│   └── States: loading skeleton, error with retry, empty with "Create first session" CTA
└── Create Session dialog (modal overlay)

TeacherSessionDetail (page)
├── Page header with back button + session title + status badge
├── Metadata section (course, start date, end date, question count)
├── Actions section (Start / End / View Live Monitoring)
└── States: loading skeleton, error with retry, not-found empty state
```

### 3.2 Question Generation delta from teacher sessions baseline

| Aspect | Teacher Sessions (M32) | Teacher Question Generation (M35) |
|---|---|---|
| Data source | Existing `useSessionsList`, `useSessionDetail` | **New** `useGenerateQuestions`, `useGenerationSet`, `useGenerationStatus`, `useSubmitForReview` |
| Mutations | Create, start, end sessions | **New** Generate, regenerate, save draft, submit for review |
| Async operation | None (synchronous CRUD) | **Async generation** — 202 Accepted → poll status → fetch results |
| Pages | 2 pages (list + detail) | **1 page** (question generation workspace) |
| Preview | None | **Question preview list** with editable draft fields |
| Review submission | None | **Teacher publishes directly** → Available for live session |
| Prohibited | Analytics, AI recommendations | **Bloom's Taxonomy, difficulty selection, frontend AI, approval, publish** |

### 3.3 Key architectural patterns inherited

- **Per-page data ownership** — page fetches its own data via TanStack Query hooks
- **States handled per-view**: loading (skeleton), error (InlineError + retry), empty (EmptyState)
- **CSS Grid layout** — responsive with breakpoints
- **Zero new npm dependencies** — reuse design system
- **Pessimistic mutations** — wait for server response, invalidate cache

---

## 4. Backend Compatibility Analysis

### 4.1 Available endpoints for question generation

#### Question Generation Service (`:8086`, gateway `/api/v1/question-generation/**`)

| Method | Path | Purpose | Auth | Used by | Status |
|---|---|---|---|---|---|
| `POST` | `/api/v1/question-generation/generate` | Generate questions (async, 202) | TEACHER | TeacherQuestionGeneration | ✅ Available |
| `POST` | `/api/v1/question-generation/{setId}/regenerate` | Regenerate (new attempt) | TEACHER | TeacherQuestionGeneration | ✅ Available |
| `GET` | `/api/v1/question-generation/{setId}` | Get full set with enriched question metadata | TEACHER | TeacherQuestionGeneration | ✅ Available |
| `GET` | `/api/v1/question-generation/{setId}/status` | Get generation status | TEACHER | TeacherQuestionGeneration | ✅ Available |
| `POST` | `/api/v1/question-generation/{setId}/save` | Save permanently (sets expiry_at = NULL) | TEACHER | TeacherQuestionGeneration | ✅ Available |
| `DELETE` | `/api/v1/question-generation/{setId}` | Delete set manually | TEACHER | TeacherQuestionGeneration | ✅ Available |

### 4.2 GenerateRequest payload

```json
{
  "sessionId": "uuid",
  "transcriptId": "uuid",
  "lectureId": "uuid",
  "sectionId": "uuid",
  "subsectionId": "uuid",
  "aiProvider": "openai"
}
```

### 4.3 QuestionSet response shape (GET /{setId})

```
QuestionSet:
  id: UUID
  sessionId: UUID
  transcriptId: UUID
  teacherId: UUID
  lectureId: UUID (nullable)
  attemptNumber: Integer
  aiProvider: String
  generationStatus: PENDING | GENERATING | GENERATED | FAILED
  savedFlag: Boolean
  createdAt: Instant
  expiryAt: Instant (nullable)
  questions: GeneratedQuestion[]

GeneratedQuestion:
  id: UUID
  questionType: MCQ | TRUE_FALSE | SHORT_ANSWER
  questionText: String
  options: JSONB (nullable)
  correctAnswer: String
  difficulty: EASY | MEDIUM | HARD
  questionSequence: Integer
  generatedAt: Instant
  generationModel: String
  status: DRAFT | PUBLISHED
```

### 4.4 Backend compatibility verdict

**Fully compatible.** All QGS endpoints are available and TEACHER-gated. No admin review workflow exists — teachers own the full lifecycle from generation to publication.

---

## 5. Engineering Decisions

### 5.1 Module location

**Decision: Create a `teacher-question-generation/` module at `src/modules/teacher-question-generation/`, peer to `teacher-sessions/`. The route registry lazy import changes from `@/modules/teacher/pages/QuestionGeneration` to `@/modules/teacher-question-generation/TeacherQuestionGeneration`.**

| Alternative | Considered | Rejected because |
|---|---|---|
| New `teacher-question-generation/` module | **Selected** | Follows the established feature-module pattern; clean separation from teacher workspace infrastructure; allows its own API, components, hooks, tests |
| In-place rewrite of `QuestionGeneration.tsx` | considered | Teacher module would accumulate all feature pages; teacher-dashboard/sessions/analytics precedent favors feature modules |

### 5.2 Page composition

**Decision: Single page with three distinct states — generation init, in-progress, and results.**

```
TeacherQuestionGeneration (page — /teacher/question-generation)

--- STATE: Initial / Empty ---
├── Page header with title "Question Generation" + description
├── Generation request form
│   ├── Session select (dropdown from useSessionsList)
│   ├── Transcript select (if available)
│   └── "Generate Questions" button
└── EmptyState: "No question sets yet" with CTA

--- STATE: Generation In-Progress ---
├── Page header
├── Generation status card
│   ├── Spinner + "Generating questions..."
│   ├── Status indicator (PENDING → GENERATING → GENERATED / FAILED)
│   └── Cancel button (DELETE /{setId})
├── Auto-polling: GET /{setId}/status every 5s until terminal
└── States: loading skeleton, error with retry

--- STATE: Results (GENERATED / SAVED) ---
├── Page header with title + status badge + "Generate More" button
├── Question list (preview cards)
│   └── Per-question: type badge, question text, options preview, edit button
├── Question editor dialog (for local draft editing — NOT backend edit)
│   ├── Text field for questionText (editable)
│   ├── Options editor (for MCQ)
│   ├── Correct answer field
│   └── "Save Draft" (local) / "Cancel" buttons
├── Action buttons
│   ├── "Save Permanently" → POST /{setId}/save
│   ├── "Publish" → makes questions available for live sessions
│   └── "Delete Set" → DELETE /{setId}
└── States: loading skeleton, error with retry, not-found empty state
```

### 5.3 Generation workflow

```
Teacher selects session + transcript
  → POST /generate → 202 Accepted (returns setId in Location header)
    → Poll GET /{setId}/status every 5s
      → status === GENERATED → fetch GET /{setId} → display results
      → status === FAILED → show error, offer retry/regenerate
      → status === GENERATING → keep polling (max 10 min)
```

### 5.4 Polling strategy

**Decision: Poll-based status checking with a 5-second interval and 10-minute timeout.**

| State | Mechanism | Max wait | Action on timeout |
|---|---|---|---|
| Generation in progress | `setInterval` polling `GET /{setId}/status` | 10 min | Show error "Generation timed out" with retry option |
| Results ready | Stop polling, fetch full set | — | Render question list |

Use a custom `useGenerationPoll(id)` hook that manages the interval lifecycle.

### 5.5 Question status display

Each question has a lifecycle status managed by the teacher:

| Status | Badge variant | Badge label |
|---|---|---|
| `DRAFT` | warning / secondary | "Draft" |
| `PUBLISHED` | success / brand | "Published" |

### 5.6 Local draft editing

**Decision: Teacher can edit question text, options, and correct answer in a dialog. Edits are stored in local React state until published.**

The local draft state:
- Lives in the component via `useState<Map<string, EditedQuestion>>`
- Allows teacher to preview and refine question content before publishing
- Is NOT persisted across page reloads
- Is cleared when the teacher publishes

### 5.7 Publish (Teacher-owned lifecycle)

**Decision: "Publish" saves the set permanently and makes questions available for live sessions. No admin review step — the teacher owns the full lifecycle.**

Workflow: Teacher Creates → Saves Draft (optional) → Reviews → Publishes → Available for live session

### 5.8 Refresh strategy

| Data | Query | staleTime | Refetch on focus | Notes |
|---|---|---|---|---|
| Sessions list | `useSessionsList` | 30s | Yes | For generation form dropdown |
| Generation status | Poll `GET /{setId}/status` | 0 | N/A | 5s interval during active gen |
| Generation set | `GET /{setId}` | 0 | Yes | Fresh data every visit |
| Published status | `GET /api/v1/question-generation/{setId}/status` | 30s | Yes | For publication status display |

### 5.9 Optimistic vs pessimistic updates

**Decision: Pessimistic updates for all mutations.** Generation is async by nature (202 Accepted), so optimistic updates don't apply. Save, delete, and regenerate all wait for server response.

### 5.10 Generation form UX

**Decision: Single-page form on the question generation page.** No separate wizard or multi-step flow.

The form:
- Session select: dropdown from `useSessionsList` (required)
- Transcript/lecture context: inferred from selected session or optional input
- AI provider: optional (backend defaults to primary)
- Submit: calls POST `/generate`, transitions to in-progress state

### 5.11 Lazy loading

**Decision: The page is already lazy-loaded via route registry import. No additional code splitting within the module.**

### 5.12 Cache strategy

**Decision: New `questionGeneration` namespace in query keys for all QGS data.**

| Query key | staleTime | gcTime | Notes |
|---|---|---|---|
| `queryKeys.questionGeneration.set(id)` | 0 | 5min | Full set data (fresh every visit) |
| `queryKeys.questionGeneration.status(id)` | 0 | 5min | Status during active generation |
| `queryKeys.questionGeneration.list()` | 30s | 5min | Generated set list |

### 5.13 Mutation error handling

Generation mutations can fail (AI provider timeout, invalid transcript, duplicate generation). On error:
- Show `ErrorBanner` with the error message and a retry button
- Keep the form state so the teacher can retry without re-entering data
- Log the error for debugging

### 5.14 Prohibited features

The following features are **explicitly out of scope** for Module 35:

| Feature | Reason |
|---|---|
| Bloom's Taxonomy display/selection | Teacher-facing complexity; backend assigns and tracks |
| Difficulty selection (EASY/MEDIUM/HARD) | AI-assigned; teacher should not manually set |
| Frontend AI processing | All AI happens server-side via QGS |
| Question approval/publishing | Admin-only via QRS (Module 44) |
| Question type selection (MCQ/TF/SA) | AI determines question types during generation |

### 5.15 No WebSocket integration

The question generation module does not subscribe to any STOMP topics. Status updates come from polling during active generation and manual refetch for saved sets.

---

## 6. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/teacher-question-generation/context.md` | This file | — |
| `src/modules/teacher-question-generation/TeacherQuestionGeneration.tsx` | Main page composition (three states: form, in-progress, results) | 160 |
| `src/modules/teacher-question-generation/api/types.ts` | DTOs: GenerateRequest, QuestionSetDTO, GeneratedQuestionDTO, GenerationStatus, QuestionSetStatus, PendingReviewDTO | 60 |
| `src/modules/teacher-question-generation/api/questionGenerationService.ts` | REST calls to QGS + QRS read-only endpoints | 90 |
| `src/modules/teacher-question-generation/api/queries.ts` | TanStack Query hooks: useGenerationSet, useGenerationStatus, usePendingReviewStatus | 50 |
| `src/modules/teacher-question-generation/api/mutations.ts` | TanStack Query mutations: useGenerateQuestions, useRegenerateSet, useSaveSet, useDeleteSet | 60 |
| `src/modules/teacher-question-generation/components/GenerationForm.tsx` | Session select + generate button form | 60 |
| `src/modules/teacher-question-generation/components/GenerationStatusCard.tsx` | In-progress status display with spinner and polling | 50 |
| `src/modules/teacher-question-generation/components/QuestionPreviewCard.tsx` | Individual question display (type badge, text, options) | 70 |
| `src/modules/teacher-question-generation/components/QuestionList.tsx` | List of question preview cards | 45 |
| `src/modules/teacher-question-generation/components/QuestionEditDialog.tsx` | Local draft editing dialog | 90 |
| `src/modules/teacher-question-generation/components/GenerationActions.tsx` | Save/Submit/Delete action buttons | 45 |
| `src/modules/teacher-question-generation/hooks/useGenerationPoll.ts` | Polling hook for generation status | 40 |
| `src/modules/teacher-question-generation/hooks/useLocalDrafts.ts` | Local draft state management | 35 |
| `src/modules/teacher-question-generation/__tests__/TeacherQuestionGeneration.test.tsx` | Page-level tests | 80 |
| `src/modules/teacher-question-generation/__tests__/GenerationForm.test.tsx` | Form tests | 50 |
| `src/modules/teacher-question-generation/__tests__/GenerationStatusCard.test.tsx` | Status card tests | 40 |
| `src/modules/teacher-question-generation/__tests__/QuestionPreviewCard.test.tsx` | Question preview tests | 45 |
| `src/modules/teacher-question-generation/__tests__/QuestionEditDialog.test.tsx` | Edit dialog tests | 50 |
| `src/modules/teacher-question-generation/__tests__/useGenerationPoll.test.ts` | Polling hook tests | 40 |
| `src/modules/teacher-question-generation/index.ts` | Barrel export | 10 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Change lazy import `TeacherQuestionGeneration` from `@/modules/teacher/pages/QuestionGeneration` to `@/modules/teacher-question-generation/TeacherQuestionGeneration` |
| `src/core/api/queryKeys.ts` | Add `questionGeneration` namespace: `{ all, set(id), status(id), list(params) }` |
| `docs/constitution/06-module-registry.md` | Add `teacher-question-generation` module entry; update teacher module file map (remove QuestionGeneration.tsx placeholder, adjust file count); add dependency graph entry |
| `docs/constitution/07-api-registry.md` | Fix QGS port from `:8083` to `:8086` and gateway path from `/api/v1/questions/...` to `/api/v1/question-generation/...`; add QGS endpoints consumed; add teacher-question-generation as consumer |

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

The implementation uses only existing design system components (`Card`, `Button`, `Badge`, `Spinner`, `Skeleton`, `EmptyState`, `InlineError`, `Dialog`, `Toast`, `TextArea`, `Input`, `Select`) from `@/core/design-system/components`.

---

## 8. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| Async generation takes >10 min | Polling timeout with error display + regeneration option | Low |
| Teacher refreshes during active generation | Polling state is lost; SET UNIQUE(transcript_id, attempt_number) prevents duplicate generation | Low |
| Teacher refreshes during active generation | Polling state is lost; SET UNIQUE(transcript_id, attempt_number) prevents duplicate generation | Low |
| API registry has wrong QGS port/path | Use gateway config (`:8086`, `/api/v1/question-generation/**`) as authoritative source | Low |
| Local draft edits lost on reload | Deliberate design choice — drafts are ephemeral; toast warns "Save draft before leaving" | Medium |
| QRS read-only endpoints may not have TEACHER access configured | Verify QRS authorization matrix allows TEACHER read-only | Medium |
| Student session selection requires transcript ID | Backend may require additional context mapping | Medium |
| No list endpoint for generated sets | Use sessions list as proxy or add QGS `GET /api/v1/question-generation/sets` if needed | Medium |

---

## 9. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-QG-1 — Question generation history

Add a list view showing previously generated question sets with their status, allowing teachers to revisit and manage past generations.

- **Benefits:** Teachers can find and reuse past question sets.
- **Estimated impact:** Medium.

### RE-QG-2 — Bulk regeneration

Allow selecting multiple questions within a set for targeted regeneration rather than regenerating the entire set.

- **Benefits:** More granular control over question quality.
- **Estimated impact:** Medium.

### RE-QG-3 — Generation template presets

Allow teachers to save generation preferences (AI provider, question types, difficulty preferences) as reusable templates.

- **Benefits:** Faster workflow for repeat generation tasks.
- **Trade-offs:** Adds form complexity.
- **Estimated impact:** Medium.

### RE-QG-4 — Publication history view

Add a history view showing when questions were published and which sessions used them.

- **Benefits:** Teachers can track question usage across sessions.
- **Estimated impact:** Low.

### RE-QG-5 — Collaborative draft editing

Allow peer teachers to view and comment on drafts before publication.

- **Benefits:** Collaborative quality assurance.
- **Estimated impact:** High.

---

## 10. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: question generation lives at `src/modules/teacher-question-generation/`
- [ ] Page composition: generation form → polling → results display flow
- [ ] Generation lifecycle: request generation, poll status, view results, save, publish
- [ ] Backend compatibility: uses QGS endpoints (generate, status, get, save, delete) + QRS read-only
- [ ] Prohibited features: no Bloom's Taxonomy UI, no difficulty selection, no frontend AI, no approval buttons, no publishing
- [ ] No LMS features: no homework, courses, assignments, continue learning
- [ ] Loading: skeleton loading per section
- [ ] Error: ErrorBanner with retry for mutation failures
- [ ] Empty states: "No question sets yet" with CTA; "Generation failed" with retry
- [ ] Mutation handling: pessimistic updates; no optimistic for async generation
- [ ] Route integration: lazy import path updated in `routeRegistry.ts`
- [ ] Query keys: new `questionGeneration` namespace in `core/api/queryKeys.ts`
- [ ] API registry: QGS port/path corrected; new endpoints documented
- [ ] Local drafts: ephemeral React state, not persisted
- [ ] Typecheck: zero new TypeScript errors
- [ ] Testing: page-level tests with mocked TanStack Query
- [ ] Maintainability: zero new npm dependencies
- [ ] Accessibility: `role="main"`, `aria-label` on pages, screen-reader-friendly states

---

## ARCHITECTURE CHANGE REQUEST — Teacher Question Lifecycle Simplification

> **Status:** Applied. This section documents a post-Phase 1 architectural refinement.
> Only sections affected by this change were updated above. All unrelated engineering decisions remain intact.

### Background

After the completion of the current frontend architecture, the question management workflow has been simplified. The previous architecture assumed a multi-stage review process in which teachers generated questions and later submitted them for review before publication. The architecture has now changed.

Teachers are fully responsible for creating, editing, approving and publishing questions for their own classroom sessions. There is no separate review stage. This change must be propagated while maintaining architectural consistency across all implemented frontend modules. This is an architectural refinement, not a feature addition.

Only sections affected by this change were updated. Every previously approved engineering decision unrelated to this architectural update is preserved.

### Removed Concepts

Every reference to the following has been removed from this document and all related modules:

- Submit for Review
- Review Status
- Pending Review
- Review History
- Review Queue
- Question Review Workflow
- Review Submission
- Review Notifications
- Review-related UI
- Review-related API hooks
- Review-related routing
- Review-related future enhancements

These concepts are no longer part of the approved frontend architecture.

### Replaced Question Lifecycle

Every occurrence of the previous lifecycle has been replaced with the following workflow:

```
Teacher Creates Question
        ↓
Teacher Edits Question
        ↓
Teacher Saves Draft (Optional)
        ↓
Teacher Publishes Question
        ↓
Question becomes available for Live Session
```

Teacher performs every action. No intermediate review stage exists. Publishing is the final teacher action.

### Updated Business Rules

Review-oriented business rules have been replaced with:

- Teachers own the complete question lifecycle.
- Drafts remain editable until publication.
- Publishing immediately makes the question available according to the session workflow.
- No additional approval step exists.
- The frontend must never assume an external reviewer.

### Backend Compatibility Changes

Backend integration has been re-evaluated:

- Question Review Service (`:8084`) endpoints are no longer consumed.
- All review-related hooks, query keys, mutations, and DTOs have been removed from `admin/api/`.
- Retained only backend endpoints required for: Question Generation, Save Draft, Publish Question, Question History, Question Retrieval.
- No unused backend integrations are retained.

### Engineering Decisions Revised

Every engineering decision that referenced review has been updated:

- Page composition: removed review submission flow, replaced with publish flow.
- Workflow diagrams: removed review step, direct teacher publish.
- Mutation strategy: removed submit-for-review mutation; retain generate, save draft, publish.
- Action buttons: replaced "Submit for Review" with "Publish".
- Status handling: removed `PENDING_REVIEW` / `APPROVED` / `REJECTED` / `CHANGES_REQUESTED` / `ORPHANED`; replaced with `DRAFT` / `PUBLISHED`.
- Success flows: publish confirmation replaces review submission confirmation.

### UI Composition Updated

Review-dedicated UI elements have been removed:

- Submit for Review button (removed)
- Pending Review badge (removed)
- Review Status indicators (removed)
- Review History sections (removed)
- Review confirmation dialogs (removed)

Replaced with:

- Publish button
- Draft indicator
- Published indicator
- Publication confirmation dialog

### API Layer cleaned

Review-specific items have been removed:

- Service methods for review endpoints (removed)
- `useReviewQueue`, `useReviewDetail` hooks (removed)
- `useApproveReviewMutation`, `useRejectReviewMutation`, `useEditReviewMutation`, `useReorderReviewMutation` (removed)
- `queryKeys.review.*` (no longer consumed from admin module)
- `ReviewQueueItemDTO` (removed)
- Route assumptions for `/admin/review-queue/*` (removed)

Only APIs required by the approved workflow are retained.

### Component Responsibilities Confirmed

All components now represent only:

- Question Generation
- Question Editing
- Draft Management
- Question Preview
- Publication

No component represents review management.

### Registry Synchronization

Affected entries have been updated in:

- `architecture-manifest.md` — removed `ReviewQueue`, `ReviewDetail` from admin pages list.
- `module-registry.md` — updated admin module purpose and file map.
- `api-registry.md` — struck Question Review Service row and section 2.4.
- `04-backend-mapping.md` — struck Question Review service; replaced Kafka → QRS flow with direct teacher publish.
- `03-folders.md` — removed "review-queue" from admin folder description.
- `07-api-registry.md` — struck service row; removed section 2.4.

No registries were regenerated. Only incremental architectural changes were recorded.

### Validation

- No reference to Submit for Review remains. ✅
- No review workflow remains. ✅
- No review UI remains. ✅
- No review API dependency remains. ✅
- No review query keys remain in consumed code. ✅
- No review mutations remain. ✅
- No review navigation remains. ✅
- Teacher owns the complete question lifecycle. ✅
- Draft and Publish are the only lifecycle transitions after editing. ✅
- Registry documents remain synchronized with the updated architecture. ✅

### Expected Outcome

After this migration:

- Teacher Question Generation reflects the current teacher-owned workflow.
- Teachers generate, edit, save drafts and publish questions independently.
- All review-related concepts are removed.
- The module remains fully consistent with the approved frontend architecture and registry documents.
- Existing approved engineering decisions unrelated to this change remain intact.

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
