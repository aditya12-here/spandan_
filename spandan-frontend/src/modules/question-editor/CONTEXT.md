# Spandan Frontend — Question Editor Module (Context)

> Phase 1 deliverable — architecture analysis, registry analysis, backend
> compatibility, engineering decisions, files to create, files to modify,
> dependencies, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Question Editor — current state

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/admin/pages/QuestionEditor.tsx` | 17 | Placeholder card: "Question editor will render here." |

**No form, no preview, no validation, no publication mechanism exists today.** The page is purely decorative.

### 1.2 Existing question-related infrastructure

| Module | Capability |
|---|---|
| **Module 35 — Teacher Question Generation** | AI-generated question sets from session transcripts. Defines `QuestionType` (`MCQ | TRUE_FALSE | SHORT_ANSWER`), `GeneratedQuestionDTO` (questionText, options, correctAnswer, difficulty, questionType). Provides QGS REST client for `generate`, `status`, `set`, `save`, `regenerate`, `delete`. |
| **Module 30 — Teacher Module** | `useTeacherSession()` facade, `useSessionsList()` for session dropdowns. |
| **Module 21 — Authentication** | `useAuthStore` for user identity, role gating. |

### 1.3 Existing design system primitives

| Component | Import path |
|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody` | `@/core/design-system/components/Card` |
| `Button` (7 variants, 3 sizes, loading state) | `@/core/design-system/components/Button` |
| `Spinner` (4 sizes, `role="status"`) | `@/core/design-system/components/Spinner` |
| `Skeleton`, `CardSkeleton` | `@/core/design-system/components/Skeleton` |
| `Badge` | `@/core/design-system/components/Badge` |
| `EmptyState`, `InlineEmptyState` | `@/core/design-system/components/EmptyState` |
| `ErrorBanner`, `InlineError` | `@/core/design-system/components/ErrorBanner` |
| `Input`, `Textarea`, `Select`, `Label`, `FormControl`, `FormError` | `@/core/design-system/components/Form` |

### 1.4 Existing routing

| Concern | Detail |
|---|---|
| **Admin route** | `/admin/question-editor` — lazy `AdminQuestionEditor` from `@/modules/admin/pages/QuestionEditor` (placeholder). Guard: `AuthGuard → RoleGuard(ADMIN)`. |
| **Teacher route** | No dedicated question editor route exists under `/teacher/...`. The Question Generation page (`/teacher/question-generation`) is an AI-generation tool, not a manual editor. |

### 1.5 Existing form infrastructure

| Library | Available in `package.json`? |
|---|---|
| `react-hook-form` | ✅ `^7.81.0` |
| `@hookform/resolvers` | ✅ `^5.4.0` |
| `zod` | ✅ `^4.4.3` |
| `common/validation/` | ✅ Zod schemas + RHF integration (`useValidatedForm`) |

---

## 2. Registry Analysis

### 2.1 Module Registry — drift check

| Source | Registry claims | Actual |
|---|---|---|
| Admin module pages | QuestionEditor.tsx listed | 17-line placeholder — correct |
| Teacher question generation | Listed under Module 35 | Fully implemented |

**Drift Notice:** The Question Editor is registered under the Admin workspace (`/admin/question-editor`) with role gate ADMIN. However, the approved business specification requires this to be a **teacher** feature — teachers create, edit, preview, and publish their own questions without approval. See Section 8 (Drift Resolution).

### 2.2 API Registry — Question Editor endpoints

| Method | Path | Status | Notes |
|---|---|---|---|
| `POST` | `/api/v1/question-generation/save` | ✅ Pre-existing (QGS) | Saves a question set; used by Module 35 for persisting AI-generated sets. Will be reused for manual creation. |
| `POST` | `/api/v1/question-generation/publish` | ❌ **Must be added** | Publishes a saved question set so it becomes available for classroom use. No such endpoint exists today — publication in Module 35 is implicit on save. The Question Editor needs an explicit publish action. |
| `GET` | `/api/v1/question-generation/questions` | ❌ **Must be added** | Lists previously created/published questions for the editing library. Alternatively, could reuse QGS list/status endpoints. |
| `POST` | `/api/v1/auth/me` | ✅ Pre-existing | Teacher identity via `useProfile` or `useAuthStore`. |

### 2.3 Query Keys (from `core/api/queryKeys.ts`)

Current relevant keys:
```ts
questionGeneration: {
  all: ['question-generation'] as const,
  set: (id: string) => [...queryKeys.questionGeneration.all, 'set', id] as const,
  status: (id: string) => [...queryKeys.questionGeneration.all, 'status', id] as const,
  list: (params: ListParams) => [...queryKeys.questionGeneration.all, 'list', params] as const,
}
```

**Missing:** Question-editor-specific keys. New keys to add:
```ts
questions: {
  all: ['questions'] as const,
  list: (params: ListParams) => [...queryKeys.questions.all, 'list', params] as const,
  detail: (id: string) => [...queryKeys.questions.all, 'detail', id] as const,
}
```

### 2.4 Referenced Modules — Compatibility Check

| Module | Status | Notes |
|---|---|---|
| **Module 35: Teacher Question Generation** | ✅ Complete | DTOs (`QuestionType`, `GeneratedQuestionDTO`), QGS service, hooks — all reusable |
| **Module 21: Authentication** | ✅ Complete | `useAuthStore` for teacher identity |
| **Module 30: Teacher Module** | ✅ Complete | `useTeacherSession` for teacher context |
| **Module 31: Teacher Dashboard** | ✅ Complete | May link to question editor from dashboard |

---

## 3. Backend Compatibility Analysis

### 3.1 Endpoints consumed by Question Editor

| Method | Path | Used by | Status |
|---|---|---|---|
| `POST` | `/api/v1/question-generation/save` | `useSaveMutation` (new, wrapping existing service) | ✅ Pre-existing — QGS `:8086` expects `QuestionSetDTO` |
| `POST` | `/api/v1/question-generation/publish` | `usePublishMutation` (new) | ❌ **Must be added to backend** — publishes a question set to make it available in classrooms |
| `GET` | `/api/v1/auth/me` | `useAuthStore` (already available) | ✅ Pre-existing |

### 3.2 New endpoint specification: `POST /api/v1/question-generation/publish`

**Purpose:** Publish a saved question set. After publication, the set is available for use in live sessions.

**Request shape:**
```ts
interface PublishRequest {
  setId: string;
}
```

**Response shape:**
```ts
interface PublishResponse {
  setId: string;
  publishedAt: string;  // ISO 8601
  status: 'PUBLISHED';
}
```

**Backend ownership:** Question Generation Service (`:8086`, currently mapped to port 8086 — note potential conflict with Analytics Service at `:8086`; assume QGS has unique port in deployment).

### 3.3 Backend compatibility verdict

**Partially compatible.** The save endpoint is pre-existing. The publish endpoint must be added to QGS. The question creation itself (building the `QuestionSetDTO`) is done entirely on the frontend — no new "create question" endpoint is needed because QGS save already accepts a complete `QuestionSetDTO`.

---

## 4. Engineering Decisions

> 14 decisions. Each: Decision → Reason → Alternatives → Rejected → Impact.

### D-1 — Route placement: teacher workspace (not admin)

**Decision:** Register the Question Editor under `/teacher/question-editor` with role gate `TEACHER`. The existing admin placeholder (`/admin/question-editor`) becomes a re-export pointing to the new module.

**Reason:** The business specification requires teachers to create, edit, preview, and publish their own questions without an approval workflow. This is a teacher tool, not an admin tool. The admin workspace's Question Editor placeholder was a pre-specification stub.

**Rejected:** Keep under admin with ADMIN gate (contradicts teacher-self-service workflow), create under admin with TEACHER+ADMIN gate (confusing navigation — teachers use teacher workspace).

**Impact:** New route `id: teacher-question-editor`, path `/teacher/question-editor`, guard `AuthGuard → RoleGuard(TEACHER)`. Admin placeholder re-exports the same component. Nav tree in teacher workspace gets a new entry.

### D-2 — Module location: `modules/question-editor/`

**Decision:** Create `src/modules/question-editor/` as a feature module. Peer to `teacher-question-generation/`.

**Reason:** The editor is a standalone feature — it has its own form, preview, validation, and publication workflow. It is not a sub-feature of question generation (which is AI-focused).

**Rejected:** Merge into `teacher-question-generation/` (different concern — that module is AI-generation, this is manual editing), merge into `teacher-sessions/` (different lifecycle).

**Impact:** Clean module boundary. 8 source files + 4 test files.

### D-3 — Form state: React Hook Form

**Decision:** Use `react-hook-form` with `zod` validation via `@hookform/resolvers`. Reuse `useValidatedForm` from `common/validation/integration/rhf.ts`.

**Reason:** RHF provides efficient form state management (no unnecessary re-renders), zod validation is already the project standard, and `useValidatedForm` provides the integration. Matches existing patterns.

**Rejected:** Raw `useState` (manual validation, re-render overhead), `useReducer` (no built-in validation), uncontrolled DOM (harder to validate).

**Impact:** Efficient form with per-field validation, familiar to developers who have used RHF in other modules.

### D-4 — Question types supported

**Decision:** Support three question types matching QGS `QuestionType`: `MCQ`, `TRUE_FALSE`, `SHORT_ANSWER`.

**Reason:** These are the types defined in Module 35's `questionGenerationService` types file. Extending beyond these would require backend changes. All three fit the "simple" constraint.

**Rejected:** Add more types (matching, ordering, fill-in-blank — backend doesn't support them).

**Impact:** Type selector toggles the options UI: MCQ shows 4 option inputs + correct answer radio, True/False shows a single toggle, Short Answer shows correct answer text input.

### D-5 — Preview: read-only render of current form state

**Decision:** Preview is a read-only card that renders the current form state using the same display components as the form (but disabled). Preview is toggled via a button and does not modify question data.

**Reason:** Preview must reflect exactly what the teacher has entered. Using the same schema for both form and preview ensures consistency. Read-only mode prevents accidental edits during preview.

**Rejected:** Separate preview component (drift risk), modal preview (context switch), navigate to separate page (overhead).

**Impact:** A `isPreview` boolean toggles between editable form and read-only display. Single `QuestionForm` component handles both modes.

### D-6 — Validation: automatic on field change + explicit pre-publish

**Decision:** Validation runs automatically on field change (via RHF `mode: 'onChange'` or `'onBlur'`) and explicitly on "Publish" click. The Publish button is disabled until all fields pass validation.

**Reason:** Automatic validation gives immediate feedback. Explicit pre-publish check catches any stale errors. Per the business rule: "Validation occurs automatically before publication."

**Rejected:** Validation only on submit (no inline feedback), validation only on blur (delayed feedback).

**Impact:** Zod schema defines field rules. RHF reports per-field errors. Publish button checks `formState.isValid` before enabling.

### D-7 — No approval workflow

**Decision:** Teachers publish directly. There is no review queue, no approval/rejection, no review status progression. The publish action is immediate.

**Reason:** Explicit business rule: "No approval workflow exists. Teachers review and publish their own questions."

**Rejected:** Admin review gate (contradicts spec), two-phase publish (draft → publish is acceptable, but no third-party approval).

**Impact:** Publish button is a single action. No `ReviewStatus` progression, no review queue integration, no ADMIN review step.

### D-8 — Question data model (local DTO)

**Decision:** Define a `QuestionEditorDTO` that mirrors `GeneratedQuestionDTO` from Module 35 but omits fields not relevant to manual creation (difficulty, generationMetadata, reviewStatus). This is the form/payload model.

**Reason:** GeneratedQuestionDTO includes generation-specific fields (generatedAt, generationModel, reviewStatus) that are meaningless for manual questions. A cleaner DTO reduces form complexity. The model is convertible to QGS's expected `QuestionSetDTO` shape on save.

**Rejected:** Reuse GeneratedQuestionDTO directly (polluted with generation fields), create a fully custom schema (incompatible with QGS).

**Impact:** Clean form state. Conversion function `toSavePayload()` maps QuestionEditorDTO → QuestionSetDTO for the save endpoint.

### D-9 — Metadata: read-only from backend

**Decision:** Question ID and Creation Date are displayed as read-only fields in a "Metadata" section. They are populated from the backend response after the first save. Before save, they show "Not yet created."

**Reason:** Business rule: "Metadata is backend-generated and read-only. Teachers cannot edit metadata."

**Rejected:** Generate frontend-side ID (not authoritative), omit metadata entirely (teachers need to reference question IDs).

**Impact:** Metadata section is hidden until first save completes. Uses data from save response.

### D-10 — Save strategy: auto-save on field blur

**Decision:** The question auto-saves to QGS on field blur (debounced 2s). A "Saving..." / "Saved" indicator provides feedback. The explicit Publish button triggers the publish endpoint.

**Reason:** Auto-save prevents data loss. A debounce of 2s prevents excessive requests during rapid editing. The distinction between Save (persist draft) and Publish (make available) matches the "draft → publish" lifecycle.

**Rejected:** Manual save button only (data loss risk), publish implies save (must be explicit), no auto-save (user must remember to save).

**Impact:** `useAutoSaveMutation` with debounced `onBlur`. "Saved" badge in header. Publish button becomes enabled only after at least one successful save.

### D-11 — Empty state: new question form

**Decision:** When no question is loaded (initial visit or "New Question"), the page shows the form with empty fields. The title says "New Question". After first save, the question ID appears in the metadata section.

**Reason:** The editor is always in "create mode" — there is no question library browser in this module. Teachers navigate to the editor to create a new question.

**Rejected:** Welcome/landing screen (adds unnecessary step), question selector (out of scope — library is a separate module).

**Impact:** Direct entry into form. No loading state for existing questions (except when editing a saved question via URL param).

### D-12 — Responsive layout

**Decision:** Single-column form layout on mobile, two-column on desktop (form left, preview right). Preview panel is collapsible on mobile.

**Reason:** Question form has at most 5-6 fields. A single-column layout avoids horizontal scroll. The preview is secondary to editing — it should be visible but not dominant on desktop, collapsible on mobile.

**Rejected:** Full-width form with preview below (too tall), side-by-side on all breakpoints (too narrow on mobile).

**Impact:** `grid grid-cols-1 lg:grid-cols-2 gap-6` with preview toggle button on mobile.

### D-13 — Error handling: form-level + API error

**Decision:** Form validation errors display inline per field (RHF standard). API errors (network, 500) display as a banner above the form with retry. Validation errors from the API are mapped to field errors via `mapApiErrorsToFieldErrors`.

**Reason:** Two distinct error domains: client-side validation (immediate, per-field) and server-side errors (unexpected, page-level). Per-business rule: "Teachers do not manually validate questions" — validation is automatic.

**Rejected:** All errors inline (API errors don't map to fields cleanly), all errors as toasts (field errors need inline context).

**Impact:** `ErrorBanner` for API errors, `FormError` for field validation errors. Publish button shows loading state during publish mutation.

### D-14 — Zero new npm dependencies

**Decision:** Use only existing packages — `react-hook-form`, `@hookform/resolvers`, `zod`, `@tanstack/react-query`, `lucide-react`, and design system primitives.

**Reason:** All needed libraries are already in `package.json`. No rich text editing, no drag-and-drop, no markdown rendering.

**Rejected:** Any new dependency.

**Impact:** No `package.json` changes.

---

## 5. Question Editing Architecture

### 5.1 Question Form — fields by type

| Field | Type | MCQ | True/False | Short Answer |
|---|---|---|---|---|
| Question Statement | `Textarea` | ✅ | ✅ | ✅ |
| Question Type | `Select` | ✅ | ✅ | ✅ |
| Option A | `Input` | ✅ | ❌ | ❌ |
| Option B | `Input` | ✅ | ❌ | ❌ |
| Option C | `Input` | ✅ | ❌ | ❌ |
| Option D | `Input` | ✅ | ❌ | ❌ |
| Correct Answer | `Radio` (A/B/C/D) | ✅ | ❌ | ❌ |
| Correct Answer | `Toggle` (True/False) | ❌ | ✅ | ❌ |
| Correct Answer | `Input` | ❌ | ❌ | ✅ |
| System Metadata | Read-only display | ✅ | ✅ | ✅ |

### 5.2 Form layout

```
┌─────────────────────────────────────────────────┐
│ Question Editor                              [Preview Toggle] │
├─────────────────────────────────────────────────┤
│ ┌────────────────────┐  ┌──────────────────────┐ │
│ │ Question Statement │  │ Preview Card         │ │
│ │ [Textarea]         │  │ (read-only render    │ │
│ │                    │  │  of current form)    │ │
│ │ Question Type      │  │                      │ │
│ │ [Select ▼]         │  │ - Statement          │ │
│ │                    │  │ - Options            │ │
│ │ Options (MCQ only) │  │ - Correct Answer     │ │
│ │ A: [____]          │  │ - Type badge         │ │
│ │ B: [____]          │  └──────────────────────┘ │
│ │ C: [____]          │                           │
│ │ D: [____]          │                           │
│ │                    │                           │
│ │ Correct Answer     │                           │
│ │ [Radio / Toggle]   │                           │
│ └────────────────────┘                           │
├─────────────────────────────────────────────────┤
│ [Save Status: Saved ✓]     [Publish]            │
│ Metadata: ID: Q-123  ·  Created: 2026-07-16     │
└─────────────────────────────────────────────────┘
```

### 5.3 State machine

```
[New Question / Load]
        │
        ▼
[Form — empty fields]
        │
        ├── User types ──► [Auto-save (debounced)] ──► [Saved ✓]
        │                                                   │
        ├── User clicks Preview ──► [Preview visible] ──► [Preview hidden]
        │                                                   │
        ├── Validation fails ──► [Inline field errors] ──► [User corrects]
        │                                                       │
        └── User clicks Publish ──► [Validation check]
                                        │
                                        ├── Invalid ──► [Show field errors] ──► User corrects
                                        │
                                        └── Valid ──► [Save] ──► [Publish API] ──► [Success toast]
                                                                                        │
                                                                                        ▼
                                                                              [Reset to new question]
```

---

## 6. Preview Workflow

### 6.1 Preview behavior

- Preview is a **togglable mode** — clicking "Preview" switches the form to read-only display
- The preview renders using the same `QuestionPreview` component that reads from form state
- "Edit" button exits preview mode and returns to editable form
- Preview does not trigger auto-save, validation, or API calls
- On mobile, preview replaces the form (full screen); on desktop, preview sits in the right column

### 6.2 Preview rendering

```
┌──────────────────────────────┐
│ Question Preview             │
├──────────────────────────────┤
│ MCQ                          │
│                              │
│ What is the capital of       │
│ France?                      │
│                              │
│ ○ A. London                  │
│ ● B. Paris                   │
│ ○ C. Berlin                  │
│ ○ D. Madrid                  │
│                              │
│ Correct Answer: B            │
│                              │
│ [Back to Edit]               │
└──────────────────────────────┘
```

---

## 7. Validation Workflow

### 7.1 Validation rules (Zod schema)

```ts
const questionSchema = z.discriminatedUnion('questionType', [
  z.object({
    questionType: z.literal('MCQ'),
    questionText: z.string().min(1, 'Question statement is required'),
    options: z.array(z.string().min(1, 'Option cannot be empty')).length(4),
    correctAnswer: z.string().min(1, 'Correct answer must be selected'),
  }),
  z.object({
    questionType: z.literal('TRUE_FALSE'),
    questionText: z.string().min(1, 'Question statement is required'),
    correctAnswer: z.boolean(),
  }),
  z.object({
    questionType: z.literal('SHORT_ANSWER'),
    questionText: z.string().min(1, 'Question statement is required'),
    correctAnswer: z.string().min(1, 'Correct answer is required'),
  }),
]);
```

### 7.2 Validation triggers

| Trigger | Action | Description |
|---|---|---|
| Field blur | Per-field validation | Validates the individual field on blur |
| Type change | Reset dependent fields | Switching question type resets options/answers |
| Publish click | Full form validation | Validates all fields before calling publish API |
| Auto-save | Full form validation | Silently validates; skips save if invalid |

### 7.3 Error display

- **Field errors:** `FormError` below each input, red border on invalid fields
- **Form-level errors:** `ErrorBanner` above the form for API/server errors
- **Validation summary:** Accessible `aria-live="polite"` region announcing error count

---

## 8. Drift Resolution

### 8.1 Route drift

| Registry Entry | Current State | Resolution |
|---|---|---|
| `/admin/question-editor` → `modules/admin/pages/QuestionEditor` (placeholder) | Registered under ADMIN workspace | **KEEP** the admin route as a re-export to `@/modules/question-editor/QuestionEditor`. Add **NEW** teacher route `/teacher/question-editor` → `@/modules/question-editor/QuestionEditor`. Both roles share the same component. |
| `/admin/question-library` → `modules/admin/pages/QuestionLibrary` (placeholder) | Registered under ADMIN workspace | **NO CHANGE** — question library is out of scope for this module. Remains a placeholder. |

### 8.2 API drift

| Registry Entry | Current State | Resolution |
|---|---|---|
| `POST /api/v1/question-generation/publish` | Does not exist | **Document as required backend addition.** QGS must add this endpoint for the publish workflow. |
| `GET /api/v1/question-generation/questions` | Does not exist | **Deferred.** Not required for initial question creation flow. Only needed if a question library/browser is implemented. |

---

## 9. File Structure

```
src/modules/question-editor/
├── CONTEXT.md                                    # This file
├── index.ts                                      # Barrel export (after implementation)
├── QuestionEditor.tsx                             # Page composition (form + preview + actions)
├── types.ts                                      # DTOs: QuestionEditorFormValues, SavePayload, PublishPayload
├── validation.ts                                 # Zod schema for question form
├── api/
│   ├── index.ts                                  # Barrel
│   ├── questionEditorService.ts                  # REST calls (save, publish)
│   └── mutations.ts                              # TanStack Query mutations (save, publish)
├── components/
│   ├── QuestionForm.tsx                           # Form fields (statement, type, options, answer)
│   ├── QuestionPreview.tsx                        # Read-only preview of current question
│   ├── MetadataPanel.tsx                          # Read-only ID + creation date display
│   ├── EditorHeader.tsx                           # Title + save status + action buttons
│   └── QuestionTypeSelector.tsx                   # Type dropdown with conditional options
└── __tests__/
    ├── QuestionEditor.test.tsx                    # Page integration test
    ├── QuestionForm.test.tsx                      # Form rendering + field interaction
    ├── QuestionPreview.test.tsx                   # Preview rendering
    ├── validation.test.ts                         # Zod schema tests
    └── questionEditorService.test.ts              # API service tests
```

---

## 10. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/question-editor/CONTEXT.md` | This file | — |
| `src/modules/question-editor/types.ts` | DTOs: form values, save/publish payloads | 45 |
| `src/modules/question-editor/validation.ts` | Zod schemas for question form | 40 |
| `src/modules/question-editor/QuestionEditor.tsx` | Page composition (form + preview + actions) | 80 |
| `src/modules/question-editor/api/questionEditorService.ts` | REST calls for save + publish | 30 |
| `src/modules/question-editor/api/mutations.ts` | TanStack Query mutations | 35 |
| `src/modules/question-editor/api/index.ts` | Barrel | 5 |
| `src/modules/question-editor/components/EditorHeader.tsx` | Title bar with save status + actions | 50 |
| `src/modules/question-editor/components/QuestionTypeSelector.tsx` | Type dropdown + conditional options | 60 |
| `src/modules/question-editor/components/QuestionForm.tsx` | Form fields wired to RHF | 100 |
| `src/modules/question-editor/components/QuestionPreview.tsx` | Read-only preview card | 50 |
| `src/modules/question-editor/components/MetadataPanel.tsx` | Read-only ID + date display | 30 |
| `src/modules/question-editor/__tests__/QuestionEditor.test.tsx` | Page integration test | 60 |
| `src/modules/question-editor/__tests__/QuestionForm.test.tsx` | Form render + field tests | 80 |
| `src/modules/question-editor/__tests__/QuestionPreview.test.tsx` | Preview render tests | 50 |
| `src/modules/question-editor/__tests__/validation.test.ts` | Zod schema tests | 60 |
| `src/modules/question-editor/__tests__/questionEditorService.test.ts` | API service tests | 40 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Add teacher route `/teacher/question-editor` → `@/modules/question-editor/QuestionEditor`. Change admin route import from `@/modules/admin/pages/QuestionEditor` to `@/modules/question-editor/QuestionEditor` (re-export). |
| `src/modules/admin/pages/QuestionEditor.tsx` | Replace 17-line placeholder with re-export from `@/modules/question-editor/QuestionEditor` |
| `src/core/api/queryKeys.ts` | Add `questions` namespace with `all`, `list(params)`, `detail(id)` keys |
| `src/core/navigation/registry/workspaceNavRegistry.ts` | Add "Question Editor" nav item under teacher "Teach" group |
| `docs/constitution/06-module-registry.md` | Add Module 45 entry |
| `docs/constitution/07-api-registry.md` | Add `POST /api/v1/question-generation/publish` endpoint row |

### No files to remove

The admin `QuestionEditor` route entry is preserved; only the lazy import path changes.

---

## 11. Dependencies

**Zero new npm dependencies.** All needed packages already in `package.json`:

```json
"react": "^18.3.1",
"react-router-dom": "^6.27.0",
"@tanstack/react-query": "^5.59.0",
"react-hook-form": "^7.81.0",
"@hookform/resolvers": "^5.4.0",
"zod": "^4.4.3",
"lucide-react": "^0.453.0"
```

Uses existing design system: `Card`, `Button`, `Badge`, `Spinner`, `Skeleton`, `EmptyState`, `ErrorBanner`, `Input`, `Textarea`, `Select`, `Label`, `FormControl`, `FormError` from `@/core/design-system/components`.

Uses existing validation: `useValidatedForm` from `common/validation/integration/rhf.ts`, `zod` schemas.

---

## 12. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| `POST /api/v1/question-generation/publish` endpoint missing in backend | Frontend implements mutation; backend must add before integration testing; documented in API registry | High |
| QGS save endpoint expects exact `QuestionSetDTO` shape | `toSavePayload()` conversion function maps form DTO → QGS DTO; verified against Module 35 types | Medium |
| Admin route drift — existing placeholder users expect admin tool | Admin route re-exports same component; both roles can access via different URLs | Low |
| No question library/browser in this module | Teachers navigate directly to editor via nav item; library is a separate future module | Low |
| Auto-save conflicts with rapid editing | 2s debounce; last write wins; mutation queue handled by TanStack Query | Low |
| Form field reset on type change | `useEffect` resets relevant fields when `questionType` changes; verified | Low |

---

## 13. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: module at `src/modules/question-editor/`
- [ ] Question editing: statement, type, options, correct answer editable
- [ ] Question types: MCQ, True/False, Short Answer
- [ ] Preview: read-only render of current form state
- [ ] Automatic validation: per-field on blur, full on publish
- [ ] Publication: direct publish without approval
- [ ] Metadata: read-only ID + creation date from backend
- [ ] Prohibited features: no rich editing, no difficulty, no review status, no approval workflow, no review queue
- [ ] Save: auto-save with debounce, explicit publish
- [ ] Loading: skeleton on initial load
- [ ] Error: inline field errors + API error banner
- [ ] Responsive layout: single-column mobile, two-column desktop
- [ ] Route: `/teacher/question-editor` (teacher workspace) + `/admin/question-editor` (re-export)
- [ ] Tests: 5 test files covering form, preview, validation, service, integration
- [ ] Registry updates: module-registry, api-registry, queryKeys, routeRegistry, navRegistry
- [ ] Typecheck: zero new TypeScript errors
- [ ] Accessibility: ARIA labels, keyboard nav, focus management, error announcements
- [ ] Zero new npm dependencies

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
