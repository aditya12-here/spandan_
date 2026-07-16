# Spandan Frontend — Teacher Resources Module (Context)

> Phase 1 deliverable — Dependency Analysis, Registry Analysis, Backend Compatibility, Engineering Decisions, Files to Create/Modify, Risks, Future Enhancements.

---

## 1. Existing Architecture Analysis

### 1.1 Teacher Resources — current state

The teacher resources page (`/teacher/resources`) and its history child page (`/teacher/resources/history`) are both 17-line placeholder cards:

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/teacher/pages/Resources.tsx` | 17 | Single `<Card>` with "Shared materials and reference docs." |
| `src/modules/teacher/pages/ResourcesHistory.tsx` | 17 | Single `<Card>` with "Previously used materials." |

No resource creation, no resource management, no categories, no search, no publish/unpublish, no version history exists today.

### 1.2 Available teacher infrastructure

| Component/Hook | Source | Purpose |
|---|---|---|
| `TeacherWorkspaceRoot` | `@/modules/teacher` | Composition root — ErrorBoundary + WorkspaceLoader + WorkspaceLayout + Outlet |
| `useTeacherSession` | `@/modules/teacher/hooks` | Facade: `{ userId, role, fullName, email, currentPath }` — provides teacher identity |
| `useTeacherPrefetch` | `@/modules/teacher/hooks` | Warms sessions list + unread count cache on workspace mount |
| `useTeacherNotificationsBridge` | `@/modules/teacher/hooks` | STOMP subscription + invalidation for notifications |
| `useSessionsList(params)` | `@/modules/teacher/api/queries` | Returns `OffsetPage<SessionDTO>` — used for session selector |
| `useSessionDetail(id)` | `@/modules/teacher/api/queries` | Returns `SessionDTO` — session context info |

### 1.3 Student-side resource consumption (Module 23 downstream)

The `student-learning-support` module already exists and provides the read/view side of teacher resources. Teacher Resources must produce the data that this module consumes.

| File | Purpose |
|---|---|
| `src/modules/student-learning-support/api/learningSupportService.ts` | GET-only REST calls: `getResources(sessionId)` |
| `src/modules/student-learning-support/api/queries.ts` | `useLearningSupportResources(sessionId)` |
| `src/modules/student-learning-support/types.ts` | `ResourceDTO` — the canonical resource type shared by both modules |

Key DTO from student side:
```ts
interface ResourceDTO {
  id: string;
  sessionId: string;
  title: string;
  description?: string;
  type: 'pdf' | 'video' | 'document' | 'link' | 'image' | 'other';
  url: string;
  sizeBytes?: number;
  mimeType?: string;
  createdAt: string;
}
```

### 1.4 Existing API surface for resources

The student-side `learningSupportService.ts` uses `GET /v1/learning-support/sessions/{sessionId}/resources` — a student read-only endpoint.

No teacher mutation endpoints exist for resources outside of Interventions (M38). The Interventions module (M38) added `POST` (create) and `DELETE` for resources as part of its bundle, but there is no standalone resource management API with:
- Resource update (PUT)
- Individual resource publish/unpublish
- Resource categories
- Resource version history

### 1.5 Existing query keys

```ts
queryKeys.learningSupport.resources(sessionId)  // ['learning-support', 'resources', sessionId] — existing student key
queryKeys.learningSupport.teacherInterventions.all  // ['learning-support', 'teacher-interventions'] — existing interventions key
```

No resource-specific query keys exist for dedicated resource management (categories, publish status, history, filtered lists).

### 1.6 Existing routing and navigation

| Concern | Detail |
|---|---|
| Route | `/teacher/resources` — lazy `TeacherResources` from `@/modules/teacher/pages/Resources` (placeholder) |
| Child route | `/teacher/resources/history` — lazy `TeacherResourcesHistory` from `@/modules/teacher/pages/ResourcesHistory` (placeholder) |
| Workspace | `TeacherWorkspace` (lazy from `@/modules/teacher/workspace` → `TeacherWorkspaceRoot`) |
| Guards | Inherited from `teacher-root`: maintenance → auth → session → role `['TEACHER', 'ADMIN']` |
| Nav tree | "Classroom" group: Resources (Library icon) with History child (History icon) |
| Route constants | `ROUTE_TEACHER_RESOURCES = '/teacher/resources'` and `ROUTE_TEACHER_RESOURCES_HISTORY = '/teacher/resources/history'` — already defined |

The routes are fully wired with placeholders. Both lazy import paths must be updated to point to the new module.

### 1.7 Available design system primitives

| Component | Import path | Use in teacher resources |
|---|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody`, `CardFooter` | `@/core/design-system/components/Card` | Page containers, resource cards |
| `Button` (7 variants, loading state) | `@/core/design-system/components/Button` | Add resource, edit, delete, publish action buttons |
| `Input`, `Textarea` | `@/core/design-system/components/Input` | Resource title, description fields |
| `Select` | `@/core/design-system/components/Select` | Resource type, category, session selector, type filter |
| `Badge` | `@/core/design-system/components/Badge` | Type badges, category tags, change type badges |
| `StatusBadge` | `@/core/design-system/data-display/status/StatusBadge` | Publish status (draft/published) |
| `Dialog`, `AlertDialog` | `@/core/design-system/components/Dialog` | Create/edit resource forms, delete confirmation, category management |
| `Toast` | `@/core/design-system/components/Toast` | Success/error feedback on CRUD and publish |
| `Form`, `FormField`, `FormLabel`, `FormMessage` | `@/core/design-system/components/Form` | Resource create/edit forms |
| `Skeleton`, `CardSkeleton` | `@/core/design-system/components/Skeleton` | Loading states |
| `EmptyState`, `InlineEmptyState` | `@/core/design-system/components/EmptyState` | Empty data states |
| `ErrorBanner`, `InlineError` | `@/core/design-system/components/ErrorBanner` | Error states with retry |
| `InlineAlert` | `@/core/design-system/components/InlineAlert` | Info/warning banners |
| `Spinner` | `@/core/design-system/components/Spinner` | Inline loading |
| `Pagination` | `@/core/design-system/components/Pagination` | Resource list pagination |
| `SearchInput` | `@/core/design-system/components/SearchInput` | Resource search bar |

### 1.8 Available hooks and utilities

| Hook/Utility | Source | Usage |
|---|---|---|
| `useDebouncedValue` | `@/core/hooks` | Debounce search input |
| `useForm` | `@/core/hooks` (or react-hook-form) | Form state management |
| `useAuthStore` | `@/core/state/stores/authStore` | Teacher identity |
| `useUiStore` | `@/core/state/stores/uiStore` | Toast notifications |
| `formatDate(iso, opts)` | `@/core/utils/date` | Format timestamps |
| `parseIsoDate(iso)` | `@/core/utils/date` | Parse ISO date strings |
| `FileText`, `Video`, `File`, `Link`, `Image`, `Paperclip` icons | `lucide-react` | Resource type icons |

### 1.9 Boundary with Teacher Interventions (Module 38)

Teacher Interventions has a `ResourcesTab` that manages resources as part of a learning support bundle (alongside notes, discussions, repeat sessions). The Teacher Resources module (Module 39) is a **standalone, dedicated resource management platform** with a richer feature set including categories, search/filter, version history, and individual resource publish/unpublish.

| Concern | Interventions (M38) | Resources (M39) |
|---|---|---|
| Scope | Resources as part of intervention bundle | Resources as standalone entities |
| Features | Create, delete within tab | Create, edit, delete, publish/unpublish, categories, search, version history |
| Publish | Bulk publish with notes/discussions/repeat | Individual or bulk resource publish/unpublish |
| Categories | None | Tags/categories for organization |
| History | None | Full version history at `/teacher/resources/history` |
| Student view | Via Learning Support | Same shared view |

Data relationship: Both modules operate on the same `ResourceDTO` entities in the Learning Support Service. Resources created in either module appear in both. The modules are frontend UX boundaries only — the backend resource entity is shared.

Cross-module dependency: Teacher Resources creates/manages resources that both modules share. No circular dependency.

---

## 2. Dependency Analysis

### 2.1 What this module depends on

| Dependency | Source | Purpose |
|---|---|---|
| `TeacherWorkspaceRoot` | `@/modules/teacher` | Composition root — ErrorBoundary + WorkspaceLoader + WorkspaceLayout + Outlet |
| `useTeacherSession` | `@/modules/teacher/hooks` | Facade: `{ userId, role, fullName, email, currentPath }` — provides teacher identity |
| `useTeacherPrefetch` | `@/modules/teacher/hooks` | Warms sessions list + unread count cache on workspace mount |
| `useTeacherNotificationsBridge` | `@/modules/teacher/hooks` | STOMP subscription + invalidation for notifications (used when publishing resources) |
| `useSessionsList(params)` | `@/modules/teacher/api/queries` | Session selector — lists ended sessions to pick one for resource management |
| `useSessionDetail(id)` | `@/modules/teacher/api/queries` | Session context (title, date) for the selected session |
| `apiClient` | `@/core/api/client` | REST calls to Learning Support Service |
| `normalizeApiError` | `@/core/api/errors` | Error normalization for all API calls |
| `queryKeys` | `@/core/state/queryKeys` | Cache invalidation keys |
| `Iso8601Date` | `@/core/api/types` | Date typing for DTOs |
| Design system (Card, Button, Input, Select, Badge, Dialog, Toast, Skeleton, EmptyState, ErrorBanner, Pagination, Form, FormField, FileUpload, InlineAlert, StatusBadge, Spinner, SearchInput) | `@/core/design-system/components/*`, `@/core/design-system/data-display/*` | UI primitives |
| `ROUTE_TEACHER_RESOURCES`, `ROUTE_TEACHER_RESOURCES_HISTORY` | `@/common/constants/routes` | Route path constants |
| `useDebouncedValue` | `@/core/hooks` | Debounce search input |
| `formatDate(iso, opts)` | `@/core/utils/date` | Date formatting |
| `ResourceDTO` | `@/modules/student-learning-support/types` | Reused resource type definition (source of truth) |
| `useSessionsList({ filter: { status: 'ended' } })` | `@/modules/teacher/api/queries` | Ended sessions for session selector |
| `lucide-react` icons | Third-party | File type icons, action icons |

### 2.2 What depends on this module

| Consumer | How it consumes | Phase |
|---|---|---|
| Student Learning Support (Module 23) | Reads published resources via `GET /v1/learning-support/sessions/{sessionId}/resources` | Existing (student reads resources the teacher creates) |
| Student Learning Support | Resources are visible to students after teacher publishes them | Existing |
| `routeRegistry` | Lazy imports `TeacherResources` from `@/modules/teacher-resources/TeacherResources` | This Phase |
| `routeRegistry` | Lazy imports `TeacherResourcesHistory` from `@/modules/teacher-resources/TeacherResourcesHistory` | This Phase |
| `workspaceNavRegistry` | Already has `teacher-resources` nav tree with `History` child | Already wired |
| `@/common/constants/routes` | `ROUTE_TEACHER_RESOURCES`, `ROUTE_TEACHER_RESOURCES_HISTORY` | Already defined |

### 2.3 Boundary with Teacher Interventions (Module 38)

Teacher Interventions has a `ResourcesTab` that manages resources as part of a learning support bundle (alongside notes, discussions, repeat sessions). The Teacher Resources module (Module 39) is a **standalone, dedicated resource management platform** with a richer feature set including categories, search/filter, version history, and individual resource publish/unpublish.

Data relationship: Both modules operate on the same `ResourceDTO` entities in the Learning Support Service. Resources created in either module appear in both. The modules are frontend UX boundaries only — the backend resource entity is shared.

Cross-module dependency: Teacher Resources creates/manages resources that both modules share. No circular dependency.

---

## 3. Registry Analysis

### 3.1 Module Registry drift

| Source | Registry claims | Actual |
|---|---|---|
| Teacher Resources | Listed as placeholder page at `teacher/pages/Resources.tsx` (17 lines) | 17-line placeholder |
| Teacher Resources History | Listed as placeholder page at `teacher/pages/ResourcesHistory.tsx` (17 lines) | 17-line placeholder |
| Module inventory | Not listed as a separate feature module | Module 39 will create `teacher-resources/` |

**Drift Notice:** The module registry does not yet list `teacher-resources` as a standalone feature module. Phase 2 will add it.

### 3.2 API Registry — services consumed by Teacher Resources

| Service | Port | Gateway prefix | Teacher Resources usage |
|---|---|---|---|
| Learning Support Service | 8092 | `/api/v1/learning-support/...` | Resource CRUD, publish/unpublish, categories, version history |
| Notification Service | 8087 | `/api/v1/notifications/...` | Push notification to students when resources are published |
| Auth Service | 8081 | `/api/v1/auth/...` | Teacher identity (via `useTeacherSession`) |

### 3.3 Route Registry

| Concern | Detail |
|---|---|
| Route id | `teacher-resources` (child of `teacher-root`) |
| Path | `/teacher/resources` |
| Lazy import (current) | `@/modules/teacher/pages/Resources` → `TeacherResources` |
| Lazy import (target) | `@/modules/teacher-resources/TeacherResources` → `TeacherResources` |
| Child route | `teacher-resources-history` at `/teacher/resources/history` |
| Child lazy (current) | `@/modules/teacher/pages/ResourcesHistory` → `TeacherResourcesHistory` |
| Child lazy (target) | `@/modules/teacher-resources/TeacherResourcesHistory` → `TeacherResourcesHistory` |
| Guards | Inherited from `teacher-root`: maintenance → auth → session → role `['TEACHER', 'ADMIN']` |
| Nav tree | "Classroom" group: Resources (Library icon) with History child (History icon) |

The route is fully wired with placeholders. Both lazy import paths must be updated to point to the new module.

### 3.4 Query Keys relevant to resources

Existing keys that can be reused:
```ts
queryKeys.learningSupport.resources(sessionId)  // ['learning-support', 'resources', sessionId] — existing
queryKeys.polling.sessions.list(params)          // sessions list for session selector — existing
queryKeys.polling.sessions.detail(id)            // session detail — existing
```

New keys needed (see §6.12):
- `queryKeys.teacherResources.all`
- `queryKeys.teacherResources.list(sessionId, filters)` — resource list with search/filter
- `queryKeys.teacherResources.detail(resourceId)` — single resource detail
- `queryKeys.teacherResources.categories` — all resource categories
- `queryKeys.teacherResources.history(resourceId)` — version history for a resource
- `queryKeys.teacherResources.publishStatus(sessionId)` — publish state for session resources

### 3.5 WebSocket topics

| Topic | Purpose | Status |
|---|---|---|
| `/user/{userId}/queue/notifications` | Receive notification when resources are published (both teacher and student) | Already wired in `useTeacherNotificationsBridge` |

The module does NOT subscribe to additional WS topics. Publishing triggers a REST call that backend sends notifications via the existing notification channel.

### 3.6 Existing route constants

```ts
export const ROUTE_TEACHER_RESOURCES = '/teacher/resources' as const;         // Already exists
export const ROUTE_TEACHER_RESOURCES_HISTORY = '/teacher/resources/history' as const; // Already exists
```

No new route constants needed.

---

## 4. Backend Compatibility Analysis

### 4.1 Existing endpoints (reusable)

| Method | Path | Used by | Status |
|---|---|---|---|
| `GET` | `/v1/learning-support/sessions/{sessionId}/resources` | List resources for a session | Existing (student-side, also usable by teacher) |
| `POST` | `/v1/learning-support/sessions/{sessionId}/resources` | Create a resource | Existing (from Interventions M38) |
| `DELETE` | `/v1/learning-support/resources/{resourceId}` | Delete a resource | Existing (from Interventions M38) |

### 4.2 Required new endpoints

#### Resource update and detail

| Method | Path | Purpose | Status |
|---|---|---|---|
| `GET` | `/v1/learning-support/resources/{resourceId}` | Get single resource detail | New (need for edit view) |
| `PUT` | `/v1/learning-support/resources/{resourceId}` | Update resource metadata | New (not currently in Interventions — needed for edit) |

#### Publish/unpublish (individual)

| Method | Path | Purpose | Status |
|---|---|---|---|
| `POST` | `/v1/learning-support/resources/{resourceId}/publish` | Publish a single resource (visible to students) | New |
| `POST` | `/v1/learning-support/resources/{resourceId}/unpublish` | Unpublish a resource (hidden from students) | New |
| `POST` | `/v1/learning-support/sessions/{sessionId}/resources/publish-all` | Publish all draft resources for a session | New |
| `POST` | `/v1/learning-support/sessions/{sessionId}/resources/unpublish-all` | Unpublish all published resources for a session | New |
| `GET` | `/v1/learning-support/sessions/{sessionId}/resources/publish-status` | Get publish status for all resources in a session | New |

#### Categories

| Method | Path | Purpose | Status |
|---|---|---|---|
| `GET` | `/v1/learning-support/resource-categories` | List all resource categories | New |
| `POST` | `/v1/learning-support/resource-categories` | Create a category | New |
| `PUT` | `/v1/learning-support/resource-categories/{categoryId}` | Update a category | New |
| `DELETE` | `/v1/learning-support/resource-categories/{categoryId}` | Delete a category | New |

#### Version history

| Method | Path | Purpose | Status |
|---|---|---|---|
| `GET` | `/v1/learning-support/resources/{resourceId}/history` | Get version history for a resource | New |
| `GET` | `/v1/learning-support/sessions/{sessionId}/resources/history` | Get all resource changes for a session | New |

### 4.3 New DTO shapes

```ts
// Core resource DTO (shared with student-learning-support)
interface ResourceDTO {
  id: string;
  sessionId: string;
  title: string;
  description?: string;
  type: 'pdf' | 'video' | 'document' | 'link' | 'image' | 'other';
  url: string;
  sizeBytes?: number;
  mimeType?: string;
  categoryId?: string;
  publishStatus: 'draft' | 'published';
  publishedAt?: Iso8601Date;
  createdAt: Iso8601Date;
  updatedAt: Iso8601Date;
}

// Request DTOs
interface CreateResourceRequest {
  title: string;
  description?: string;
  type: 'pdf' | 'video' | 'document' | 'link' | 'image' | 'other';
  url: string;
  sizeBytes?: number;
  mimeType?: string;
  categoryId?: string;
}

interface UpdateResourceRequest {
  title?: string;
  description?: string;
  type?: 'pdf' | 'video' | 'document' | 'link' | 'image' | 'other';
  url?: string;
  sizeBytes?: number;
  mimeType?: string;
  categoryId?: string;
}

// Category DTOs
interface ResourceCategoryDTO {
  id: string;
  name: string;
  color?: string;         // For UI badge/tag display
  resourceCount: number;   // How many resources in this category
  createdAt: Iso8601Date;
}

interface CreateResourceCategoryRequest {
  name: string;
  color?: string;
}

// Version history DTOs
interface ResourceVersionDTO {
  id: string;
  resourceId: string;
  title: string;
  description?: string;
  type: 'pdf' | 'video' | 'document' | 'link' | 'image' | 'other';
  url: string;
  sizeBytes?: number;
  mimeType?: string;
  categoryId?: string;
  changedBy: string;       // Teacher userId
  changedAt: Iso8601Date;
  changeType: 'created' | 'updated' | 'published' | 'unpublished' | 'deleted';
}

// Publish status
interface ResourcePublishStatusDTO {
  sessionId: string;
  total: number;
  published: number;
  draft: number;
  resources: {
    id: string;
    title: string;
    publishStatus: 'draft' | 'published';
    publishedAt?: Iso8601Date;
  }[];
}
```

### 4.4 Notification integration

When resources are published (individually or bulk), the backend must:
1. Mark resources as published
2. Push a notification to all students in the session via Notification Service (`/user/{userId}/queue/notifications`)
3. The student notification contains a deep link to `/student/learning-support?sessionId={sessionId}&focus=resources`

### 4.5 Backend compatibility verdict

**Partially compatible — requires new endpoints.** The existing Learning Support Service has basic resource CRUD (list, create, delete). New endpoints are needed for:
- Resource detail and update (GET/PUT single resource)
- Individual and bulk publish/unpublish
- Resource categories CRUD
- Resource version history
- Publish status reporting

The existing `ResourceDTO` type needs a `publishStatus` field and `categoryId` field added.

### 4.6 Frontend prohibitions (enforced by architecture)

| Prohibition | Rule |
|---|---|
| No file upload in v1 | URL-based resources only; file upload deferred to future enhancement |
| No frontend resource storage | All resource files live on backend; frontend stores URLs and metadata only |
| No frontend version diff | Version history is backend-computed; frontend displays only |
| No auto-publishing | Teacher must explicitly click "Publish" (individual or bulk) |
| No student PII in resource management | Resources are content-only; no student data in resource metadata |
| No analytics computation | View/download counts are backend-computed if available |

---

## 5. Engineering Decisions

### 5.1 Module location

**Decision: Create a `teacher-resources/` module at `src/modules/teacher-resources/`, peer to `teacher-interventions/` and `teacher-analytics/`. The route registry lazy imports change from `@/modules/teacher/pages/Resources` and `@/modules/teacher/pages/ResourcesHistory` to `@/modules/teacher-resources/TeacherResources` and `@/modules/teacher-resources/TeacherResourcesHistory`.**

| Alternative | Considered | Rejected because |
|---|---|---|
| New standalone `teacher-resources/` module | **Selected** | Follows the established feature-module pattern; clean separation from teacher workspace infrastructure |
| In-place rewrite of `Resources.tsx` and `ResourcesHistory.tsx` | considered | Teacher module would accumulate resource management forms, categories, history views — too much for a single pages folder |
| Merge into `teacher-interventions/` | considered | User explicitly stated this is NOT interventions — separate lifecycle, separate UX |

### 5.2 Page composition — Resource Index

**Decision: Two-page module: `/teacher/resources` (Resource Index) and `/teacher/resources/history` (Resource History). The index page is the primary management interface.**

```
TeacherResources (page — /teacher/resources)
├── PageHeader — "Resources" title + subtitle + action buttons
├── SessionSelector — dropdown to pick a session (required)
├── CategoryFilter — filter chips/tabs for resource categories
├── SearchBar — debounced search by title
├── ResourceGrid — grid/card view of resources
│   ├── ResourceCard (per resource): icon, title, type badge, date, publish status, actions
│   └── Empty / Error / Loading states
├── CreateResourceDialog — modal: title, description, type, URL, category
├── EditResourceDialog — modal: pre-populated fields for edit
├── DeleteResourceDialog — confirmation dialog
├── PublishBar — bulk publish/unpublish controls
│   └── PublishStatusSummary — draft vs published counts
└── Pagination — for large resource collections

TeacherResourcesHistory (page — /teacher/resources/history)
├── PageHeader — "Resource History" title + subtitle
├── SessionSelector — dropdown to pick a session (optional, filters history)
├── HistoryList — chronological list of resource changes
│   ├── HistoryItem (per change): resource name, change type badge, date, changed by
│   └── Empty / Error / Loading states
└── Pagination — for large history collections
```

### 5.3 Session context

**Decision: The Resources index page requires a session to operate on. A `SessionSelector` dropdown at the top allows selecting a session. The page defaults to the most recent ended session if available.**

The `sessionId` flows to all child components. When session changes, the resource list, categories, and publish status all refetch. Uses `useSessionsList({ filter: { status: 'ended' } })` to populate the dropdown.

The History page also has an optional session selector — if no session is selected, it shows history across all sessions (or the last N changes).

### 5.4 Resource list view — grid with card layout

**Decision: Resources render as a responsive grid of `ResourceCard` components. Each card shows the resource type icon, title, description preview, type badge, publish status badge, date, and action buttons (edit, delete, publish/unpublish).**

```tsx
function ResourceCard({ resource, onEdit, onDelete, onTogglePublish }: ResourceCardProps) {
  // Card layout:
  // [FileTypeIcon] [Title] [Type Badge] [Publish Status Badge]
  // [Description preview — truncated to 2 lines]
  // [Date] [Edit] [Delete] [Publish/Unpublish toggle]
}
```

**Rationale:** Grid layout is visually scannable for content-heavy resource lists. Cards allow clear separation of metadata and actions.

| Alternative | Considered | Rejected because |
|---|---|---|
| Table/list view | considered | Hard to show type icons; less scannable for visual content types (images, videos) |
| Grid of cards | **Selected** | Scannable, icon-rich, action buttons visible |
| Single-row list with expand | considered | Extra click to see description; hides metadata |

### 5.5 Resource types and icons

**Decision: Each resource type maps to a specific icon:**

| Resource Type | Icon | Badge color |
|---|---|---|
| `pdf` | `FileText` | Red |
| `video` | `Video` | Blue |
| `document` | `File` | Indigo |
| `link` | `Link` | Green |
| `image` | `Image` | Purple |
| `other` | `Paperclip` | Gray |

### 5.6 Resource CRUD

**Decision: Create and Edit use dialog/modal forms. Delete uses a confirmation dialog.**

| Action | UX | Form fields |
|---|---|---|
| Create | Dialog: "Add Resource" | title (required), description (optional), type (required, select), URL (required), category (optional, select from existing) |
| Edit | Dialog: "Edit Resource" (pre-populated) | Same as create, all fields pre-filled |
| Delete | AlertDialog: "Delete [title]?" | Confirmation only |
| View | Card click → opens URL in new tab | N/A |

**Create flow:** Teacher clicks "Add Resource" → dialog opens → fill form → submit → POST to API → card appears in grid → toast success.

**File upload deferred to future enhancement** (RE-RES-1). V1 supports URL-based resources only.

### 5.7 Publish/unpublish lifecycle

**Decision: Resources have two states: `draft` (editable, not visible to students) and `published` (read-only metadata, visible to students). Toggle is per-resource via an action button on each card, plus bulk publish/unpublish for the entire session.**

```
Draft (default on create)
  ├── Editable (edit, delete enabled)
  ├── Not visible to students
  └── → Publish → Published

Published
  ├── Metadata is read-only (edit disabled, delete still allowed with warning)
  ├── Visible to students via M23
  ├── Triggered notification
  └── → Unpublish → Draft
```

**Bulk actions:**
- "Publish All" button (visible when at least one resource is draft) — publishes all draft resources for the session
- "Unpublish All" button (visible when at least one resource is published) — unpublishes all published resources

### 5.8 Categories/tags

**Decision: Optional categories for organizing resources. Categories are created/managed separately (not per-session). A category filter chip row at the top filters the resource grid.**

Categories are global across all sessions. Teachers create/edit/delete categories from the resource page via a "Manage Categories" button that opens a dialog.

Each resource can be assigned to one category (via the create/edit form). The category filter shows chip buttons — clicking a chip filters the grid to only show resources in that category. "All" chip shows all resources.

### 5.9 Search and filter

**Decision: Debounced search bar filters resources by title client-side. Type filter dropdown and category filter chips provide additional filtering.**

| Filter | Implementation | Scope |
|---|---|---|
| Search | Client-side debounced (300ms) | Filters by title (exact/substring match) |
| Category | Client-side filter | Chip buttons, or "All" |
| Type | Client-side filter | Dropdown: all, pdf, video, document, link, image, other |
| Publish status | Client-side filter | Dropdown: all, draft, published |

**Rationale:** For typical teacher resource collections (<200 items/session), client-side filtering is fast and avoids extra API calls. If performance becomes an issue, server-side search can be added (RE-RES-5).

### 5.10 Resource History page

**Decision: The `/teacher/resources/history` page shows a chronological log of resource changes for a session (or across sessions). Each entry shows the resource name, change type badge, timestamp, and who made the change.**

Change types:
- `created` — "Created [title]" (green badge)
- `updated` — "Updated [title]" (blue badge)
- `published` — "Published [title]" (green badge)
- `unpublished` — "Unpublished [title]" (yellow badge)
- `deleted` — "Deleted [title]" (red badge)

The history page also has an optional session selector. If a session is selected, only changes for resources in that session are shown. If no session is selected, recent changes across all sessions are shown (paginated).

### 5.11 Cache strategy

| Data | Query | staleTime | Refetch on focus | Notes |
|---|---|---|---|---|
| Session list (ended) | `useSessionsList({ filter: { status: 'ended' } })` | 30s | Yes | For session selector |
| Session detail | `useSessionDetail(id)` | 30s | Yes | Contextual info |
| Resource list | `useResources(sessionId, filters)` | 30s | Yes | Teacher may edit — short stale time |
| Resource detail | `useResourceDetail(resourceId)` | 30s | Yes | For edit dialog |
| Resource categories | `useResourceCategories()` | 5min | No | Slow-changing |
| Publish status | `usePublishStatus(sessionId)` | 30s | Yes | Reflects edits |
| Resource history | `useResourceHistory(sessionId)` | 2min | No | Historical; not time-sensitive |

### 5.12 Query keys

**Decision: Extend `queryKeys.learningSupport` with a `teacherResources` namespace for resource-specific keys.**

```ts
// Extend existing learningSupport keys:
learningSupport: {
  // ... existing keys (notes, discussions, resources, repeat, teacherInterventions)
  teacherResources: {
    all: ['learning-support', 'teacher-resources'] as const,
    list: (sessionId: string, filters?: ResourceFilters) =>
      [...queryKeys.learningSupport.teacherResources.all, 'list', sessionId, filters] as const,
    detail: (resourceId: string) =>
      [...queryKeys.learningSupport.teacherResources.all, 'detail', resourceId] as const,
    categories: () =>
      [...queryKeys.learningSupport.teacherResources.all, 'categories'] as const,
    publishStatus: (sessionId: string) =>
      [...queryKeys.learningSupport.teacherResources.all, 'publish-status', sessionId] as const,
    history: (sessionId?: string) =>
      [...queryKeys.learningSupport.teacherResources.all, 'history', sessionId] as const,
    historyDetail: (resourceId: string) =>
      [...queryKeys.learningSupport.teacherResources.all, 'history', resourceId] as const,
  },
}
```

Invalidation on resource mutation:
- Create → invalidate `list(sessionId)` + `publishStatus(sessionId)`
- Update → invalidate `list(sessionId)`, `detail(resourceId)`, `historyDetail(resourceId)`
- Delete → invalidate `list(sessionId)`, `publishStatus(sessionId)`
- Publish/unpublish → invalidate `list(sessionId)`, `publishStatus(sessionId)`, `history(sessionId)`
- Category CRUD → invalidate `categories()`

### 5.13 Resource card layout — detailed spec

Each `ResourceCard` displays:

```
┌─────────────────────────────────────────────┐
│ [TypeIcon]  Title                   [Status] │
│            Type badge  ·  Category tag      │
│            Description preview (2 lines max) │
│            Created/Updated date             │
│            [Open] [Edit] [Delete] [Pub/Unpub]│
└─────────────────────────────────────────────┘
```

The card is clickable — clicking anywhere opens the resource URL in a new tab (`target="_blank" rel="noopener noreferrer"`). Action buttons have `e.stopPropagation()` to prevent card click.

### 5.14 Responsive layout

| Breakpoint | Layout |
|---|---|
| `< 768px` (mobile) | Single column; cards full-width; filters stack above grid |
| `768-1023px` (tablet) | 2-column grid; filters inline |
| `≥ 1024px` (desktop) | 3-column grid; filters in header row |

### 5.15 Form state management

**Decision: React Hook Form (`useForm`) for create/edit resource forms with Zod schema validation. Category management uses Dialog with its own form.**

Create/Edit Resource form validation:
- `title`: required, 1-200 characters
- `description`: optional, max 1000 characters
- `type`: required, must be valid resource type
- `url`: required, valid URL format
- `categoryId`: optional

### 5.16 Loading states

| Widget | Loading state |
|---|---|
| Session selector | `Skeleton` select |
| Resource grid | Grid of 6x `CardSkeleton` |
| Category filter | Row of 4x `Skeleton` chips |
| Create/Edit dialog | No skeleton (renders immediately) |
| History list | 5x `Skeleton` list items |
| Publish summary | `Skeleton` inline |

### 5.17 Empty states

| View | Empty state |
|---|---|
| No session selected | "Select a session to manage resources" |
| No resources for session | "No resources added yet. Click 'Add Resource' to get started." |
| No search results | "No resources match your search." |
| No resources in category | "No resources in this category." |
| No history for session | "No resource changes recorded for this session." |
| No categories | "No categories created yet. Categories help organize your resources." |

### 5.18 Error handling

Each section handles its own error state:
- Resource list error → `ErrorBanner` in grid area with retry
- Create/Edit form error → `FormMessage` on relevant field + toast
- Delete error → toast "Failed to delete resource"
- Publish/unpublish error → `InlineAlert` above publish bar + toast
- Category fetch error → `InlineError` in filter area
- History fetch error → `ErrorBanner` in history list

### 5.19 No WebSocket subscriptions

The module does not subscribe to additional WS topics. Publishing/unpublishing is a REST call; the backend handles notification dispatch.

### 5.20 Resource file upload — deferred

**Decision: URL-based resource creation only in v1. File upload (multipart) is deferred to a future enhancement (RE-RES-1).**

The create form accepts a URL and resource type. For downloadable files, the teacher uploads the file externally and pastes the URL. The backend may validate the URL accessibility.

### 5.21 Accessibility

- Forms use proper `<label>` elements via `FormField`/`FormLabel`
- Resource cards have `aria-label` describing the resource title and type
- Action buttons have `aria-label` ("Edit [title]", "Delete [title]", "Publish [title]")
- Publish/unpublish toggle has `aria-pressed` or `role="switch"`
- Category filter chips have `aria-pressed` for active state
- Empty states have `role="status"` for screen reader announcement
- Error banners have `role="alert"`
- Pagination has `aria-label` and `aria-current="page"`
- File type icons have `aria-hidden="true"` (decorative)
- Color-blind accessible status badges (text + icon, not color-only)

### 5.22 Student resource DTO — shared source of truth

**Decision: Reuse `ResourceDTO` from `@/modules/student-learning-support/types` to ensure data consistency between teacher and student views. If the DTO needs additional fields (like `publishStatus`, `categoryId`), extend the shared type rather than creating a teacher-specific variant.**

---

## 6. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/teacher-resources/context.md` | This file | — |
| `src/modules/teacher-resources/index.ts` | Barrel export | 15 |
| `src/modules/teacher-resources/types.ts` | DTOs: CreateResourceRequest, UpdateResourceRequest, ResourceCategoryDTO, CreateResourceCategoryRequest, ResourceVersionDTO, ResourcePublishStatusDTO, ResourceFilters | 80 |
| `src/modules/teacher-resources/TeacherResources.tsx` | Page root — composes session selector, filters, resource grid, CRUD dialogs, publish bar | 150 |
| `src/modules/teacher-resources/TeacherResourcesHistory.tsx` | History page — session selector, chronological change log | 100 |
| `src/modules/teacher-resources/api/resourcesService.ts` | REST calls: resource CRUD, publish/unpublish, categories, history | 120 |
| `src/modules/teacher-resources/api/queries.ts` | TanStack Query hooks for all resource data + mutations | 130 |
| `src/modules/teacher-resources/hooks/useResourceFilters.ts` | Client-side filter state (search, type, category, publish status) | 40 |
| `src/modules/teacher-resources/hooks/useResourceSession.ts` | Active session state management | 30 |
| `src/modules/teacher-resources/components/SessionSelector.tsx` | Session dropdown for selecting target session | 50 |
| `src/modules/teacher-resources/components/ResourceGrid.tsx` | Responsive grid of ResourceCard components | 40 |
| `src/modules/teacher-resources/components/ResourceCard.tsx` | Single resource card with icon, metadata, actions | 80 |
| `src/modules/teacher-resources/components/CreateResourceDialog.tsx` | Modal form for creating a resource | 80 |
| `src/modules/teacher-resources/components/EditResourceDialog.tsx` | Modal form for editing a resource | 60 |
| `src/modules/teacher-resources/components/DeleteResourceDialog.tsx` | Confirmation dialog for deleting a resource | 40 |
| `src/modules/teacher-resources/components/CategoryFilter.tsx` | Filter chip row for resource categories | 50 |
| `src/modules/teacher-resources/components/CategoryManager.tsx` | Dialog for managing categories (create/edit/delete) | 80 |
| `src/modules/teacher-resources/components/PublishBar.tsx` | Bulk publish/unpublish controls with status summary | 60 |
| `src/modules/teacher-resources/components/ResourceSearchBar.tsx` | Debounced search input | 30 |
| `src/modules/teacher-resources/components/ResourceEmptyState.tsx` | Empty state for no-session-selected | 30 |
| `src/modules/teacher-resources/components/HistoryList.tsx` | Chronological list of resource changes | 60 |
| `src/modules/teacher-resources/components/HistoryItem.tsx` | Single history entry with change type badge | 40 |
| `src/modules/teacher-resources/__tests__/TeacherResources.test.tsx` | Page render + session selector + resource grid | 80 |
| `src/modules/teacher-resources/__tests__/TeacherResourcesHistory.test.tsx` | History page render | 50 |
| `src/modules/teacher-resources/__tests__/ResourceCard.test.tsx` | Card render, actions, click | 60 |
| `src/modules/teacher-resources/__tests__/CreateResourceDialog.test.tsx` | Create form validation + submission | 70 |
| `src/modules/teacher-resources/__tests__/EditResourceDialog.test.tsx` | Edit form pre-population + submission | 60 |
| `src/modules/teacher-resources/__tests__/DeleteResourceDialog.test.tsx` | Delete confirmation flow | 40 |
| `src/modules/teacher-resources/__tests__/CategoryFilter.test.tsx` | Category chips selection | 40 |
| `src/modules/teacher-resources/__tests__/CategoryManager.test.tsx` | Category CRUD flow | 60 |
| `src/modules/teacher-resources/__tests__/PublishBar.test.tsx` | Publish/unpublish flow | 50 |
| `src/modules/teacher-resources/__tests__/ResourceSearchBar.test.tsx` | Debounced search | 35 |
| `src/modules/teacher-resources/__tests__/HistoryList.test.tsx` | History display + pagination | 45 |
| `src/modules/teacher-resources/__tests__/resourcesService.test.ts` | API service calls | 60 |

**Total: 34 files, ~1850 lines (est)**

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Change lazy import `TeacherResources` from `@/modules/teacher/pages/Resources` to `@/modules/teacher-resources/TeacherResources`; change `TeacherResourcesHistory` from `@/modules/teacher/pages/ResourcesHistory` to `@/modules/teacher-resources/TeacherResourcesHistory` |
| `src/core/state/queryKeys.ts` | Extend `learningSupport` namespace with `teacherResources.*` keys (list, detail, categories, publishStatus, history, historyDetail) |
| `src/modules/teacher/pages/Resources.tsx` | Replace placeholder with re-export redirect to `@/modules/teacher-resources/TeacherResources` (or delete — see cleanup note) |
| `src/modules/teacher/pages/ResourcesHistory.tsx` | Same — replace with re-export redirect |
| `docs/constitution/06-module-registry.md` | Add teacher-resources module entry; update teacher module page count (remove Resources and ResourcesHistory from teacher module count); add dependency graph entry |
| `docs/constitution/07-api-registry.md` | Update Learning Support Service entry: add resource detail/update endpoints, publish/unpublish endpoints, category CRUD endpoints, version history endpoints; add `publishStatus` and `categoryId` to ResourceDTO |
| `src/modules/student-learning-support/types.ts` | Extend `ResourceDTO` with `publishStatus?: 'draft' | 'published'` and `categoryId?: string` fields (optional for backward compatibility with student view) |

### Files to clean up (future pass)

| Path | Action |
|---|---|
| `src/modules/teacher/pages/Resources.tsx` | Dead code after route registry update — can be deleted in cleanup pass |
| `src/modules/teacher/pages/ResourcesHistory.tsx` | Same — dead code after route registry update |

### No npm dependencies

Zero new npm packages required.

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

All design system components are from `@/core/design-system/components/*`, `@/core/design-system/data-display/*`. React Hook Form is used in existing modules for form state.

---

## 8. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| Learning Support Service resource endpoints lack individual publish/unpublish | PublishBar calls existing bulk publish endpoint as fallback; individual publish deferred to endpoint availability | High — blocking for individual publish |
| Resource `ResourceDTO` lacks `publishStatus` and `categoryId` fields | Extend the shared DTO in `student-learning-support/types.ts` with optional fields; frontend gracefully handles undefined | Medium |
| Category management endpoints don't exist | CategoryManager shows "Categories coming soon" empty state; resource create/edit omits category field | Medium |
| Version history endpoints don't exist | History page shows "History coming soon" empty state | Medium |
| Resource update endpoint (`PUT /resources/{id}`) not available | EditResourceDialog shows "Edit not available" and redirects to create new resource | Medium |
| Resource detail endpoint (`GET /resources/{id}`) not available | EditResourceDialog pre-populates from resource list data (full DTO from list response) | Low |
| Session selector requires `useSessionsList` with ended sessions filter | `useSessionsList` supports `ListParams` with status filter; if backend doesn't filter, client can filter | Low |
| Tab/route state lost on navigation between resources and history | Both pages are separate routes; navigation preserves scroll/state via React Router | Low |
| Form state lost on accidental navigation | Standard browser behavior; `beforeunload` not needed for form dialogs (teacher must dismiss dialog first) | Low |
| Publish status not reflected in student view immediately | Backend handles publish → notification → student fetch cycle; student view uses staleTime: 5min, so delay expected | Low |
| Category deletion breaks resource associations | Backend handles category deletion with SET NULL or cascade; frontend shows warning in delete dialog | Low |
| Dead code in `teacher/pages/Resources.tsx` and `ResourcesHistory.tsx` | Route registry update makes these unreachable; cleanup in future pass; no runtime impact | Low |

---

## 9. Recommended Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-RES-1 — File upload for resources

Extend the create resource form with a `FileUpload` component that sends multipart data to the Learning Support Service. Automatically detect file type and set the resource type accordingly.

- **Benefits:** Teachers can upload PDFs, documents, images directly without external hosting.
- **Trade-offs:** Requires multipart upload endpoint in Learning Support Service; storage and bandwidth costs.
- **Estimated impact:** Medium (frontend), High (backend).

### RE-RES-2 — Resource thumbnail preview

Show thumbnail previews for image and PDF resources in the card grid, instead of generic file type icons.

- **Benefits:** Visual scannability; teachers can identify resources by preview.
- **Trade-offs:** Requires thumbnail generation on backend; additional API call or embedded thumbnail URL.
- **Estimated impact:** Low (frontend), Medium (backend).

### RE-RES-3 — Resource download/view tracking

Track how many students have viewed/downloaded each resource. Display view counts on the resource card.

- **Benefits:** Teachers see which resources are most useful.
- **Trade-offs:** Requires analytics tracking endpoint; privacy considerations.
- **Estimated impact:** Low (frontend), Medium (backend).

### RE-RES-4 — Bulk resource operations

Support selecting multiple resources and performing bulk actions: publish, unpublish, delete, move to session, assign category.

- **Benefits:** Efficient management for sessions with many resources.
- **Trade-offs:** Checkbox selection state management; confirmation for bulk delete.
- **Estimated impact:** Medium.

### RE-RES-5 — Server-side resource search

For sessions with 200+ resources, switch from client-side filtering to server-side search with paginated results.

- **Benefits:** Performance at scale.
- **Trade-offs:** Requires API changes; network latency on each filter change.
- **Estimated impact:** Low (frontend), Medium (backend).

### RE-RES-6 — Resource drag-and-drop reordering

Allow teachers to drag and drop resources to reorder them. Store the display order in the backend.

- **Benefits:** Teachers can prioritize resources.
- **Trade-offs:** Requires `order` field in ResourceDTO and reorder endpoint; DnD library dependency.
- **Estimated impact:** Medium.

### RE-RES-7 — Resource version diff view

Show a diff between two versions of a resource in the history page (what changed: title, description, type, URL).

- **Benefits:** Teachers can see exactly what changed in each update.
- **Trade-offs:** Requires version comparison data from backend.
- **Estimated impact:** Low (frontend), Medium (backend).

### RE-RES-8 — Multi-session resource sharing

Allow sharing a resource across multiple sessions (publish to multiple sessions) without duplicating.

- **Benefits:** Reuse common resources (syllabus, grading rubric) across sessions.
- **Trade-offs:** Many-to-many relationship between resources and sessions; UI for selecting target sessions.
- **Estimated impact:** High.

### RE-RES-9 — Resource templates

Save frequently used resource configurations (type, default description format) as templates for quick creation.

- **Benefits:** Reduce repetitive data entry.
- **Trade-offs:** Template storage and management UI.
- **Estimated impact:** Medium.

### RE-RES-10 — Resource collection embedding

Allow embedding a collection of resources into a session summary page or student dashboard widget.

- **Benefits:** Students see relevant resources without navigating to Learning Support.
- **Trade-offs:** Cross-module component sharing.
- **Estimated impact:** Medium.

### RE-RES-11 — Unpublish confirmation with student impact warning

When unpublishing a resource that has been viewed by students, show a warning: "This resource has been viewed by N students. Unpublishing will hide it from their view."

- **Benefits:** Teacher awareness of impact.
- **Trade-offs:** Requires view count data from backend.
- **Estimated impact:** Low.

### RE-RES-12 — Resource expiry/scheduling

Allow setting a publish schedule (publish on date X, unpublish on date Y) for time-sensitive resources.

- **Benefits:** Exam preparation materials that auto-hide after exam.
- **Trade-offs:** Scheduling infrastructure on backend.
- **Estimated impact:** Medium.

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
