# Spandan Frontend — Publish Quiz Module (Context)

> Phase 1 deliverable — architecture analysis, registry analysis, backend
> compatibility, engineering decisions, files to create, files to modify,
> dependencies, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Publish Quiz — current state

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/admin/pages/Publish.tsx` | 17 | Placeholder card: "Publish workflow will render here." |

**No question selection, no session selection, no ordering, no preview, no publication mechanism exists today.** The page is purely decorative.

### 1.2 Existing question-related infrastructure

| Module | Capability |
|---|---|
| **Module 45 — Question Editor** | Manual question creation (MCQ, TF, SA). Defines `QuestionEditorFormValues` (questionText, questionType, options, correctAnswer). Exports `questionEditorService` with `save()` and `publish()` (publish to QGS). No question listing endpoint exists. |
| **Module 35 — Teacher Question Generation** | AI-generated question sets. Defines `QuestionType` (`MCQ \| TRUE_FALSE \| SHORT_ANSWER`), `GeneratedQuestionDTO` (questionText, options, correctAnswer, difficulty, questionType). |
| **queryKeys.ts** | `library` namespace pre-declared with `list(params)` and `detail(questionId)` keys — no consumer yet. |

### 1.3 Existing session infrastructure (Module 32)

| Hook | Source | Purpose |
|---|---|---|
| `useSessionsList(params)` | `@/modules/teacher/api/queries.ts` | Returns `OffsetPage<SessionDTO>` — staleTime 30s |
| `useSessionDetail(id)` | `@/modules/teacher/api/queries.ts` | Returns `SessionDTO` — disabled when id is undefined |
| `SessionDTO` | `@/modules/teacher/api/sessionsService.ts` | `{ id, title, courseId, teacherId, startsAt, endsAt, status, questionCount }` |

Statuses: `'draft' | 'scheduled' | 'live' | 'ended'`

### 1.4 Existing design system primitives

| Component | Import path |
|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody`, `CardFooter` | `@/core/design-system/components/Card` |
| `Button` (7 variants, 3 sizes, loading state) | `@/core/design-system/components/Button` |
| `Spinner` (4 sizes, `role="status"`) | `@/core/design-system/components/Spinner` |
| `Skeleton`, `CardSkeleton`, `TableSkeleton` | `@/core/design-system/components/Skeleton` |
| `Badge` | `@/core/design-system/components/Badge` |
| `EmptyState`, `InlineEmptyState` | `@/core/design-system/components/EmptyState` |
| `ErrorBanner`, `InlineError` | `@/core/design-system/components/ErrorBanner` |
| `Input`, `Textarea`, `Select`, `Label`, `FormControl`, `FormError`, `Checkbox` | `@/core/design-system/components/Form` |
| `Dialog` | `@/core/design-system/components/Dialog` |
| `Toast` | `@/core/design-system/components/Toast` |

### 1.5 Existing routing

| Concern | Detail |
|---|---|
| **Admin route** | `/admin/publish` — lazy `AdminPublish` from `@/modules/admin/pages/Publish` (17-line placeholder). Guard: `AuthGuard → RoleGuard(ADMIN)`. |
| **Teacher route** | No dedicated publish route exists under `/teacher/...`. |

### 1.6 Existing navigation

| Concern | Detail |
|---|---|
| **Admin nav** | `workspaceNavRegistry.ts` line 97: `{ id: 'admin-publish', label: 'Publish Quiz', to: '/admin/publish', icon: Send }` — already wired in "Administer" group. |
| **Teacher nav** | No "Publish Quiz" entry exists in the TEACHER nav tree. |

---

## 2. Registry Analysis

### 2.1 Module Registry drift

| Source | Registry claims | Actual |
|---|---|---|
| Admin module pages | `Publish.tsx` listed | 17-line placeholder — correct |
| Question library | Projected in queryKeys but no module or service | No implementation exists |

**Drift Notice:** The `library` query key namespace exists in `core/api/queryKeys.ts` but is not consumed by any module. Module 46 will be its first consumer. A Question Library API endpoint must be provisioned (see Section 3).

### 2.2 API Registry — Publish Quiz endpoints needed

| Method | Path | Status | Notes |
|---|---|---|---|
| `GET` | `/api/v1/questions/library` | ❌ **Must be added** | Lists published questions available for publication. Returns paginated list of question summaries (id, questionText, questionType, correctAnswer). |
| `GET` | `/api/v1/sessions` | ✅ Pre-existing | Lists sessions for selection; filter by `status=live` or all. Consumed via `useSessionsList` from teacher API. |
| `POST` | `/api/v1/quiz/{sessionId}/questions` | ❌ **Must be added** | Publishes an ordered set of questions to a live session. Request: `{ questionIds: string[] }`. Response: `{ sessionId, questionCount, order: number[] }`. |
| `POST` | `/api/v1/auth/me` | ✅ Pre-existing | Teacher identity via `useProfile` or `useAuthStore`. |

### 2.3 Query Keys (from `core/api/queryKeys.ts`)

Existing relevant keys:
```ts
library: {
  all: ['library'] as const,
  list: (params: ListParams = {}) => [...queryKeys.library.all, 'list', params] as const,
  detail: (questionId: string) => [...queryKeys.library.all, 'detail', questionId] as const,
}

polling: {
  sessions: {
    list: (params: ListParams = {}) => [...queryKeys.polling.all, 'sessions', params] as const,
    detail: (sessionId: string) => [...queryKeys.polling.all, 'sessions', sessionId] as const,
  },
}
```

New keys to add:
```ts
publish: {
  all: ['publish'] as const,
  sessionQuestions: (sessionId: string) => [...queryKeys.publish.all, 'session', sessionId] as const,
}
```

### 2.4 Referenced Modules — Compatibility Check

| Module | Status | Notes |
|---|---|---|
| **Module 45: Question Editor** | ✅ Complete | `QuestionEditorFormValues`, `QuestionType` — reused for display; no listing service yet |
| **Module 32: Teacher Sessions** | ✅ Complete | `useSessionsList`, `SessionDTO`, `sessionsService` — reused for session selection |
| **Module 35: Teacher Question Generation** | ✅ Complete | `QuestionType` enum — reused |
| **Module 21: Authentication** | ✅ Complete | `useAuthStore` for teacher identity |

---

## 3. Backend Compatibility Analysis

### 3.1 Endpoints consumed by Publish Quiz

| Method | Path | Used by | Status |
|---|---|---|---|
| `GET` | `/api/v1/questions/library` | `useQuestionsLibrary` (new) | ❌ **Must be added** — lists questions eligible for publication |
| `GET` | `/api/v1/sessions` | `useSessionsList` (existing) | ✅ Pre-existing — Polling Service `:8082` |
| `POST` | `/api/v1/quiz/{sessionId}/questions` | `usePublishQuestionsMutation` (new) | ❌ **Must be added** — publishes ordered questions to a session |

### 3.2 New endpoint specification: `GET /api/v1/questions/library`

**Purpose:** List questions available for publication (created via Module 45).

**Query params:** `page`, `pageSize`, `search` (optional text search on questionText)

**Response shape:**
```ts
interface QuestionLibraryItem {
  id: string;
  questionText: string;
  questionType: QuestionType;
  correctAnswer: string;
  createdAt: Iso8601Date;
  publishedToSessionId?: string; // null if not yet published to any session
}
```

Response wrapper: `OffsetPage<QuestionLibraryItem>`

**Backend ownership:** Question Generation Service (`:8086`)

### 3.3 New endpoint specification: `POST /api/v1/quiz/{sessionId}/questions`

**Purpose:** Publish an ordered set of questions to a live session. After this call, the questions appear in the session's poll sequence.

**Request shape:**
```ts
interface PublishQuestionsRequest {
  questionIds: string[];
}
```

**Response shape:**
```ts
interface PublishQuestionsResponse {
  sessionId: string;
  questionCount: number;
  order: number[];
  status: 'PUBLISHED';
}
```

**Backend ownership:** Polling Service (`:8082`)

### 3.4 Backend compatibility verdict

**Partially compatible.** Session listing endpoint is pre-existing. Two new endpoints must be added: Question Library listing (QGS) and Publish Questions to Session (Polling Service). Both are documented in the API registry with the `— **must be added**` annotation.

---

## 4. Engineering Decisions

> 14 decisions. Each: Decision → Reason → Alternatives → Rejected → Impact.

### D-1 — Route placement: teacher workspace (not admin)

**Decision:** Register Publish Quiz under `/teacher/publish` with role gate `TEACHER`. The existing admin placeholder (`/admin/publish`) becomes a re-export pointing to the new module.

**Reason:** The business specification requires teachers to publish their own questions to live sessions. This is a teacher tool. The admin workspace's Publish placeholder was a pre-specification stub.

**Rejected:** Keep under admin with ADMIN gate (contradicts teacher-self-service workflow), create under admin with TEACHER+ADMIN gate (confusing navigation).

**Impact:** New route `id: teacher-publish`, path `/teacher/publish`, guard `AuthGuard → RoleGuard(TEACHER)`. Admin placeholder re-exports the same component. Nav tree in teacher workspace gets a new entry.

### D-2 — Module location: `modules/publish-quiz/`

**Decision:** Create `src/modules/publish-quiz/` as a feature module. Peer to `question-editor/` and `teacher-question-generation/`.

**Reason:** The publish wizard is a standalone feature — it selects questions, selects sessions, orders, previews, and publishes. It is not a sub-feature of question editing (which is creation-focused) or session management (which is lifecycle-focused).

**Rejected:** Merge into `question-editor/` (different concern — editing vs publishing), merge into `teacher-sessions/` (different lifecycle — session management vs question assignment).

**Impact:** Clean module boundary. 8 source files + 6 test files.

### D-3 — Wizard architecture: single-page multi-step with step state

**Decision:** Implement the five steps as sections within a single page, driven by a `step` state variable (0-4). Each step renders independently, sharing wizard-level state via a single object (`WizardState`).

**Reason:** Five-step wizards in SPAs benefit from a single page — no route changes between steps, no flash of loading content, state is maintained in memory. Steps can be lazy-rendered with `React.lazy()` for code splitting.

**Rejected:** Five separate routes (overhead, state must be lifted to URL params or context), modal-per-step (context-switching), single monolithic component (cognitive load).

**Impact:** A `WizardState` interface holds: `selectedQuestionIds: string[]`, `selectedSessionId: string | null`, `questionOrder: string[]`. Steps read/write via a shared `useWizardNavigation` hook.

### D-4 — Step navigation: forward/back with validation per step

**Decision:** "Next" is disabled until the current step's selection is valid. "Back" returns to the previous step without clearing state. The final step shows "Publish" instead of "Next".

**Validation per step:**
- Step 0 (Select Questions): at least one question selected
- Step 1 (Select Session): a session is selected
- Step 2 (Arrange Order): at least one question in order (always true if step 0 passed)
- Step 3 (Preview): no validation (read-only)
- Step 4 (Publish): calls the API, shows result

**Rejected:** Free navigation between steps (inconsistent state), auto-advance (surprising).

**Impact:** Step indicators at the top show completed/current/upcoming status. Back/Next buttons at the bottom.

### D-5 — Question library: create `questionLibraryService` (new)

**Decision:** Create `api/questionLibraryService.ts` with a `list()` method calling `GET /api/v1/questions/library`. Wrap in `useQuestionsLibrary()` query hook. The service supports search and pagination.

**Reason:** Module 45 does not expose a listing endpoint. A new service is needed. The `library` query key namespace already exists in `queryKeys.ts`.

**Rejected:** Reuse `questionEditorService` (no list method), reuse `questionGenerationService` (returns AI-generated sets, not manually created questions).

**Impact:** 1 new service file + 1 new query hook file + 1 new mutation file.

### D-6 — Question selection UX: checkbox list with multi-select and search

**Decision:** Render questions as a paginated list with checkboxes. Header shows selected count. Search bar filters by `questionText`. "Select All" toggle on current page. Loading: `TableSkeleton`. Empty: `EmptyState`. Error: `ErrorBanner` with retry.

**Reason:** Multi-selection is required. A checkbox-per-row pattern is the most accessible and predictable multi-select UI.

**Rejected:** Drag-to-select (desktop-only, accessibility issues), tag/autocomplete select (poor for browsing many items), card grid with select overlay (slower for list scanning).

**Impact:** `QuestionSelector` component with search bar, checkbox rows, pagination, and selection state badge in header.

### D-7 — Session selection UX: radio card list filtered by active sessions

**Decision:** Display sessions as a list of lightweight cards showing `title`, `status` badge, `startsAt` date, and `questionCount`. Each card has a radio button. Only `live` and `scheduled` sessions are shown (filtered client-side from `useSessionsList`).

**Reason:** Teachers publish to ongoing or upcoming sessions, not ended drafts. A radio-card layout is scannable and touch-friendly. Lightweight summaries avoid fetching session detail for every item.

**Rejected:** Dropdown select (poor for comparing multiple sessions), modal with detail view (context switch).

**Impact:** `SessionSelector` component with card list, radio selection, client-side status filter.

### D-8 — Question ordering UX: drag-and-drop + up/down buttons

**Decision:** Selected questions display in a draggable list using the HTML5 Drag and Drop API (native, no library). Each item also has up/down arrow buttons as a keyboard-accessible alternative.

**Reason:** Drag-and-drop is the expected interaction for reordering. Native HTML5 DnD avoids a new dependency. Up/down arrow buttons provide keyboard accessibility.

**Rejected:** `react-beautiful-dnd` / `@dnd-kit` (new dependency), numbered input fields (tedious for many items), sort-by-field (not drag-and-drop).

**Impact:** `QuestionOrderEditor` component with drag handles, up/down buttons, `aria-grabbed` attributes, keyboard event handlers.

### D-9 — Preview step: read-only summary card

**Decision:** The preview step displays a card showing:
- Selected session title + status badge
- Ordered list of questions (type badge, question text, correct answer)
- Publication sequence number next to each question
- "Back" and "Publish" buttons

All content is read-only. No editing is possible from preview.

**Rejected:** Editable preview (contradicts "read-only" business rule), no preview (teacher can't verify before publishing).

**Impact:** `PublicationPreview` component renders the full wizard state in a read-only card layout.

### D-10 — Publish mutation: `usePublishQuestionsMutation`

**Decision:** Create a mutation hook that calls `POST /api/v1/quiz/{sessionId}/questions` with `{ questionIds: string[] }`. On success, show a success state with a summary and a "Back to Dashboard" button. On error, show `ErrorBanner` with retry.

**Reason:** The publish action is the terminal step. After success, the wizard is "done" — teacher can dismiss or navigate away.

**Rejected:** Auto-redirect on success (teacher may want to see confirmation), redirect to live monitoring (context switch).

**Impact:** Success state with confetti-style UI (green checkmark + summary), dismissable. Navigate to dashboard or sessions on action.

### D-11 — Wizard state management: `useWizardState` hook (useReducer)

**Decision:** Use `useReducer` with a typed `WizardState` and `WizardAction` discriminated union. Actions: `SELECT_QUESTIONS`, `SELECT_SESSION`, `REORDER_QUESTIONS`, `RESET`.

```ts
interface WizardState {
  step: number;
  selectedQuestionIds: string[];
  selectedSessionId: string | null;
  questionOrder: string[];
}
```

**Reason:** The wizard has cross-step state that multiple components read/write. `useReducer` provides predictable state transitions without a global store.

**Rejected:** Zustand store (overkill for a single page), React Context (re-render concerns without selectors), URL search params (step state in URL is fragile).

**Impact:** One `useWizardState` hook used by `PublishWizard.tsx`. Children receive read-only state + action dispatchers via props.

### D-12 — Responsive layout

**Decision:** Single-column layout on mobile, wider content area on desktop. Step indicator renders as horizontal stepper on desktop, dropdown/collapsible on mobile.

| Breakpoint | Layout |
|---|---|
| `< 768px` (mobile) | Full-width single column, step indicator as "Step X of 5" text |
| `≥ 768px` (tablet) | Step indicator as horizontal numbered steps, single column content |
| `≥ 1024px` (desktop) | Step indicator + content in max-w-3xl centered container |

**Rejected:** Side-by-side step listing (too narrow on mobile), tab-based steps (hides step sequence).

**Impact:** `StepIndicator` component adapts to viewport. Content area has responsive padding.

### D-13 — Error handling: per-step validation + API error banner

**Decision:** Each step validates its selection before allowing "Next". API errors from the publish mutation display as `ErrorBanner`. Field-level errors don't apply (no forms with text inputs in this module).

**Validation rules:**
- Step 0: `selectedQuestionIds.length > 0`
- Step 1: `selectedSessionId !== null`
- Step 2: Always valid after step 0 pass
- Step 3: No validation
- Step 4: Mutation error handling only

**Rejected:** Toast for validation errors (needs inline context), form-level validation library (no text inputs to validate).

**Impact:** "Next" button disabled state derived from `canProceed()` on current step.

### D-14 — Zero new npm dependencies

**Decision:** Use only existing packages — `@tanstack/react-query`, `lucide-react`, and design system primitives. No drag-and-drop library — use native HTML5 Drag and Drop API.

**Reason:** All needed libraries are already in `package.json`. Native DnD avoids a ~15KB dependency.

**Rejected:** Any new dependency.

**Impact:** No `package.json` changes.

---

## 5. Publish Wizard Architecture

### 5.1 Wizard steps

```
┌─────────────────────────────────────────────────────────────────┐
│  ○ Step 1  ● Step 2  ○ Step 3  ○ Step 4  ○ Step 5             │
│  Select      Select    Arrange   Preview   Publish              │
│  Questions   Session   Order                                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  [Step content — varies by step]                                 │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│  [Back]                                            [Next/Publish]│
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 Step 1 — Select Questions

```
┌──────────────────────────────────────────────────────────┐
│ Select Questions                         3 selected      │
├──────────────────────────────────────────────────────────┤
│ [Search questions…]                          [Search]    │
├──────────────────────────────────────────────────────────┤
│ ☐ What is the capital of France?       MCQ  [Select All] │
│ ☑ Solve for x: 2x + 5 = 15             SA               │
│ ☑ The sky is blue.                     TF               │
│ ☐ Name three types of clouds.          SA               │
│ ...                                                       │
├──────────────────────────────────────────────────────────┤
│ [Page 1 of 5]                                    [→]    │
└──────────────────────────────────────────────────────────┘
```

### 5.3 Step 2 — Select Session

```
┌──────────────────────────────────────────────────────────┐
│ Select Live Session                                      │
├──────────────────────────────────────────────────────────┤
│ ○ Math Quiz — Grade 5A              Live   Today 10:00  │
│ ○ Science Quiz — Grade 5B         Scheduled  Tomorrow    │
│ ● History Review — Grade 6A         Live   Today 14:00  │
│ ○ Geography Quiz — Grade 5A       Scheduled  Next Week   │
└──────────────────────────────────────────────────────────┘
```

### 5.4 Step 3 — Arrange Order

```
┌──────────────────────────────────────────────────────────┐
│ Arrange Question Order                                   │
├──────────────────────────────────────────────────────────┤
│ ⠿ 1. What is the capital of France?         ↑↓  [Drag]  │
│ ⠿ 2. The sky is blue.                       ↑↓  [Drag]  │
│ ⠿ 3. Solve for x: 2x + 5 = 15              ↑↓  [Drag]  │
├──────────────────────────────────────────────────────────┤
│ Drag to rearrange. Use ↑↓ buttons for keyboard access.   │
└──────────────────────────────────────────────────────────┘
```

### 5.5 Step 4 — Preview

```
┌──────────────────────────────────────────────────────────┐
│ Publication Preview                                      │
├──────────────────────────────────────────────────────────┤
│ Session: History Review — Grade 6A               Live    │
│                                                          │
│ Questions (3):                                           │
│                                                          │
│  1. What is the capital of France?            MCQ        │
│     Correct: B. Paris                                    │
│                                                          │
│  2. The sky is blue.                          TF         │
│     Correct: True                                        │
│                                                          │
│  3. Solve for x: 2x + 5 = 15                 SA         │
│     Correct: 5                                           │
│                                                          │
│ [Back]                                      [Publish]    │
└──────────────────────────────────────────────────────────┘
```

### 5.6 Step 5 — Publish (result)

```
┌──────────────────────────────────────────────────────────┐
│ ✅ Published Successfully                                │
├──────────────────────────────────────────────────────────┤
│ Session: History Review — Grade 6A                       │
│ Questions published: 3                                   │
│ Status: Live                                             │
│                                                          │
│ [Back to Dashboard]    [View Session]                    │
└──────────────────────────────────────────────────────────┘
```

---

## 6. State Management

### 6.1 WizardState shape

```ts
interface WizardState {
  step: number;                    // 0-4
  selectedQuestionIds: string[];   // question IDs selected in step 0
  selectedSessionId: string | null; // session ID selected in step 1
  questionOrder: string[];         // ordered question IDs (default = selection order)
}
```

### 6.2 Actions

```ts
type WizardAction =
  | { type: 'SELECT_QUESTIONS'; questionIds: string[] }
  | { type: 'SELECT_SESSION'; sessionId: string }
  | { type: 'REORDER_QUESTIONS'; questionOrder: string[] }
  | { type: 'NEXT_STEP' }
  | { type: 'PREV_STEP' }
  | { type: 'GO_TO_STEP'; step: number }
  | { type: 'RESET' };
```

### 6.3 State transitions

```
SELECT_QUESTIONS  → selectedQuestionIds updated, questionOrder reset to selection order
SELECT_SESSION    → selectedSessionId set
REORDER_QUESTIONS → questionOrder updated
NEXT_STEP         → step += 1 (only if canProceed())
PREV_STEP         → step -= 1 (only if step > 0)
GO_TO_STEP        → step = n (only if n is completed or current)
RESET             → all state back to defaults, step = 0
```

---

## 7. Data Flow

```
PublishWizard (page)
│
├── useWizardState() ──→ step, selectedQuestionIds, selectedSessionId, questionOrder, dispatch
│
├── Step 1: QuestionSelector
│   ├── useQuestionsLibrary({ page, search }) ──→ GET /api/v1/questions/library
│   ├── Checkbox list + search bar
│   └── dispatch({ type: 'SELECT_QUESTIONS', questionIds })
│
├── Step 2: SessionSelector
│   ├── useSessionsList({}) ──→ GET /api/v1/sessions
│   ├── → filter(status === 'live' || status === 'scheduled')
│   ├── Radio card list
│   └── dispatch({ type: 'SELECT_SESSION', sessionId })
│
├── Step 3: QuestionOrderEditor
│   ├── Maps selectedQuestionIds → questions from step 1 data
│   ├── Drag-and-drop reorder
│   └── dispatch({ type: 'REORDER_QUESTIONS', questionOrder })
│
├── Step 4: PublicationPreview
│   ├── Read-only render of full wizard state
│   └── No dispatches
│
└── Step 5: PublishAction
    ├── usePublishQuestionsMutation()
    ├── POST /api/v1/quiz/{sessionId}/questions { questionIds: questionOrder }
    ├── On success → show confirmation
    └── On error → show ErrorBanner with retry
```

---

## 8. File Structure

```
src/modules/publish-quiz/
├── CONTEXT.md                                    # This file
├── index.ts                                      # Barrel export (after implementation)
├── PublishWizard.tsx                              # Page composition — step routing + state management
├── types.ts                                      # WizardState, WizardAction, DTOs
├── api/
│   ├── index.ts                                  # Barrel
│   ├── questionLibraryService.ts                 # GET /api/v1/questions/library
│   ├── publishService.ts                         # POST /api/v1/quiz/{sessionId}/questions
│   ├── queries.ts                                # useQuestionsLibrary, useSessionsList re-export
│   └── mutations.ts                              # usePublishQuestionsMutation
├── components/
│   ├── StepIndicator.tsx                          # Horizontal step progress indicator
│   ├── QuestionSelector.tsx                       # Step 1: multi-select question list
│   ├── SessionSelector.tsx                        # Step 2: radio card session list
│   ├── QuestionOrderEditor.tsx                    # Step 3: drag-and-drop reorder
│   ├── PublicationPreview.tsx                     # Step 4: read-only preview card
│   ├── PublishResult.tsx                          # Step 5: success/error result
│   └── WizardNavigation.tsx                       # Back/Next/Publish buttons
├── hooks/
│   └── useWizardState.ts                          # useReducer-based wizard state
└── __tests__/
    ├── PublishWizard.test.tsx                     # Page integration test
    ├── QuestionSelector.test.tsx                  # Question selection test
    ├── SessionSelector.test.tsx                   # Session selection test
    ├── QuestionOrderEditor.test.tsx               # Reorder test
    ├── PublicationPreview.test.tsx                # Preview render test
    ├── publishService.test.ts                     # API service test
    └── useWizardState.test.ts                     # State reducer test
```

---

## 9. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/publish-quiz/CONTEXT.md` | This file | — |
| `src/modules/publish-quiz/types.ts` | WizardState, WizardAction, DTOs | 55 |
| `src/modules/publish-quiz/PublishWizard.tsx` | Page composition — step routing + wizard state | 80 |
| `src/modules/publish-quiz/api/questionLibraryService.ts` | REST call for question library listing | 25 |
| `src/modules/publish-quiz/api/publishService.ts` | REST call for publish-to-session | 20 |
| `src/modules/publish-quiz/api/queries.ts` | useQuestionsLibrary query hook | 30 |
| `src/modules/publish-quiz/api/mutations.ts` | usePublishQuestionsMutation hook | 25 |
| `src/modules/publish-quiz/api/index.ts` | Barrel | 5 |
| `src/modules/publish-quiz/hooks/useWizardState.ts` | useReducer wizard state hook | 45 |
| `src/modules/publish-quiz/components/StepIndicator.tsx` | Horizontal step progress indicator | 35 |
| `src/modules/publish-quiz/components/QuestionSelector.tsx` | Multi-select question list with search | 90 |
| `src/modules/publish-quiz/components/SessionSelector.tsx` | Radio card session list | 60 |
| `src/modules/publish-quiz/components/QuestionOrderEditor.tsx` | Drag-and-drop reorder | 80 |
| `src/modules/publish-quiz/components/PublicationPreview.tsx` | Read-only preview | 65 |
| `src/modules/publish-quiz/components/PublishResult.tsx` | Success/error result | 40 |
| `src/modules/publish-quiz/components/WizardNavigation.tsx` | Back/Next/Publish buttons | 45 |
| `src/modules/publish-quiz/__tests__/PublishWizard.test.tsx` | Page integration test | 70 |
| `src/modules/publish-quiz/__tests__/QuestionSelector.test.tsx` | Question selection test | 50 |
| `src/modules/publish-quiz/__tests__/SessionSelector.test.tsx` | Session selection test | 40 |
| `src/modules/publish-quiz/__tests__/QuestionOrderEditor.test.tsx` | Reorder test | 45 |
| `src/modules/publish-quiz/__tests__/PublicationPreview.test.tsx` | Preview render test | 40 |
| `src/modules/publish-quiz/__tests__/publishService.test.ts` | API service test | 30 |
| `src/modules/publish-quiz/__tests__/useWizardState.test.ts` | State reducer test | 35 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Add teacher route `/teacher/publish` → `@/modules/publish-quiz/PublishWizard`. Change admin route import from `@/modules/admin/pages/Publish` to `@/modules/publish-quiz/PublishWizard` (re-export). |
| `src/modules/admin/pages/Publish.tsx` | Replace 17-line placeholder with re-export from `@/modules/publish-quiz/PublishWizard` |
| `src/core/api/queryKeys.ts` | Add `publish` namespace with `all`, `sessionQuestions(sessionId)` keys |
| `src/core/navigation/registry/workspaceNavRegistry.ts` | Add "Publish Quiz" nav item under teacher "Classroom" group |
| `docs/constitution/06-module-registry.md` | Add Module 46 entry; update file counts; add dependency graph entry |
| `docs/constitution/07-api-registry.md` | Add `GET /api/v1/questions/library` and `POST /api/v1/quiz/{sessionId}/questions` endpoint rows |

### No files to remove

The admin `Publish` route entry is preserved; only the lazy import path changes.

---

## 10. Dependencies

**Zero new npm dependencies.** All needed packages are already in `package.json`:

```json
"react": "^18.3.1",
"react-router-dom": "^6.27.0",
"@tanstack/react-query": "^5.59.0",
"zustand": "^4.5.5",
"lucide-react": "^0.453.0"
```

Uses existing design system: `Card`, `Button`, `Badge`, `Spinner`, `Skeleton`, `EmptyState`, `ErrorBanner`, `Input`, `Select`, `Checkbox`, `SearchInput` from `@/core/design-system/components`.

Uses existing hooks: `useSessionsList` from `@/modules/teacher/api`, `useSessionDetail` from `@/modules/teacher/api`.

Native HTML5 Drag and Drop API — no third-party DnD library.

---

## 11. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| `GET /api/v1/questions/library` endpoint missing in backend | Frontend implements service; backend must add before integration testing; documented in API registry | High |
| `POST /api/v1/quiz/{sessionId}/questions` endpoint missing in backend | Frontend implements mutation; backend must add before integration testing; documented in API registry | High |
| Module 45 publish endpoint vs Module 46 publish endpoint collision | Module 45 publishes a single set to QGS; Module 46 publishes selected questions to a session. Different endpoints, different services. Document clearly. | Low |
| Native HTML5 Drag and Drop has inconsistent behavior across browsers | Test on Chrome, Firefox, Safari, Edge. Add up/down buttons as accessible fallback. | Medium |
| Session list may include ended/draft sessions that should not be selectable | Client-side filter to `status === 'live' \|\| status === 'scheduled'`; backend should also validate | Low |
| Selected questions need to persist their data (questionText, type) across wizard steps | Store question data in component state from step 1 query result; pass as props to later steps | Low |
| Admin route drift — existing placeholder users expect admin tool | Admin route re-exports same component; both roles can access via different URLs | Low |
| No question library listing in backend | Documented as required backend addition; no frontend workaround possible | High |

---

## 12. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: module at `src/modules/publish-quiz/`
- [ ] Five-step wizard: Select Questions → Select Session → Arrange Order → Preview → Publish
- [ ] Question selection: multi-select with search, pagination, loading/empty/error states
- [ ] Session selection: radio card list, filter active sessions, loading/empty/error states
- [ ] Question ordering: drag-and-drop + keyboard up/down, loading state while reordering
- [ ] Preview: read-only summary of session + ordered questions
- [ ] Publication: API call with success/error result, confirmation screen
- [ ] Prohibited features: no question editing, no rich editing, no approval workflow, no review queue, no live session management, no analytics, no notification workflows
- [ ] State management: useReducer-based WizardState with typed actions
- [ ] Loading: skeleton per step data fetch
- [ ] Error: ErrorBanner with retry for API failures; validation lock on Next button
- [ ] Empty state: "No questions found" (step 1), "No active sessions" (step 2)
- [ ] Responsive layout: single-column mobile, stepper desktop
- [ ] Route: `/teacher/publish` (teacher workspace) + `/admin/publish` (re-export)
- [ ] Tests: 7 test files covering wizard, selectors, preview, API service, state reducer
- [ ] Registry updates: module-registry, api-registry, queryKeys, routeRegistry, navRegistry
- [ ] Typecheck: zero new TypeScript errors
- [ ] Accessibility: ARIA labels, keyboard nav, focus management, drag-and-drop screen reader support
- [ ] Zero new npm dependencies

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
