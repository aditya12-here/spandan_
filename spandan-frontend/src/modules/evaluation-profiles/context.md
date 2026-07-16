# Spandan Frontend — Evaluation Profiles Module (Context)

> Phase 1 deliverable — architecture analysis, registry analysis, backend
> compatibility, engineering decisions, files to create, files to modify,
> dependencies, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Evaluation Profiles — current state

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/admin/pages/EvaluationProfiles.tsx` | 17 | Placeholder card: "Define rubrics and weightings." |
| `src/modules/admin/context.md` | — | Lists placeholder as admin feature page |

**No profile CRUD, no metric selection, no weight assignment, no preview, no teacher route exists today.** The page is purely decorative.

### 1.2 Existing profile-related infrastructure

| Module | Capability |
|---|---|
| **Module 33 — Teacher Analytics** | Defines `ClassroomAnalyticsDTO`, `StudentCategoryDTO`, `DistributionDTO`, `TrendDTO`. Provides `useClassroomAnalytics(id)`, `useStudentCategories(id)` hooks. Analytical data source — profiles configure how analytics interprets student performance. |
| **Module 21 — Authentication** | `useAuthStore` for user identity, role gating. Profiles are teacher-owned; auth provides `userId` for scoping. |
| **Module 30 — Teacher Module** | Teacher workspace root, `useTeacherSession` facade. Evaluation profiles are accessed from the teacher workspace. |
| **Module 34 — Teacher Students** | Student roster, detail views. Profiles affect how student performance categories are interpreted. |

### 1.3 Existing API surface

| Method | Path | Service | Consumer | Status |
|---|---|---|---|---|
| `GET` | `/api/v1/analytics/classroom/{id}` | Analytics Service | `teacher-analytics/api/queries.ts` | Pre-existing |
| `GET` | `/api/v1/analytics/classroom/{id}/students` | Analytics Service | `teacher-analytics/api/queries.ts` | Pre-existing |

**No evaluation profiles endpoints exist in the API registry.** Must be added:
- `GET /evaluation-profiles` — list teacher-owned profiles
- `POST /evaluation-profiles` — create profile
- `PUT /evaluation-profiles/{id}` — update profile
- `DELETE /evaluation-profiles/{id}` — delete profile
- `POST /evaluation-profiles/{id}/duplicate` — duplicate profile
- `GET /evaluation-profiles/metrics` — list available metrics from Analytics Service

### 1.4 Existing query keys

From `core/api/queryKeys.ts`:

```ts
analytics: {
  all: ['analytics'] as const,
  classroom: (id: string) => [...queryKeys.analytics.all, 'classroom', id] as const,
  // ... sub-resources
}
```

No evaluation profile keys exist. They will be added.

### 1.5 Existing routing

| Concern | Detail |
|---|---|
| **Admin route** | `/admin/evaluation-profiles` → lazy `AdminEvaluationProfiles` from `@/modules/admin/pages/EvaluationProfiles` (17-line placeholder). Guard: `AuthGuard → RoleGuard(ADMIN)`. |
| **Teacher route** | No dedicated evaluation profiles route exists under `/teacher/...`. |
| **Nav (admin)** | "Library" group: Question Library, **Evaluation Profiles** (`/admin/evaluation-profiles`, icon: BookOpen), Notifications. |
| **Nav (teacher)** | No "Evaluation Profiles" entry in teacher nav tree. |

### 1.6 Existing design system primitives

| Component | Import path |
|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody` | `@/core/design-system/components/Card` |
| `Button` (7 variants, 3 sizes, loading state) | `@/core/design-system/components/Button` |
| `Spinner` (4 sizes, `role="status"`) | `@/core/design-system/components/Spinner` |
| `Skeleton`, `CardSkeleton` | `@/core/design-system/components/Skeleton` |
| `Badge` | `@/core/design-system/components/Badge` |
| `EmptyState`, `InlineEmptyState` | `@/core/design-system/components/EmptyState` |
| `ErrorBanner`, `InlineError` | `@/core/design-system/components/ErrorBanner` |
| `Input`, `Textarea`, `Select`, `Label`, `FormControl` | `@/core/design-system/components/Form` |
| `Dialog` | `@/core/design-system/components/Dialog` |
| `Toast` | `@/core/design-system/components/Toast` |
| `Pagination` | `@/core/design-system/components/Pagination` |
| `MetricCard`, `StatisticCard` | `@/core/design-system/data-display` |

### 1.7 Existing form and validation infrastructure

| Concern | Tool | Status |
|---|---|---|
| Form state | `react-hook-form` | Already in `package.json` |
| Schema validation | `zod` + `@hookform/resolvers` | Already in `package.json` |
| Form components | `Input`, `Select`, `Label`, `FormControl` from design system | Available |
| Validation schemas | `src/common/validation/schemas/` | Available |

---

## 2. Registry Analysis

### 2.1 Module Registry drift

| Source | Registry claims | Actual |
|---|---|---|
| Admin placeholder | `admin/pages/EvaluationProfiles.tsx` listed | 17-line placeholder — correct |
| Evaluation Profiles | Not listed as a separate feature module | Module 49 will create `evaluation-profiles/` |

**Drift Notice:** No drift detected. Evaluation profiles is not yet listed as a separate module. The admin placeholder will be converted to a re-export (same pattern as QuestionLibrary and QuestionEditor).

### 2.2 API Registry — endpoints to add

| Method | Path | Service | Consumer | Notes |
|---|---|---|---|---|
| `GET` | `/evaluation-profiles` | Analytics Service | List teacher-owned profiles | Returns `EvaluationProfileDTO[]` |
| `POST` | `/evaluation-profiles` | Analytics Service | Create profile | Request: `CreateProfileRequest` |
| `PUT` | `/evaluation-profiles/{id}` | Analytics Service | Update profile | Request: `UpdateProfileRequest` |
| `DELETE` | `/evaluation-profiles/{id}` | Analytics Service | Delete profile | Returns `204 No Content` |
| `POST` | `/evaluation-profiles/{id}/duplicate` | Analytics Service | Duplicate profile | Returns new `EvaluationProfileDTO` |
| `GET` | `/evaluation-profiles/metrics` | Analytics Service | List available metrics | Returns `EvaluationMetricDTO[]` |

### 2.3 Route Registry

| Concern | Detail |
|---|---|
| **Admin route** | `/admin/evaluation-profiles` → lazy `AdminEvaluationProfiles` from `@/modules/admin/pages/EvaluationProfiles` (placeholder). Will be updated to re-export from new module. |
| **Teacher route** | `/teacher/evaluation-profiles` — **new route** → lazy from `@/modules/evaluation-profiles/EvaluationProfiles` |
| Guards (teacher) | Inherited from `teacher-root`: maintenance → auth → session → role |
| Guards (admin) | Inherited from `admin-root`: maintenance → auth → session → role |

### 2.4 Navigation Registry

| Concern | Detail |
|---|---|
| Admin nav | Already has `admin-evaluation-profiles` in "Library" group (icon: BookOpen) — no change needed |
| Teacher nav | **Must add** `teacher-evaluation-profiles` in "Classroom" group (icon: BookOpen) |

### 2.5 Referenced Modules — Compatibility Check

| Module | Status | Notes |
|---|---|---|
| **Module 33 — Teacher Analytics** | ✅ Complete | Provides analytics data that profiles configure; preview feature reuses analytics queries |
| **Module 21 — Authentication** | ✅ Complete | `useAuthStore` for teacher identity; `userId` scopes profiles |
| **Module 30 — Teacher Module** | ✅ Complete | `useTeacherSession` for session state, teacher workspace plumbing |
| **Module 34 — Teacher Students** | ✅ Complete | Student categorization affected by profile selection; read-only consumption |

---

## 3. Backend Compatibility Analysis

### 3.1 Endpoints consumed by Evaluation Profiles

| Method | Path | Used by | Status |
|---|---|---|---|
| `GET` | `/evaluation-profiles` | `useEvaluationProfiles` — list profiles | ❌ **Must be added** |
| `POST` | `/evaluation-profiles` | `useCreateProfileMutation` | ❌ **Must be added** |
| `PUT` | `/evaluation-profiles/{id}` | `useUpdateProfileMutation` | ❌ **Must be added** |
| `DELETE` | `/evaluation-profiles/{id}` | `useDeleteProfileMutation` | ❌ **Must be added** |
| `POST` | `/evaluation-profiles/{id}/duplicate` | `useDuplicateProfileMutation` | ❌ **Must be added** |
| `GET` | `/evaluation-profiles/metrics` | `useEvaluationMetrics` — list available metrics | ❌ **Must be added** |

**All six endpoints are new and must be added to the Analytics Service (or a new dedicated service).**

### 3.2 DTO shapes (assumed from backend conventions)

```ts
interface EvaluationProfileDTO {
  id: string;
  name: string;
  description?: string;
  teacherId: string;
  metrics: WeightedMetric[];
  categorizationStrategy: CategorizationStrategy;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

interface WeightedMetric {
  metricId: string;
  metricName: string;
  weight: number; // 0-100
}

interface EvaluationMetricDTO {
  id: string;
  name: string;
  description: string;
  defaultValue: number;
}

interface CategorizationStrategy {
  type: 'threshold' | 'percentile' | 'custom';
  config: Record<string, unknown>;
}

interface CreateProfileRequest {
  name: string;
  description?: string;
  metrics: { metricId: string; weight: number }[];
  categorizationStrategy: CategorizationStrategy;
}

interface UpdateProfileRequest = CreateProfileRequest;

interface PreviewResultDTO {
  simulatedAccuracy: number;
  simulatedParticipation: number;
  categoryDistribution: { category: string; count: number; percentage: number }[];
}
```

### 3.3 Backend compatibility verdict

**Not compatible.** All six required endpoints are absent. The module can be fully implemented on the frontend with proper error handling for missing endpoints (all API calls will 404 until the backend is implemented).

---

## 4. Engineering Decisions

### 4.1 Module location

**Decision:** Create `src/modules/evaluation-profiles/` as a feature module. Peer to `teacher-analytics/` and `question-library/`.

| Alternative | Considered | Rejected because |
|---|---|---|
| New `evaluation-profiles/` module | **Selected** | Standalone CRUD module with form UI, preview, and no sub-feature relationship to analytics |
| Merge into `teacher-analytics/` | considered | Profiles are configuration templates, not analytics reports. Different concerns — analytics consumes profiles. |
| Merge into `admin/` | considered | Profiles are teacher-owned (per business rules). Admin has a placeholder re-export. |

### 4.2 Route placement: teacher workspace + admin workspace

**Decision:** Register `/teacher/evaluation-profiles` with role gate `TEACHER`. Update `/admin/evaluation-profiles` import to re-export from the new module (same pattern as QuestionLibrary and QuestionEditor).

**Reason:** Profiles are teacher-owned tools. Admin also needs access to review profiles. Both roles share the same component; access control (ownership) is enforced by the backend on profile operations.

**Rejected:** Teacher-only (admin loses oversight), admin-only (teachers can't manage their profiles).

### 4.3 Profile CRUD: single page with create/edit dialog

**Decision:** Single list page (`/teacher/evaluation-profiles`) with:
- Profile list (cards or table)
- "Create Profile" button → opens create dialog/modal
- Click on existing profile → opens edit dialog/modal
- Delete with confirmation dialog
- Duplicate button per profile

**Reason:** Profiles are configuration templates (not documents). A list + dialog pattern is lightweight, avoids route switching on every edit, and follows the established pattern of CreateSessionDialog in teacher-sessions.

**Rejected:** Separate create/edit routes (too heavyweight for configuration objects), inline editing (complex state management, poor UX for weight assignment).

### 4.4 Form library: React Hook Form + Zod

**Decision:** Use `react-hook-form` with `zod` validation for profile create/edit forms.

**Reason:** Both libraries are already in `package.json`. RHF provides performant form state management with minimal re-renders. Zod provides type-safe schema validation consistent with the codebase.

**Rejected:** Raw `useState` + manual validation (too complex for multi-field forms with weights and metrics).

### 4.5 Profile editor layout

**Decision:** Dialog/modal-based editor with sections:

```
┌──────────────────────────────────────┐
│  Create Evaluation Profile           │
├──────────────────────────────────────┤
│  Profile Name: [______________]      │
│  Description:  [______________]      │
│                                      │
│  Metrics:                            │
│  ┌──────────────────────────────────┐│
│  │ ☐ Accuracy           Weight: [50]││
│  │ ☐ Participation      Weight: [30]││
│  │ ☐ Completion         Weight: [20]││
│  │ + Add Metric                     ││
│  └──────────────────────────────────┘│
│                                      │
│  Categorization Strategy:            │
│  [Threshold-based ▼]                 │
│  High: ≥ [80]  Medium: ≥ [50]  Low  │
│                                      │
│  [Preview]         [Cancel] [Save]   │
└──────────────────────────────────────┘
```

### 4.6 Metric selection: card-based checkboxes

**Decision:** Available metrics displayed as a checklist with name, description, and weight input. Weight inputs are number fields with validation (0-100, required if metric selected).

**Reason:** Card/checkbox pattern is intuitive for selecting from a known set. Weight input alongside each metric allows direct manipulation.

**Rejected:** Drag-and-drop weight assignment (over-engineered for v1), slider inputs (less precise for teachers).

### 4.7 Weight validation

**Decision:** Weights are validated per-metric (0-100 range) but no constraint that they must sum to 100. The backend is authoritative for business rules.

**Reason:** Weight interpretation is backend-specific. Some strategies may use normalization rather than strict percentage allocation.

**Rejected:** Client-side sum-to-100 enforcement (may contradict backend policy; causes friction when backend doesn't require it).

### 4.8 Categorization strategy: dropdown + dynamic config

**Decision:** Display supported strategies from `GET /evaluation-profiles/metrics` (or a dedicated endpoint). Teacher selects one strategy, and the config section renders accordingly (e.g., threshold values for "threshold" strategy).

**Reason:** Backend owns the list of supported strategies and their config shapes. Frontend renders dynamically based on the selected type.

**Rejected:** Hard-coded strategy types (backend can add new strategies without frontend changes).

### 4.9 Preview: simulated evaluation

**Decision:** Preview button in the editor dialog opens a preview panel showing simulated results based on current metric weights and categorization strategy. Preview is computed client-side using:
- Current metrics and weights
- A sample dataset (aggregated classroom analytics from `useClassroomAnalytics`)
- The selected categorization strategy

Preview is for visual feedback only — it never saves, never modifies backend state.

**Rejected:** Backend-hosted preview (adds latency, requires a new endpoint), no preview (teachers can't assess impact before saving).

### 4.10 Preview panel: inline within dialog

**Decision:** Preview renders as a section within the same dialog (not a separate route, not a separate dialog).

```
┌──────────────────────────────────────┐
│  Create Evaluation Profile           │
├──────────────────────────────────────┤
│  ...form fields...                   │
│                                      │
│  ─── Preview ─────────────────────── │
│  Estimated accuracy distribution:    │
│  High: 45%  Medium: 35%  Low: 20%   │
│                                      │
│  This preview uses sample data.      │
│  ─────────────────────────────────   │
│                                      │
│  [Cancel]                    [Save]  │
└──────────────────────────────────────┘
```

### 4.11 Delete: confirmation dialog + cache invalidation

**Decision:** Clicking Delete on a profile opens a confirmation dialog. On confirm, `DELETE /evaluation-profiles/{id}` is called. On success, invalidate `queryKeys.evaluationProfiles.all`. On error, show `ErrorBanner` with retry.

Same pattern as `DeleteConfirmDialog` in question-library (Module 48).

**Rejected:** No confirmation (accidental deletion), optimistic removal (page count drift if paginated).

### 4.12 Duplicate: server-side

**Decision:** Clicking Duplicate on a profile calls `POST /evaluation-profiles/{id}/duplicate`. The backend creates a new profile with copied metrics, weights, and categorization strategy. The frontend invalidates the list cache and highlights the new profile.

**Rejected:** Client-side duplicate + create (would duplicate request body logic; server-side is cleaner).

### 4.13 Save strategy: explicit save only

**Decision:** No auto-save. Teacher must explicitly click "Save" to persist. Cancel discards all changes.

**Reason:** Configuration forms should be explicit. Auto-save on a form with weightages would create inconsistent intermediate states.

**Rejected:** Auto-save on blur (creates partial saves), save on every change (chatty API).

### 4.14 Refresh strategy

| Data | Query | staleTime | gcTime | Refetch on focus |
|---|---|---|---|---|
| Profile list | `useEvaluationProfiles()` | 30s | 5min | Yes |
| Available metrics | `useEvaluationMetrics()` | 5min | 30min | No |
| Profile detail | `useEvaluationProfile(id)` | 30s | 5min | Yes |
| Preview data | Derived from current form state (no network call) | N/A | N/A | N/A |

### 4.15 Cache strategy

**Decision:** New query keys under `queryKeys.evaluationProfiles.*`:

```ts
evaluationProfiles: {
  all: ['evaluation-profiles'] as const,
  list: () => [...queryKeys.evaluationProfiles.all, 'list'] as const,
  detail: (id: string) => [...queryKeys.evaluationProfiles.all, 'detail', id] as const,
  metrics: () => [...queryKeys.evaluationProfiles.all, 'metrics'] as const,
}
```

### 4.16 Error handling

| Scenario | UI Treatment |
|---|---|
| Profile list load failure | `ErrorBanner` + retry |
| Create/update failure | Inline `ErrorBanner` within dialog + field-level errors |
| Delete failure | `ErrorBanner` above profile list |
| Duplicate failure | `ErrorBanner` above profile list |
| Metrics load failure | `EmptyState` with "Could not load metrics" |
| Validation errors | Inline field errors via RHF + Zod |
| Network error | `ErrorBanner variant="network"` |

### 4.17 Loading states

| View | Loading state |
|---|---|
| Profile list | 3x `CardSkeleton` |
| Create/edit dialog | `Spinner` in save button |
| Metrics checklist (dialog) | `Skeleton` rows |
| Preview section | `Skeleton` with text line placeholders |

### 4.18 Empty states

| View | Empty state |
|---|---|
| No profiles | "No evaluation profiles yet. Create one to configure how student performance is evaluated." with CTA button |
| No metrics available | "No evaluation metrics available. Contact your administrator." |

### 4.19 Responsive layout

| Breakpoint | Profile list | Editor dialog |
|---|---|---|
| `< 640px` (mobile) | Card list (1 col) | Full-screen dialog |
| `640px - 1023px` (tablet) | Card list (2 col) | Large dialog |
| `≥ 1024px` (desktop) | Card grid (2-3 col) | Fixed-width dialog |

### 4.20 Zero new npm dependencies

All needed libraries are already in `package.json`:
- `react-hook-form`, `@hookform/resolvers`, `zod` — form + validation
- `@tanstack/react-query` — server state
- `react-router-dom` — navigation
- `lucide-react` — icons
- Design system primitives — components

### 4.21 Accessibility

- Dialog: focus trap, `role="dialog"`, `aria-modal="true"`, `aria-labelledby`
- Form fields: associated `<label>`, `aria-describedby` for validation messages
- Weight inputs: `aria-valuenow`, `aria-valuemin`, `aria-valuemax`
- Profile list: keyboard navigable cards with `tabindex="0"`
- Preview: `aria-live="polite"` for dynamic preview updates
- Delete confirm: `role="alertdialog"`, focus on cancel button
- WCAG AA color contrast for all badges and status indicators

---

## 5. Evaluation Profiles Architecture

### 5.1 Page composition

```
EvaluationProfiles (page — /teacher/evaluation-profiles and /admin/evaluation-profiles)
│
├── Page header
│   ├── Title: "Evaluation Profiles"
│   ├── Description: "Create and manage evaluation configurations."
│   └── "Create Profile" button
│
├── Profile list (grid/cards)
│   ├── Loading: CardSkeleton (3 items)
│   ├── Error: ErrorBanner + retry
│   ├── Empty: EmptyState with CTA
│   └── Cards: ProfileCard components
│       ├── Profile name
│       ├── Description (truncated)
│       ├── Metric count badge
│       ├── Categorization strategy label
│       ├── Created date
│       └── Action buttons: Edit, Duplicate, Delete
│
├── Create/Edit dialog
│   ├── Profile name (required, text input)
│   ├── Description (optional, textarea)
│   ├── Metrics section
│   │   ├── Available metrics (checkboxes with weight inputs)
│   │   ├── Loading: metric skeleton rows
│   │   └── "Add Metric" placeholder
│   ├── Categorization strategy (dropdown)
│   │   └── Strategy config (dynamic, based on selected type)
│   ├── Preview section (collapsible)
│   │   ├── Simulated category distribution
│   │   ├── "This preview uses sample data" disclaimer
│   │   └── Loading: preview skeleton
│   ├── Save (primary button)
│   └── Cancel (secondary button)
│
└── Delete confirmation dialog
    ├── Profile name
    ├── Warning: "This action cannot be undone."
    └── Confirm / Cancel buttons
```

### 5.2 Data flow

```
EvaluationProfiles (page)
│
├── useEvaluationProfiles() → { data, isLoading, isError, error, refetch }
│   └── GET /evaluation-profiles → EvaluationProfileDTO[]
│
├── useEvaluationMetrics() → { data: EvaluationMetricDTO[], isLoading }
│   └── GET /evaluation-profiles/metrics → EvaluationMetricDTO[]
│       └── Called when editor dialog opens (staleTime: 5min)
│
├── [Action: Create]
│   ├── Open create dialog (empty form)
│   ├── Fill name, description, select metrics with weights
│   ├── Select categorization strategy
│   ├── View live preview (derived from form state)
│   └── Save → useCreateProfileMutation.mutate(data)
│       └── POST /evaluation-profiles → EvaluationProfileDTO
│           └── onSuccess → invalidate queryKeys.evaluationProfiles.all
│
├── [Action: Edit]
│   ├── Open edit dialog (pre-filled with profile data)
│   ├── Modify fields
│   ├── View live preview
│   └── Save → useUpdateProfileMutation.mutate({ id, data })
│       └── PUT /evaluation-profiles/{id} → EvaluationProfileDTO
│           └── onSuccess → invalidate queryKeys.evaluationProfiles.all
│
├── [Action: Duplicate]
│   └── useDuplicateProfileMutation.mutate(id)
│       └── POST /evaluation-profiles/{id}/duplicate → EvaluationProfileDTO
│           └── onSuccess → invalidate queryKeys.evaluationProfiles.all
│
├── [Action: Delete]
│   ├── Open confirm dialog
│   └── useDeleteProfileMutation.mutate(id)
│       └── DELETE /evaluation-profiles/{id} → 204 No Content
│           └── onSuccess → invalidate queryKeys.evaluationProfiles.all
│
└── [Preview]
    └── PreviewEngine (pure function: form state → simulated distribution)
        ├── Reads current metric weights from form state
        ├── Applies to sample classroom analytics (if available) or synthetic data
        └── Returns category distribution for display
```

### 5.3 ProfileCard component

```
┌─────────────────────────────────────┐
│  Standard Evaluation                │
│  Default grading rubric             │
│  ─────────────────────────────      │
│  Metrics: 3  |  Strategy: Threshold │
│  Created: Jul 16, 2026              │
│                                     │
│  [Edit]  [Duplicate]  [Delete]      │
└─────────────────────────────────────┘
```

---

## 6. State Management

### 6.1 Local state (no global store)

| State | Type | Owner | Managed by |
|---|---|---|---|
| Editor dialog open | `boolean` | EvaluationProfiles page | `useState` |
| Profile being edited | `EvaluationProfileDTO \| null` | EvaluationProfiles page | `useState` |
| Form state | `CreateProfileRequest` | Editor dialog | React Hook Form |
| Preview computed | `PreviewResultDTO \| null` | Editor dialog | Derived from form state |
| Delete dialog open | `boolean` | EvaluationProfiles page | `useState` |
| Profile to delete | `string \| null` | EvaluationProfiles page | `useState` |

**No global state introduced.** All state is local to the EvaluationProfiles page and its dialogs.

### 6.2 React Query

| Query | Cache key | staleTime | gcTime | Refetch on focus |
|---|---|---|---|---|
| Profile list | `queryKeys.evaluationProfiles.list()` | 30s | 5min | Yes |
| Available metrics | `queryKeys.evaluationProfiles.metrics()` | 5min | 30min | No |
| Profile detail | `queryKeys.evaluationProfiles.detail(id)` | 30s | 5min | Yes |
| Create mutation | N/A | N/A | N/A | Invalidates `all` |
| Update mutation | N/A | N/A | N/A | Invalidates `all` |
| Delete mutation | N/A | N/A | N/A | Invalidates `all` |
| Duplicate mutation | N/A | N/A | N/A | Invalidates `all` |

---

## 7. Data Flow

```
evaluationProfilesService.list() → GET /evaluation-profiles
evaluationProfilesService.create(data) → POST /evaluation-profiles
evaluationProfilesService.update(id, data) → PUT /evaluation-profiles/{id}
evaluationProfilesService.delete(id) → DELETE /evaluation-profiles/{id}
evaluationProfilesService.duplicate(id) → POST /evaluation-profiles/{id}/duplicate
evaluationProfilesService.getMetrics() → GET /evaluation-profiles/metrics

useEvaluationProfiles() → { data, isLoading, isError, error, refetch }
useEvaluationMetrics() → { data: EvaluationMetricDTO[], isLoading }
useCreateProfileMutation() → { mutate, isPending }
useUpdateProfileMutation() → { mutate, isPending }
useDeleteProfileMutation() → { mutate, isPending }
useDuplicateProfileMutation() → { mutate, isPending }

queryClient.invalidateQueries({ queryKey: queryKeys.evaluationProfiles.all })
    ↓ triggers refetch on successful mutation
```

---

## 8. Integration with Teacher Analytics (Module 33)

### 8.1 Profile → Analytics consumption contract

Module 49 produces evaluation profiles. Module 33 (Teacher Analytics) will consume the selected profile in a future phase to adjust how student performance categories are interpreted.

The integration point is a profile selector in the Analytics page that allows the teacher to choose which evaluation profile to apply. When a profile is selected:

1. The analytics page reads the profile's metric weights and categorization strategy
2. Student categorization adjusts based on the profile's threshold configuration
3. The "Apply Profile" preview in Analytics shows before/after comparison

**This integration is NOT implemented in Phase 2.** Module 49 only creates and manages profiles. Module 33 integration is tracked as RE-EP-1 (see Section 12).

### 8.2 Public API for consumption

The evaluation-profiles module exports for future consumption:

```ts
export { type EvaluationProfileDTO, type WeightedMetric, type CategorizationStrategy } from './types';
export { useEvaluationProfiles, useEvaluationProfile } from './api/queries';
```

Module 33 can import these to display the currently selected profile and adjust analytics rendering.

---

## 9. File Structure

```
src/modules/evaluation-profiles/
├── context.md                                    # This file
├── EvaluationProfiles.tsx                         # Page composition (list + dialogs)
├── index.ts                                      # Barrel export
├── types.ts                                      # DTOs + request/response types
├── api/
│   ├── index.ts                                  # Barrel
│   ├── evaluationProfilesService.ts              # REST calls (6 endpoints)
│   ├── queries.ts                                # TanStack Query hooks (list, detail, metrics)
│   └── mutations.ts                              # TanStack Query mutations (create, update, delete, duplicate)
├── hooks/
│   ├── useProfileForm.ts                         # RHF + Zod form wrapper
│   ├── usePreview.ts                             # Preview computation from form state
│   └── index.ts                                  # Barrel
├── components/
│   ├── ProfileCard.tsx                           # Single profile card
│   ├── ProfileList.tsx                           # Responsive card grid
│   ├── ProfileEditorDialog.tsx                   # Create/edit dialog with form
│   ├── MetricSelector.tsx                        # Available metrics checklist with weight inputs
│   ├── StrategySelector.tsx                      # Categorization strategy dropdown + config
│   ├── PreviewSection.tsx                        # Inline preview panel
│   ├── DeleteConfirmDialog.tsx                   # Delete confirmation
│   └── EmptyState.tsx                            # Contextual empty state
└── __tests__/
    ├── EvaluationProfiles.test.tsx               # Page integration test
    ├── ProfileCard.test.tsx                      # Card rendering + actions test
    ├── ProfileEditorDialog.test.tsx              # Form interaction test
    ├── MetricSelector.test.tsx                   # Metric selection test
    ├── StrategySelector.test.tsx                 # Strategy selection test
    ├── PreviewSection.test.tsx                   # Preview rendering test
    ├── DeleteConfirmDialog.test.tsx              # Dialog interaction test
    ├── useProfileForm.test.ts                    # Form hook test
    ├── usePreview.test.ts                        # Preview computation test
    ├── evaluationProfilesService.test.ts         # API service test
    └── mutations.test.ts                         # Mutation hook tests
```

---

## 10. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/evaluation-profiles/context.md` | This file | — |
| `src/modules/evaluation-profiles/types.ts` | DTOs: EvaluationProfileDTO, WeightedMetric, EvaluationMetricDTO, CategorizationStrategy, CreateProfileRequest, UpdateProfileRequest, PreviewResultDTO | 60 |
| `src/modules/evaluation-profiles/EvaluationProfiles.tsx` | Page composition (list, dialog orchestration, delete confirm) | 150 |
| `src/modules/evaluation-profiles/api/evaluationProfilesService.ts` | REST calls (6 endpoints) | 60 |
| `src/modules/evaluation-profiles/api/queries.ts` | TanStack Query hooks (list, detail, metrics) | 50 |
| `src/modules/evaluation-profiles/api/mutations.ts` | TanStack Query mutations (create, update, delete, duplicate) | 60 |
| `src/modules/evaluation-profiles/api/index.ts` | Barrel | 5 |
| `src/modules/evaluation-profiles/hooks/useProfileForm.ts` | RHF + Zod form schema and resolver | 50 |
| `src/modules/evaluation-profiles/hooks/usePreview.ts` | Preview computation logic | 40 |
| `src/modules/evaluation-profiles/hooks/index.ts` | Barrel | 3 |
| `src/modules/evaluation-profiles/components/ProfileCard.tsx` | Single profile card | 50 |
| `src/modules/evaluation-profiles/components/ProfileList.tsx` | Responsive card grid with loading/error/empty | 60 |
| `src/modules/evaluation-profiles/components/ProfileEditorDialog.tsx` | Create/edit dialog with form | 120 |
| `src/modules/evaluation-profiles/components/MetricSelector.tsx` | Metric checkboxes + weight inputs | 70 |
| `src/modules/evaluation-profiles/components/StrategySelector.tsx` | Strategy dropdown + dynamic config | 50 |
| `src/modules/evaluation-profiles/components/PreviewSection.tsx` | Inline preview panel | 60 |
| `src/modules/evaluation-profiles/components/DeleteConfirmDialog.tsx` | Delete confirmation | 40 |
| `src/modules/evaluation-profiles/components/EmptyState.tsx` | Contextual empty state | 35 |
| `src/modules/evaluation-profiles/index.ts` | Barrel export | 15 |
| `src/modules/evaluation-profiles/__tests__/EvaluationProfiles.test.tsx` | Page integration | 70 |
| `src/modules/evaluation-profiles/__tests__/ProfileCard.test.tsx` | Card render | 35 |
| `src/modules/evaluation-profiles/__tests__/ProfileEditorDialog.test.tsx` | Form interaction | 60 |
| `src/modules/evaluation-profiles/__tests__/MetricSelector.test.tsx` | Metric selection | 40 |
| `src/modules/evaluation-profiles/__tests__/StrategySelector.test.tsx` | Strategy selection | 35 |
| `src/modules/evaluation-profiles/__tests__/PreviewSection.test.tsx` | Preview rendering | 35 |
| `src/modules/evaluation-profiles/__tests__/DeleteConfirmDialog.test.tsx` | Dialog interaction | 35 |
| `src/modules/evaluation-profiles/__tests__/useProfileForm.test.ts` | Form hook | 45 |
| `src/modules/evaluation-profiles/__tests__/usePreview.test.ts` | Preview computation | 40 |
| `src/modules/evaluation-profiles/__tests__/evaluationProfilesService.test.ts` | API service | 35 |
| `src/modules/evaluation-profiles/__tests__/mutations.test.ts` | Mutation hooks | 45 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Add `TeacherEvaluationProfiles` lazy import. Add route entry for `/teacher/evaluation-profiles` in teacher children. Change admin lazy import to re-export from new module. |
| `src/modules/admin/pages/EvaluationProfiles.tsx` | Replace 17-line placeholder with re-export from `@/modules/evaluation-profiles/EvaluationProfiles` (exported as `AdminEvaluationProfiles`) |
| `src/core/navigation/registry/workspaceNavRegistry.ts` | Add `teacher-evaluation-profiles` nav item to teacher "Classroom" group (icon: BookOpen) |
| `src/core/api/queryKeys.ts` | Add `evaluationProfiles` key factory: `all`, `list()`, `detail(id)`, `metrics()` |
| `docs/constitution/06-module-registry.md` | Add evaluation-profiles module entry; update admin placeholder reference; add dependency graph entry; update file counts |
| `docs/constitution/07-api-registry.md` | Add 6 new evaluation profiles endpoints; add evaluation-profiles as consumer |

### Files to remove (or update)

The admin `EvaluationProfiles` placeholder (`src/modules/admin/pages/EvaluationProfiles.tsx`) is replaced with a re-export. The original file should be updated, not removed (to avoid breaking the import path in route registry).

---

## 11. Dependencies

**Zero new npm dependencies.** All needed packages are already in `package.json`:

```json
"react": "^18.3.1",
"react-router-dom": "^6.27.0",
"@tanstack/react-query": "^5.59.0",
"react-hook-form": "^7.53.0",
"@hookform/resolvers": "^3.9.0",
"zod": "^4.4.3",
"zustand": "^4.5.5",
"lucide-react": "^0.453.0"
```

Uses existing design system: `Card`, `Button`, `Badge`, `Spinner`, `Skeleton`, `EmptyState`, `ErrorBanner`, `Input`, `Textarea`, `Select`, `Dialog`, `Toast` from `@/core/design-system/components`.

Uses existing form infrastructure: `react-hook-form` + `zod` + `@hookform/resolvers`.

---

## 12. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| All 6 backend endpoints absent | Frontend implements full UI with error handling; all API calls will 404 until backend is implemented | High |
| `GET /evaluation-profiles/metrics` contract not specified | Stub metrics data for development; dynamic rendering based on response shape | Medium |
| Categorization strategy config shapes unknown | `StrategySelector` renders strategy-specific config fields dynamically based on `type` | Medium |
| Preview accuracy depends on sample data | Preview section has disclaimer; uses classroom analytics data when available, synthetic data as fallback | Low |
| Profile list grows large (100+ profiles) | Pagination with `OffsetPage`; page size 12 | Low |
| Form re-renders with many metrics | React Hook Form isolates field re-renders; preview computation memoized | Low |
| Dialog focus trap on mobile | Design system Dialog handles focus management; test on mobile viewports | Low |
| Admin route import path change | Admin placeholder file updated to re-export (not removed) — existing imports continue to work | Low |
| Teacher nav item missing | Must add `teacher-evaluation-profiles` to workspaceNavRegistry.ts | Low |

---

## 13. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-EP-1 — Profile selector in Teacher Analytics

Add a "Select Profile" dropdown to the Teacher Analytics page (`/teacher/analytics`). When a profile is selected, student categorization adjusts based on the profile's thresholds.

- **Benefits:** Teachers can see how different evaluation methodologies affect student performance interpretation.
- **Estimated impact:** Medium (modify TeacherAnalytics.tsx to consume profile data + adjust categorization display).

### RE-EP-2 — Profile comparison

Select two profiles and compare their evaluation results side-by-side.

- **Benefits:** Teachers can evaluate different methodologies before applying one.
- **Estimated impact:** High (new UI component, comparison logic).

### RE-EP-3 — Profile import/export

Export a profile as JSON and import it (for sharing between teachers or across environments).

- **Benefits:** Reuse profiles across teachers/schools.
- **Trade-offs:** Backend must support import (POST with full profile payload).
- **Estimated impact:** Medium (frontend file read/write + backend endpoint).

### RE-EP-4 — Default/active profile indicator

Mark one profile as "default" or "active" for the teacher. Analytics automatically uses the active profile without manual selection.

- **Benefits:** One-click application of the preferred evaluation methodology.
- **Estimated impact:** Low (add `isActive` boolean to profile DTO).

### RE-EP-5 — Profile version history

Track changes to profiles over time. Allow reverting to a previous version.

- **Benefits:** Audit trail for evaluation methodology changes.
- **Trade-offs:** Backend must store versions.
- **Estimated impact:** High (backend schema change, version diff UI).

### RE-EP-6 — Bulk operations (delete, duplicate)

Select multiple profiles and delete or duplicate them in one action.

- **Benefits:** Faster management for teachers with many profiles.
- **Estimated impact:** Medium (requires new backend endpoints).

---

## 14. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: module at `src/modules/evaluation-profiles/`
- [ ] Profile CRUD: create, read, update, delete — all working
- [ ] Duplicate: server-side copy with cache refresh
- [ ] Metric selection: card checklist with weight inputs
- [ ] Weight validation: 0-100 range per metric, editable
- [ ] Categorization strategy: dropdown with dynamic config
- [ ] Preview: simulated evaluation using current form state (client-side)
- [ ] Preview disclaimer: "uses sample data" notice visible
- [ ] Prohibited features: no admin-owned profiles, no shared library, no analytics editing, no student management, no approval workflow
- [ ] Teacher route: `/teacher/evaluation-profiles` registered in routeRegistry
- [ ] Admin route: `/admin/evaluation-profiles` re-exports from new module
- [ ] Navigation: teacher nav has "Evaluation Profiles" entry (BookOpen icon)
- [ ] Registry updates: module-registry, api-registry, routeRegistry, navRegistry
- [ ] Loading: CardSkeleton for list, field skeletons for dialog
- [ ] Error: ErrorBanner per scenario
- [ ] Empty states: "No profiles" with create CTA
- [ ] Typecheck: zero new TypeScript errors
- [ ] Form: React Hook Form + Zod validation
- [ ] Accessibility: dialog focus trap, aria-labels, keyboard nav
- [ ] Zero new npm dependencies
- [ ] Tests: API service, hooks, components, page integration

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
