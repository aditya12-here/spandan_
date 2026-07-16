# Spandan Frontend — Question Library Module (Context)

> Phase 1 deliverable — architecture analysis, registry analysis, backend
> compatibility, engineering decisions, files to create, files to modify,
> dependencies, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Question Library — current state

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/admin/pages/QuestionLibrary.tsx` | 17 | Placeholder card: "Library table will render here." |

**No question browsing, no search, no filter, no delete, no reuse integration exists today.** The page is purely decorative.

### 1.2 Existing question-related infrastructure

| Module | Capability |
|---|---|
| **Module 46 — Publish Quiz** | Defines `QuestionLibraryItem` DTO (`{ id, questionText, questionType, correctAnswer, createdAt }`). Exports `questionLibraryService.list()` → `GET /v1/questions/library` returning `OffsetPage<QuestionLibraryItem>`. Exports `useQuestionsLibrary(params)` query hook with `queryKeys.library.list(params)`. Reuse target for Module 48's "Reuse" workflow. |
| **Module 45 — Question Editor** | Manual question creation (MCQ, TF, SA). Questions are saved to QGS and become available in the library after publication via Module 46. |
| **Module 35 — Teacher Question Generation** | AI-generated question sets. Defines `QuestionType` (`MCQ \| TRUE_FALSE \| SHORT_ANSWER`), `GeneratedQuestionDTO`. Outputs available in library after review + publication. |
| **Module 21 — Authentication** | `useAuthStore` for user identity, role gating. |

### 1.3 Existing library API surface

**Module 46 (Publish Quiz) — `questionLibraryService.ts`:**

```ts
// `GET /v1/questions/library`
questionLibraryService.list(params, signal)
  // params: ListParams (extends OffsetParams, SortParams, FilterParams)
  // returns: Promise<OffsetPage<QuestionLibraryItem>>
  // query key: queryKeys.library.list(params)
  // hook: useQuestionsLibrary(params)
```

**Missing — delete endpoint.** The service does not expose a `delete()` method. Module 48 will add:
- `DELETE /v1/questions/library/{id}` — new backend endpoint
- `questionLibraryService.delete(id)` — new service method

### 1.4 Existing query keys

From `core/api/queryKeys.ts`:

```ts
library: {
  all: ['library'] as const,
  list: (params: ListParams = {}) => [...queryKeys.library.all, 'list', params] as const,
  detail: (questionId: string) => [...queryKeys.library.all, 'detail', questionId] as const,
}
```

No addition needed for `list` and `detail`. A new key for delete invalidation may be needed.

### 1.5 Existing routing

| Concern | Detail |
|---|---|
| **Admin route** | `/admin/question-library` → lazy `AdminQuestionLibrary` from `@/modules/admin/pages/QuestionLibrary` (17-line placeholder). Guard: `AUthGuard → RoleGuard(ADMIN)`. |
| **Teacher route** | No dedicated question library route exists under `/teacher/...`. |

### 1.6 Existing navigation

| Concern | Detail |
|---|---|
| **Admin nav** | `workspaceNavRegistry.ts` — "Library" group: Question Library (`/admin/question-library`, icon: `Library`), Evaluation Profiles, Notifications. Already wired. |
| **Teacher nav** | No "Question Library" entry exists in the TEACHER nav tree. Must be added. |

### 1.7 Existing DTO that defines the library data shape

From `publish-quiz/types.ts`:

```ts
interface QuestionLibraryItem {
  id: string;
  questionText: string;
  questionType: QuestionType;   // 'MCQ' | 'TRUE_FALSE' | 'SHORT_ANSWER'
  correctAnswer: string;
  createdAt: string;            // ISO 8601
}
```

### 1.8 Existing design system primitives

| Component | Import path |
|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody` | `@/core/design-system/components/Card` |
| `Button` (7 variants, 3 sizes, loading state) | `@/core/design-system/components/Button` |
| `Spinner` (4 sizes, `role="status"`) | `@/core/design-system/components/Spinner` |
| `Skeleton`, `CardSkeleton` | `@/core/design-system/components/Skeleton` |
| `Badge` | `@/core/design-system/components/Badge` |
| `EmptyState`, `InlineEmptyState` | `@/core/design-system/components/EmptyState` |
| `ErrorBanner`, `InlineError` | `@/core/design-system/components/ErrorBanner` |
| `Input`, `Select`, `Label`, `FormControl` | `@/core/design-system/components/Form` |
| `Dialog` | `@/core/design-system/components/Dialog` |
| `Toast` | `@/core/design-system/components/Toast` |
| `Pagination` | `@/core/design-system/components/Pagination` (if exists; otherwise manual page buttons) |

### 1.9 Existing pagination types

From `core/types/api/pagination.ts` — `OffsetPage<T>`:

```ts
interface OffsetPage<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
```

From `core/types/api/paginationRequest.ts` — `ListRequest extends OffsetParams, SortParams, FilterParams`:

```ts
interface ListRequest extends OffsetParams, SortParams, FilterParams {
  // OffsetParams: page, pageSize
  // SortParams: sortBy, sortDir
  // FilterParams: search?, filter?
}
```

---

## 2. Registry Analysis

### 2.1 Module Registry drift

| Source | Registry claims | Actual |
|---|---|---|
| Admin module pages | `QuestionLibrary.tsx` listed | 17-line placeholder — correct |
| Question library | Projected in queryKeys but no module or service | No dedicated module exists |
| Module 46 publish-quiz | Already has `questionLibraryService` + `useQuestionsLibrary` | Exists but in publish-quiz module |

**Drift Notice:** The `library` query key namespace exists in `core/api/queryKeys.ts` and is consumed by `publish-quiz/api/queries.ts`. Module 48 will consume the same keys. No new keys needed for list/detail. A delete mutation will reuse the `library` namespace for cache invalidation.

### 2.2 API Registry — Question Library endpoints

| Method | Path | Status | Notes |
|---|---|---|---|
| `GET` | `/api/v1/questions/library` | ✅ Pre-existing (consumed by publish-quiz) | Returns `OffsetPage<QuestionLibraryItem>`. Supports `page`, `pageSize`, `search`, `filter` params. |
| `DELETE` | `/api/v1/questions/library/{id}` | ❌ **Must be added** | Deletes a single question from the library. Teacher-scoped (teacher can only delete own questions). |

### 2.3 Query Keys (from `core/api/queryKeys.ts`)

Existing relevant keys (consumed from publish-quiz):
```ts
library: {
  all: ['library'] as const,
  list: (params: ListParams = {}) => [...queryKeys.library.all, 'list', params] as const,
  detail: (questionId: string) => [...queryKeys.library.all, 'detail', questionId] as const,
}
```

**No new keys required.** The delete mutation will invalidate `queryKeys.library.all` (all library queries) on success.

### 2.4 Referenced Modules — Compatibility Check

| Module | Status | Notes |
|---|---|---|
| **Module 46 — Publish Quiz** | ✅ Complete | `QuestionLibraryItem`, `questionLibraryService.list()`, `useQuestionsLibrary()` — **reused via barrel import** |
| **Module 45 — Question Editor** | ✅ Complete | Questions created here appear in library after publication |
| **Module 35 — Teacher Question Generation** | ✅ Complete | `QuestionType` enum — reused for display badges |
| **Module 21 — Authentication** | ✅ Complete | `useAuthStore` for user identity, role gating |

---

## 3. Backend Compatibility Analysis

### 3.1 Endpoints consumed by Question Library

| Method | Path | Used by | Status |
|---|---|---|---|
| `GET` | `/api/v1/questions/library` | `useQuestionsLibrary` (reused from publish-quiz) | ✅ Pre-existing — lists published questions |
| `DELETE` | `/api/v1/questions/library/{id}` | `useDeleteQuestionMutation` (new) | ❌ **Must be added to backend** — deletes a question from the library |

### 3.2 Existing endpoint specification: `GET /api/v1/questions/library`

**Purpose:** List published questions (auto-stored after successful publication).

**Query params:** `page`, `pageSize`, `search` (optional text search on questionText), `filter` (optional `Record<string, string | number | boolean | null>` for sessionId, questionType, dateFrom, dateTo)

**Response shape:**
```ts
interface OffsetPage<QuestionLibraryItem> {
  items: QuestionLibraryItem[];
  total: number;
  page: number;
  pageSize: number;
}

interface QuestionLibraryItem {
  id: string;
  questionText: string;
  questionType: 'MCQ' | 'TRUE_FALSE' | 'SHORT_ANSWER';
  correctAnswer: string;
  createdAt: string; // ISO 8601
}
```

**Backend ownership:** Question Generation Service (`:8086`)

### 3.3 New endpoint specification: `DELETE /api/v1/questions/library/{id}`

**Purpose:** Delete a single question from the teacher's library. Teacher-scoped (server validates ownership). Admin can delete any question.

**Response:** `204 No Content` on success

**Backend ownership:** Question Generation Service (`:8086`)

### 3.4 Auto-storage contract

Questions are automatically stored in the library when:
1. A teacher publishes questions via the Publish Wizard (Module 46)
2. Questions pass review and are published by an admin (Module 44)
3. Questions are created and published via the Question Editor (Module 45)

The frontend does **not** call a separate "store to library" endpoint. This happens server-side.

### 3.5 Backend compatibility verdict

**Partially compatible.** The listing endpoint is pre-existing. The delete endpoint must be added to QGS. The auto-storage mechanism is backend-triggered (no frontend change needed).

---

## 4. Engineering Decisions

> 14 decisions. Each: Decision → Reason → Alternatives → Rejected → Impact.

### D-1 — Module location: `modules/question-library/`

**Decision:** Create `src/modules/question-library/` as a feature module. Peer to `publish-quiz/` and `question-editor/`.

**Reason:** The question library is a standalone read-only view with search, filter, delete, and reuse. It is not a sub-feature of question editing or publishing.

**Rejected:** Merge into `publish-quiz/` (different concern — publishing is a wizard, library is a browser), merge into `admin/` (admin placeholder is just a stub, the library is teacher-facing).

**Impact:** Clean module boundary. Estimated 8 source files + 4 test files.

### D-2 — Route placement: teacher workspace + admin workspace

**Decision:** Register `/teacher/question-library` with role gate `TEACHER`. Update `/admin/question-library` import to point to the new module.

**Reason:** The Question Library is a teacher tool — teachers browse their own published questions. Admin also needs access to moderate or review across all teachers. Both roles share the same component; access control (ownership) is enforced by the backend on delete.

**Rejected:** Teacher-only (admin loses oversight), admin-only (teachers can't browse their library).

**Impact:** New route `id: teacher-question-library`, path `/teacher/question-library`. Admin route import changes from `@/modules/admin/pages/QuestionLibrary` to `@/modules/question-library/QuestionLibrary`.

### D-3 — Reuse Module 46's existing service and query hooks (sibling import exception)

**Decision:** Import `useQuestionsLibrary`, `QuestionLibraryItem` from `@/modules/publish-quiz/api`. Add a new `delete()` method to a new local service file. Do NOT duplicate the existing list logic.

**Reason:** Module 46 already has a production-ready `questionLibraryService.list()` and `useQuestionsLibrary()` hook backed by `queryKeys.library.list(params)`. Duplicating would create drift. The sibling import is a documented exception (publish-quiz is the data owner for the library endpoint).

**Rejected:** Duplicate `questionLibraryService` in question-library (drift), create a shared `core/` service (premature — only two modules consume it).

**Impact:** Module 48 imports from publish-quiz barrel. If publish-quiz refactors the library service, Module 48 must update. This is acceptable since both are question-related features with a shared data source.

### D-4 — View layout: card grid (not table)

**Decision:** Display questions as a responsive card grid. Each card shows:
- Question text (truncated)
- Question type badge
- Correct answer
- Created date
- Action buttons (Reuse, Delete)

**Reason:** Cards are scannable and touch-friendly. Each card is an independent entity with actions. A table would be too dense for the available metadata.

**Rejected:** Table (too much white space for sparse columns, less scannable), list with inline actions (crowded).

**Impact:** `QuestionCard` component + `QuestionGrid` layout. Responsive: 1 col mobile, 2 col tablet, 3 col desktop.

### D-5 — Search: client-side debounced + server-side filtering

**Decision:** The search input sends the query to the backend via `search` param in `ListRequest`. Debounce 300ms to avoid excessive requests. Filter by sessionId and questionType also go as `filter` params.

**Reason:** The backend already supports `search` and `filter` params in `ListRequest`. Server-side search is more accurate for paginated datasets.

**Rejected:** Client-side only search (fails on paginated data — only searches current page), server-side without debounce (chatter).

**Impact:** `useLibraryFilters()` hook manages search text, selected filters, and debounce. Search triggers a query refetch with updated params.

### D-6 — Filters: session, questionType, date range

**Decision:** Provide three filter dimensions:
1. **Question type** — dropdown/checkbox: MCQ, True/False, Short Answer (multi-select)
2. **Date range** — two date inputs: "From" and "To" (optional)
3. **Search** — text input (free text on questionText)

Each filter updates the `ListRequest` params and refetches.

**Reason:** These are the most natural dimensions for teachers to browse their question library.

**Rejected:** More filters (difficulty, review status — not relevant for published questions), no date filter (teachers want to find recent questions).

**Impact:** `LibraryFilterBar` component with type checkboxes, date range inputs, and search bar. Filter state managed by `useLibraryFilters()` hook.

### D-7 — Delete: confirmation dialog + optimistic removal

**Decision:** Clicking Delete opens a confirmation dialog (`Dialog` component). On confirm, the mutation dispatches:
1. `DELETE /v1/questions/library/{id}` — API call
2. On success: invalidate `queryKeys.library.all` (all library queries refetch)
3. On error: show `ErrorBanner` with retry

Optimistic removal is NOT used (the library list is paginated and removing an item optimistically would cause page count drift).

**Reason:** Delete is destructive and should be confirmed. Optimistic removal on a paginated list is error-prone (wrong page count if item was the last on the page).

**Rejected:** No confirmation (accidental deletion), optimistic removal (page count drift).

**Impact:** `DeleteConfirmDialog` component with "Are you sure?" + question text preview. On success, toast "Question deleted". On error, `ErrorBanner` with retry.

### D-8 — Delete scope: teacher-owned only

**Decision:** The delete API endpoint enforces teacher-level access control server-side. The frontend always shows the Delete button (the server returns 403 if the teacher doesn't own the question). For admin users, the backend allows deletion of any question.

**Reason:** The frontend should not conditionally hide the Delete button based on ownership (the teacher may have created multiple questions and ownership is best known by the backend). A 403 is handled via `ErrorBanner`.

**Rejected:** Frontend ownership check (would need to query teacher ID and compare — fragile, can be bypassed).

**Impact:** Delete mutation always visible. Server errors are surfaced as `ErrorBanner`. No frontend ownership logic.

### D-9 — Reuse: navigate to Publish Wizard with pre-selected questions

**Decision:** Clicking "Reuse" on a question navigates to `/teacher/publish` with the question ID passed via URL search param `?selected=<questionId>`. The Publish Wizard reads this param on mount and dispatches `selectQuestions([id])`.

**Integration contract:**
- Module 48 navigates: `navigate('/teacher/publish?selected=' + questionId)`
- Module 46 (Publish Wizard) reads `searchParams.get('selected')` on mount, splits by `,`, and dispatches `selectQuestions(ids)`.

**Reason:** The Publish Wizard already has a `selectQuestions` action in its `useWizardState` hook. Passing via URL param is simple, bookmarkable, and doesn't require shared state.

**Rejected:** `location.state` (lost on refresh), Redux/Zustand global state (coupling two modules to a shared store), event bus (non-standard).

**Impact:** Module 48 has a `ReuseButton` that navigates with `?selected=<id>`. Module 46's `PublishWizard` needs a one-line update to read URL params on mount (documented as required modification).

### D-10 — Reuse multi-select

**Decision:** The question library allows selecting multiple questions via checkboxes. The "Reuse Selected" button in the header navigates to the Publish Wizard with all selected IDs: `/teacher/publish?selected=id1,id2,id3`.

**Reason:** Teachers may want to reuse multiple questions across sessions. Multi-select is natural from the library view.

**Rejected:** Single-select only (too restrictive), drag-to-select (desktop-only, a11y issues).

**Impact:** Checkbox per card. "Reuse Selected (N)" button in header. Single card "Reuse" button also present for quick action.

### D-11 — Pagination: server-side via OffsetPage

**Decision:** Use standard `OffsetPage` pagination with page size of 12 (aligns with card grid: 3 cols × 4 rows). Page numbers rendered as pagination controls at the bottom.

**Reason:** The backend uses `OffsetPage` for the library endpoint. Card grid naturally fits page size of 12. Server-side pagination ensures scalability.

**Rejected:** Infinite scroll (harder to search through, no predictable page breaks), load-more button (same issue).

**Impact:** `page` state in the library component. Pagination controls from design system or custom. `pageSize=12`.

### D-12 — Responsive layout

**Decision:** Single-column layout on mobile, multi-column grid on desktop.

| Breakpoint | Columns | Page size |
|---|---|---|
| `< 640px` (mobile) | 1 | 6 |
| `640px - 1023px` (tablet) | 2 | 12 |
| `≥ 1024px` (desktop) | 3 | 12 |

**Rejected:** Table layout (too dense), single column all breakpoints (wasted space on desktop).

**Impact:** CSS Grid with `grid-template-columns: repeat(auto-fill, minmax(300px, 1fr))`. Page size adapts to viewport.

### D-13 — Error handling: per-query + per-mutation

**Decision:** Query errors (list fetch failure) show `ErrorBanner` with "Try again". Mutation errors (delete failure) show `ErrorBanner` with retry. Empty states (no questions) show `EmptyState` with contextual message.

**Error states:**
- **List load failure:** `ErrorBanner` + retry button
- **Delete failure:** `ErrorBanner` above the card grid + retry button on the failed card
- **Empty library (first visit):** "Your question library is empty. Publish questions from the Quiz Publish page."
- **Empty library (after filter/search):** "No questions match your search. Try different keywords."

**Rejected:** Toast for delete error (needs inline context), blanket error state (not specific enough).

**Impact:** Standard error/empty states per `LoadingBoundary` pattern.

### D-14 — Zero new npm dependencies

**Decision:** Use only existing packages — `@tanstack/react-query`, `lucide-react`, and design system primitives.

**Reason:** All needed libraries are already in `package.json`. No rich text, no drag-and-drop, no date picker library (use native `<input type="date">`).

**Rejected:** Any new dependency.

**Impact:** No `package.json` changes.

---

## 5. Question Library Architecture

### 5.1 Page composition

```
QuestionLibrary (page — /teacher/question-library and /admin/question-library)
│
├── Page header
│   ├── Title: "Question Library"
│   ├── Description: "Browse and reuse your published questions."
│   └── "Reuse Selected (N)" button (visible when selection > 0)
│
├── Filter bar
│   ├── Search input (debounced 300ms)
│   ├── Question type filter (checkboxes: MCQ, TF, SA)
│   └── Date range filter (from / to date inputs)
│
├── Question grid (paginated card layout)
│   ├── Loading: CardSkeleton (6/12 items)
│   ├── Error: ErrorBanner + retry
│   ├── Empty (no filters): EmptyState with CTA to Publish Quiz
│   ├── Empty (after filter): EmptyState with "clear filters" CTA
│   └── Cards: QuestionCard components
│       ├── Checkbox (multi-select)
│       ├── Question text (truncated 2 lines)
│       ├── Question type badge (MCQ / TF / SA)
│       ├── Correct answer (truncated)
│       ├── Created date (formatted)
│       └── Action buttons: Reuse, Delete
│
├── Pagination (page numbers + prev/next)
│
└── Delete confirmation dialog (modal overlay)
    ├── Question text preview
    ├── Warning: "This action cannot be undone."
    └── Confirm / Cancel buttons
```

### 5.2 Data flow

```
QuestionLibrary (page)
│
├── useLibraryFilters() ──→ { search, questionType, dateFrom, dateTo, page, setSearch, setFilters, setPage, resetFilters }
│
├── useQuestionsLibrary({ page, pageSize, search, filter: { questionType, dateFrom, dateTo } })
│   └── GET /v1/questions/library → OffsetPage<QuestionLibraryItem>
│       └── import from @/modules/publish-quiz/api
│
├── [State: selection] → selectedIds: string[]
│   └── Passed to ReuseButton and per-card checkbox handlers
│
├── [Action: Reuse] → navigate('/teacher/publish?selected=' + selectedIds.join(','))
│
└── [Action: Delete]
    └── Open confirm dialog
        └── useDeleteQuestionMutation().mutate(id)
            └── DELETE /v1/questions/library/{id}
                └── onSuccess → queryClient.invalidateQueries({ queryKey: queryKeys.library.all })
                └── onError → show ErrorBanner
```

### 5.3 QuestionCard component

```
┌─────────────────────────────────────┐
│ ☐                                   │
│                                     │
│ What is the capital of France?      │
│                                     │
│ ┌──────┐  Correct: B. Paris         │
│ │ MCQ  │  Created: Jul 16, 2026     │
│ └──────┘                            │
│                                     │
│ [Reuse]  [Delete]                   │
└─────────────────────────────────────┘
```

---

## 6. State Management

### 6.1 Local state (no global store)

| State | Type | Owner | Managed by |
|---|---|---|---|
| Selected question IDs | `string[]` | QuestionLibrary page | `useState` |
| Search text | `string` | QuestionLibrary page | `useLibraryFilters` |
| Active filters | `FilterState` | QuestionLibrary page | `useLibraryFilters` |
| Current page | `number` | QuestionLibrary page | `useLibraryFilters` |
| Delete dialog open | `boolean` | QuestionLibrary page | `useState` |
| Question to delete | `string \| null` | QuestionLibrary page | `useState` |

**No global state introduced.** All state is local to the QuestionLibrary page.

### 6.2 React Query

| Query | Cache key | staleTime | gcTime | Refetch on focus |
|---|---|---|---|---|
| Library list | `queryKeys.library.list(params)` | 30s | 5min | Yes |
| Delete mutation | N/A | N/A | N/A | N/A (mutation) |

---

## 7. Data Flow

```
questionLibraryService.list() → GET /v1/questions/library
    ↑ imported from publish-quiz

questionLibraryService.delete() → DELETE /v1/questions/library/{id}
    ↓ new method in local api/ service

useQuestionsLibrary(params) → { data, isLoading, isError, error, refetch }
    ↑ imported from publish-quiz/api

useDeleteQuestionMutation() → { mutate, isPending, isError, error }
    ↓ new mutation hook in local api/

queryClient.invalidateQueries({ queryKey: queryKeys.library.all })
    ↓ triggers refetch on successful delete
```

---

## 8. Reuse Integration with Module 46 (Publish Wizard)

### 8.1 Navigation contract

Module 48 navigates to the Publish Wizard with pre-selected question IDs:

```ts
// From ReuseButton in question-library
const navigate = useNavigate();
navigate(`/teacher/publish?selected=${selectedIds.join(',')}`);
```

### 8.2 Publish Wizard consumption

Module 46's `PublishWizard` needs to read `?selected=` from URL search params on mount:

```ts
// In PublishWizard.tsx — new code (required modification)
const [searchParams] = useSearchParams();
const { selectQuestions } = useWizardState();

useEffect(() => {
  const selected = searchParams.get('selected');
  if (selected) {
    const ids = selected.split(',').filter(Boolean);
    if (ids.length > 0) selectQuestions(ids);
  }
}, []); // mount only
```

### 8.3 Error handling for invalid IDs

If an ID in `selected` doesn't exist (deleted or invalid), the QuestionSelector silently ignores it (already implemented in publish-quiz — the selector renders available questions and shows a count of selected).

---

## 9. File Structure

```
src/modules/question-library/
├── context.md                                    # This file
├── index.ts                                      # Barrel export (after implementation)
├── QuestionLibrary.tsx                            # Page composition (search, filter, grid, pagination)
├── types.ts                                      # Local DTO extensions (if any)
├── api/
│   ├── index.ts                                  # Barrel
│   ├── questionLibraryService.ts                  # REST call: DELETE /v1/questions/library/{id}
│   └── mutations.ts                              # useDeleteQuestionMutation hook
├── hooks/
│   ├── useLibraryFilters.ts                       # Search + filter state management
│   └── index.ts                                  # Barrel
├── components/
│   ├── LibrarySearchBar.tsx                       # Debounced search input
│   ├── LibraryFilterBar.tsx                       # Type + date range filters
│   ├── QuestionCard.tsx                           # Single question card
│   ├── QuestionGrid.tsx                           # Responsive card grid
│   ├── ReuseButton.tsx                            # Navigate to publish wizard with selection
│   ├── DeleteConfirmDialog.tsx                    # Confirmation dialog
│   └── LibraryEmptyState.tsx                      # Contextual empty state
└── __tests__/
    ├── QuestionLibrary.test.tsx                   # Page integration test
    ├── QuestionCard.test.tsx                      # Card rendering test
    ├── LibrarySearchBar.test.tsx                  # Search interaction test
    ├── DeleteConfirmDialog.test.tsx               # Dialog interaction test
    ├── useLibraryFilters.test.ts                  # Filter hook test
    └── questionLibraryService.test.ts             # API service test
```

---

## 10. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/question-library/context.md` | This file | — |
| `src/modules/question-library/types.ts` | Local types (if any) | 10 |
| `src/modules/question-library/QuestionLibrary.tsx` | Page composition | 120 |
| `src/modules/question-library/api/questionLibraryService.ts` | DELETE endpoint service | 20 |
| `src/modules/question-library/api/mutations.ts` | useDeleteQuestionMutation | 25 |
| `src/modules/question-library/api/index.ts` | Barrel | 5 |
| `src/modules/question-library/hooks/useLibraryFilters.ts` | Search + filter state | 45 |
| `src/modules/question-library/hooks/index.ts` | Barrel | 3 |
| `src/modules/question-library/components/LibrarySearchBar.tsx` | Debounced search | 35 |
| `src/modules/question-library/components/LibraryFilterBar.tsx` | Type + date filters | 55 |
| `src/modules/question-library/components/QuestionCard.tsx` | Single card | 60 |
| `src/modules/question-library/components/QuestionGrid.tsx` | Responsive grid | 40 |
| `src/modules/question-library/components/ReuseButton.tsx` | Navigate with selection | 30 |
| `src/modules/question-library/components/DeleteConfirmDialog.tsx` | Confirmation modal | 50 |
| `src/modules/question-library/components/LibraryEmptyState.tsx` | Contextual empty | 35 |
| `src/modules/question-library/__tests__/QuestionLibrary.test.tsx` | Page integration | 70 |
| `src/modules/question-library/__tests__/QuestionCard.test.tsx` | Card render | 40 |
| `src/modules/question-library/__tests__/LibrarySearchBar.test.tsx` | Search interaction | 35 |
| `src/modules/question-library/__tests__/DeleteConfirmDialog.test.tsx` | Dialog interaction | 40 |
| `src/modules/question-library/__tests__/useLibraryFilters.test.ts` | Filter hook | 45 |
| `src/modules/question-library/__tests__/questionLibraryService.test.ts` | API service | 30 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Add teacher route `/teacher/question-library` → `@/modules/question-library/QuestionLibrary`. Change admin route lazy import from `@/modules/admin/pages/QuestionLibrary` to `@/modules/question-library/QuestionLibrary`. Add lazy import for `QuestionLibrary` (shared). |
| `src/modules/admin/pages/QuestionLibrary.tsx` | Replace 17-line placeholder with re-export from `@/modules/question-library/QuestionLibrary` |
| `src/modules/publish-quiz/PublishWizard.tsx` | **Required:** Add `useEffect` to read `?selected=` from URL search params on mount and dispatch `selectQuestions`. See Section 8.2. |
| `src/core/navigation/registry/workspaceNavRegistry.ts` | Add "Question Library" nav item under teacher "Classroom" group (icon: `Library`, path: `/teacher/question-library`) |
| `docs/constitution/06-module-registry.md` | Add Module 48 entry; update admin module file map (remove QuestionLibrary.tsx placeholder, adjust file count); add dependency graph entry |
| `docs/constitution/07-api-registry.md` | Add `DELETE /v1/questions/library/{id}` endpoint row; add question-library as consumer of `GET /v1/questions/library` |

### Files to remove

The admin `QuestionLibrary` placeholder (`src/modules/admin/pages/QuestionLibrary.tsx`) is replaced with a re-export. The original file should be updated, not removed (to avoid breaking the import path in route registry).

---

## 11. Dependencies

**Zero new npm dependencies.** All needed packages are already in `package.json`:

```json
"react": "^18.3.1",
"react-router-dom": "^6.27.0",
"@tanstack/react-query": "^5.59.0",
"zustand": "^4.5.5",
"lucide-react": "^0.453.0"
```

Uses existing design system: `Card`, `Button`, `Badge`, `Spinner`, `Skeleton`, `EmptyState`, `ErrorBanner`, `Input`, `Select`, `Dialog`, `Toast` from `@/core/design-system/components`.

Reuses from publish-quiz: `useQuestionsLibrary`, `questionLibraryService.list()`, `QuestionLibraryItem` type.

---

## 12. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| `DELETE /v1/questions/library/{id}` endpoint missing in backend | Documented as required backend addition; frontend implements mutation with error handling | High |
| Sibling import from publish-quiz creates coupling | Documented exception; if publish-quiz refactors, question-library must update | Medium |
| Publish Wizard doesn't read `?selected=` param | Must modify PublishWizard.tsx to read URL search params (Section 8.2) | Medium |
| Teacher deletes admin-published questions they don't own | Backend must enforce ownership; 403 handled via ErrorBanner | Low |
| Card overflow with long question text | CSS truncation with `text-overflow: ellipsis`; card min-height for consistency | Low |
| Filter state lost on page navigation | Filters stored in component state (not URL); expected behavior for SPA | Low |
| Large question count slows search | Server-side pagination + search; debounce prevents request storm | Low |

---

## 13. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-QL-1 — Bulk delete

Select multiple questions and delete them in one action.

- **Benefits:** Faster cleanup for teachers with many questions.
- **Estimated impact:** Medium (requires new backend endpoint `DELETE /v1/questions/library/bulk`).

### RE-QL-2 — Question preview

Click a question card to expand and see full question text + options without navigating away.

- **Benefits:** Quick review of question content before reuse.
- **Estimated impact:** Low (expandable card or dialog).

### RE-QL-3 — Sort by column

Allow sorting by questionText, questionType, createdAt via column headers (if switching to table layout).

- **Benefits:** Faster finding of specific questions.
- **Estimated impact:** Low (add `sortBy` and `sortDir` to ListRequest).

### RE-QL-4 — Export library

Download the question library as CSV/PDF.

- **Benefits:** Offline reference, sharing with colleagues.
- **Estimated impact:** Medium (requires new backend endpoint or client-side generation).

### RE-QL-5 — Tagging / categories

Allow teachers to tag questions (e.g., "Algebra", "Biology Chapter 3") and filter by tags.

- **Benefits:** Organization at scale.
- **Estimated impact:** High (backend schema change).

---

## 14. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: module at `src/modules/question-library/`
- [ ] Question viewing: card grid with search, filter, pagination
- [ ] Search: debounced text search on questionText
- [ ] Filters: questionType checkboxes, date range, clear all
- [ ] Delete: confirmation dialog, API call, cache invalidation, error handling
- [ ] Reuse: navigate to `/teacher/publish?selected=<ids>` with multi-select
- [ ] Prohibited features: no question creation, no editing, no publishing, no approval workflow
- [ ] Auto-storage: no frontend storage action (backend-triggered)
- [ ] Loading: CardSkeleton grid during fetch
- [ ] Error: ErrorBanner with retry for list/mutation failures
- [ ] Empty states: "No questions" (first visit), "No matches" (after filter)
- [ ] Pagination: server-side OffsetPage, page size 12, page controls
- [ ] Responsive layout: 1 col mobile, 2 col tablet, 3 col desktop
- [ ] Route: `/teacher/question-library` (teacher workspace) + `/admin/question-library` (updated import)
- [ ] Navigation: teacher nav tree gets "Question Library" entry
- [ ] Registry updates: module-registry, api-registry, routeRegistry, navRegistry
- [ ] Sibling import: Module 48 reuses `useQuestionsLibrary` from publish-quiz
- [ ] Publish Wizard modification: read `?selected=` from URL params (Section 8.2)
- [ ] Typecheck: zero new TypeScript errors
- [ ] Accessiblity: `role="main"`, `aria-label` on pages, card keyboard nav, dialog focus trap
- [ ] Zero new npm dependencies

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
