# Spandan Frontend — Student Learning Support Module (Context)

> Phase 1 deliverable — existing architecture analysis, backend compatibility,
> engineering decisions, implementation plan.
> Phase 2 will produce the production-ready code based on this document.

---

## 1. Existing Architecture Analysis

### 1.1 Current Student Learning Support Page

| File | Lines | Purpose |
|---|---|---|
| `src/modules/student/pages/LearningSupport.tsx` | 17 | Placeholder `<Card>` — "Learning support content will render here." |
| `src/core/routing/registry/routeRegistry.ts` (line 25) | 1 | Lazy import `@/modules/student/pages/LearningSupport` → `StudentLearningSupport` |

The learning support page at `/student/learning-support` is a **17-line placeholder** — no data fetching, no resource display, no discussion viewing.

### 1.2 Existing Infrastructure

**Route wiring** (from `routeRegistry.ts`):

| Property | Value |
|---|---|
| Route ID | `student-learning-support` |
| Path | `/student/learning-support` |
| Workspace | `student` |
| Lazy import | `@/modules/student/pages/LearningSupport` → `StudentLearningSupport` |
| Guards | `[{ maintenance }, { auth }, { session }, { role, allow: ['STUDENT'] }]` |
| Icon | `BookOpen` |
| Meta title | `Learning Support` |

**Route constant** (from `common/constants/routes.ts`):
```ts
export const ROUTE_STUDENT_LEARNING_SUPPORT = '/student/learning-support' as const;
```

**Navigation** (from `workspaceNavRegistry.ts`):
The learning support nav item is in the "Learn" group of the student sidebar, alongside Home, Live Session, Analytics, and Leaderboard.

**Student workspace** (`StudentWorkspaceRoot`):
Already provides notifications bridge (`useStudentNotificationsBridge`), data prefetch (`useStudentPrefetch`), and workspace-level error fallback (`StudentWorkspaceErrorFallback`). No changes needed to workspace-level infrastructure.

### 1.3 Existing API Registry (Learning Support)

There is **no Learning Support Service** listed in the API registry (`docs/constitution/07-api-registry.md`). The existing services (auth, polling, question generation, question review, response, analytics, notification, reporting, recording, RTC) do not include a learning support endpoint namespace.

This module requires a new backend service or new endpoints within an existing service.

### 1.4 Existing Query Keys

The `queryKeys` factory has no `learningSupport` namespace. Existing namespaces: `auth`, `analytics`, `polling`, `review`, `notifications`, `library`.

### 1.5 Available Design System Components

| Component | Import | Relevance |
|---|---|---|
| `Card` variants | `@/core/design-system/components/Card` | Card, CardHeader, CardTitle, CardDescription, CardBody |
| `Button` (7 variants) | `@/core/design-system/components/Button` | Action buttons |
| `Badge` | `@/core/design-system/components/Badge` | Topic/resource badges |
| `Skeleton`, `CardSkeleton` | `@/core/design-system/components/Skeleton` | Loading states |
| `EmptyState` | `@/core/design-system/components/EmptyState` | Empty state placeholder |
| `InlineEmptyState` | `@/core/design-system/components/EmptyState` | Compact empty state |
| `ErrorBanner`, `InlineError` | `@/core/design-system/components/ErrorBanner` | Error display with retry |
| `Spinner` (4 sizes) | `@/core/design-system/components/Spinner` | Loading spinner |
| `Accordion` | `@/core/design-system/components/Accordion` | Expandable sections |
| `Tabs` | `@/core/design-system/components/Tabs` | Section navigation |
| `Toast` | `@/core/design-system/components/Toast` | Notifications |
| `ActivityFeed` | `@/core/design-system/data-display/activity-feed/ActivityFeed` | Discussion threads |
| `FilePreview` | (to verify) | Resource preview |
| `StatusBadge` | `@/core/design-system/data-display/status/StatusBadge` | Semantic status |

### 1.6 Available Hooks

| Hook | Source | Usage |
|---|---|---|
| `useAuthStore` | `@/core/state/stores/authStore` | `user?.userId` |
| `useStudentSession()` | `@/modules/student/hooks/useStudentSession` | `userId`, `fullName`, `role` |
| `useResponsive` | `@/core/hooks/useResponsive` | Responsive breakpoints |
| `useStompTopic` | `@/core/websocket/hooks/useStompTopic` | (if WS needed — unlikely for static support content) |

---

## 2. Registry Analysis

### 2.1 Module Registry (§4 — Student Routes)

| Path | Page Component | Status |
|---|---|---|
| `/student/learning-support` | `modules/student/pages/LearningSupport` | Active (placeholder) |

The module registry does not yet list a `student-learning-support` module — it still points to `modules/student/pages/LearningSupport.tsx`.

**Drift notice:** Phase 2 will add `student-learning-support` to the module inventory table (§1) as a feature module and update the file map.

### 2.2 API Registry (§2 — REST Endpoint Registry)

No Learning Support Service exists. The registry lists 11 services (ports 8080-8091). None provides learning support endpoints (teacher notes, discussions, resources, repeat session information).

**Drift notice:** Phase 2 will document the expected Learning Support API contract. When the backend creates the service, the API registry must be updated.

### 2.3 Route Registry

The route is fully wired. Only the lazy import path needs updating from `@/modules/student/pages/LearningSupport` to `@/modules/student-learning-support/StudentLearningSupport`.

---

## 3. Gap Analysis: Business Requirements vs Current Backend DTOs

### 3.1 Required Business Features

| Feature | Exists? | Notes |
|---|---|---|
| Teacher Notes | ❌ | New backend endpoint needed |
| Teacher Discussions | ❌ | New backend endpoint needed |
| Teacher Resources (with download links) | ❌ | New backend endpoint needed |
| Repeat Session Information | ❌ | New backend endpoint needed |
| Resource Viewer / Download Links | ❌ | New frontend component needed |
| Loading State | ✅ | Standard pattern in all modules |
| Empty State | ✅ | Standard pattern in all modules |
| Error State | ✅ | Standard pattern in all modules |

### 3.2 Required DTOs

The following DTOs are expected from the backend (Learning Support Service):

```ts
interface TeacherNoteDTO {
  id: string;
  sessionId: string;
  title: string;
  content: string;           // Markdown or plain text
  createdAt: string;          // ISO 8601
  updatedAt: string;          // ISO 8601
  attachments?: ResourceDTO[];
}

interface DiscussionDTO {
  id: string;
  sessionId: string;
  title: string;
  body: string;              // Teacher-authored content
  createdAt: string;
  updatedAt: string;
  // No comments, no replies — student view only
}

interface ResourceDTO {
  id: string;
  sessionId: string;
  title: string;
  description?: string;
  type: 'pdf' | 'video' | 'document' | 'link' | 'image' | 'other';
  url: string;               // Download/view URL
  sizeBytes?: number;
  mimeType?: string;
  createdAt: string;
}

interface RepeatSessionDTO {
  sessionId: string;
  originalDate: string;      // ISO 8601
  repeatDate: string;         // ISO 8601
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
}
```

### 3.3 Verdict

**Requires new backend endpoints.** No existing service provides learning support data. The frontend defines expected DTOs and treats missing/null fields gracefully. If the backend returns partial data, the relevant section is hidden.

---

## 4. Backend Compatibility Strategy

### 4.1 Expected Endpoints

| Method | Path | Expected DTO | Purpose |
|---|---|---|---|
| GET | `/v1/learning-support/sessions/{sessionId}/notes` | `TeacherNoteDTO[]` | Teacher notes for a session |
| GET | `/v1/learning-support/sessions/{sessionId}/discussions` | `DiscussionDTO[]` | Teacher discussions |
| GET | `/v1/learning-support/sessions/{sessionId}/resources` | `ResourceDTO[]` | Teacher resources |
| GET | `/v1/learning-support/sessions/{sessionId}/repeat` | `RepeatSessionDTO \| null` | Repeat session info |
| GET | `/v1/learning-support/resources/{resourceId}/download` | Binary / redirect | Resource download |

### 4.2 DTO Compatibility

All DTOs are **frontend-defined** until the backend Learning Support Service is available. When the backend returns different field names, the frontend adapter layer maps them.

### 4.3 Cache Strategy

| Data | staleTime | gcTime | Refetch on Focus | Notes |
|---|---|---|---|---|
| Notes | 5 min | 30 min | no | Teacher-authored; slow-changing |
| Discussions | 5 min | 30 min | no | Teacher-authored; slow-changing |
| Resources | 5 min | 30 min | no | Teacher-uploaded; slow-changing |
| Repeat session info | 5 min | 30 min | no | Session schedule; slow-changing |

**Reason:** Learning support content is authored by teachers and does not change during a student session. A 5-minute stale time prevents immediate refetches while keeping data fresh for a typical study session.

---

## 5. Engineering Decisions

### 5.1 Module location — `src/modules/student-learning-support/`

**Decision:** New feature module at `src/modules/student-learning-support/`, peer to `student-analytics/` and `student-leaderboard/`.

| Alternative | Considered | Rejected because |
|---|---|---|
| Inline in `modules/student/pages/` | considered | Consistent with other feature modules, but learning support has distinct sections (notes, discussions, resources, repeat) that warrant a module boundary |
| New module | **Selected** | Consistent with `student-analytics` and `student-leaderboard` pattern |

### 5.2 Component architecture — section-based layout

**Decision:** The page composes independent sections (Notes, Discussions, Resources, Repeat Session) using a tabbed or stacked layout. Each section fetches its own data.

```
StudentLearningSupport (page)
├── PageHeader (title, subtitle)
├── Tabs or Stacked layout
│   ├── NotesSection (teacher-authored notes)
│   │   ├── NoteCard (per note)
│   │   └── Empty / Error states
│   ├── DiscussionsSection (teacher discussions)
│   │   ├── DiscussionCard (per discussion)
│   │   └── Empty / Error states
│   ├── ResourcesSection (teacher resources)
│   │   ├── ResourceCard (per resource with download link)
│   │   └── Empty / Error states
│   └── RepeatSessionCard (repeat session info)
```

| Alternative | Considered | Rejected because |
|---|---|---|
| Single query at page level | considered | One error takes down the whole page; sections are independent |
| Per-section queries | **Selected** | Partial failure resilience; sections appear progressively |

### 5.3 Tabs vs stacked layout

**Decision:** Use a stacked layout (vertical sections) for the default view, with an optional tab navigation for switching between sections on mobile.

| Alternative | Considered | Rejected because |
|---|---|---|
| Tabs only | considered | Learning support content is not mutually exclusive; student should see all sections |
| Stacked (vertical) | **Selected** | All sections visible at a glance; familiar reading pattern |
| Accordion | considered | Hides content behind clicks; poor discoverability |

**Why:** Learning support is a reading experience. Stacked sections let the student scroll through notes, discussions, and resources in one flow. On mobile (<768px), a tab bar at the top switches between sections to avoid excessive scrolling.

### 5.4 Layout — workspace layout (inherited)

**Decision:** The learning support page renders inside the existing `StudentWorkspace` layout (sidebar + header). No custom layout.

The route is already registered as a child of `student-root` which is wrapped in `StudentWorkspace`. No layout changes needed.

### 5.5 Data fetching — new API service and queries

**Decision:** Create a new `learningSupportService.ts` and `queries.ts` in the module. Do not reuse or extend existing services — learning support is a separate backend domain.

| Alternative | Considered | Rejected because |
|---|---|---|
| Reuse `studentAnalyticsService` | considered | Different backend service; different domain; would mix concerns |
| New module-specific service | **Selected** | Clean separation; follows the student-home pattern |

### 5.6 Per-section data fetching

**Decision:** Each section (Notes, Discussions, Resources, Repeat Session) uses its own TanStack Query with independent loading, error, and empty states.

| Section | Query | Loading | Error | Empty |
|---|---|---|---|---|
| Notes | `useLearningSupportNotes(sessionId)` | 3x `NoteCardSkeleton` | `ErrorBanner` | "No teacher notes yet" |
| Discussions | `useLearningSupportDiscussions(sessionId)` | 3x `DiscussionCardSkeleton` | `ErrorBanner` | "No discussions yet" |
| Resources | `useLearningSupportResources(sessionId)` | 3x `ResourceCardSkeleton` | `ErrorBanner` | "No resources yet" |
| Repeat Session | `useLearningSupportRepeat(sessionId)` | `CardSkeleton` | `ErrorBanner` | Hidden (null) |

### 5.7 Resource download/view

**Decision:** Resources render as cards with:
- Title and description
- File type icon (PDF, video, document, link, image based on `type`)
- Optional file size
- "Open" button → opens resource URL in a new tab (`target="_blank" rel="noopener noreferrer"`)
- For downloadable types, a direct link to the download endpoint

No inline preview, no custom viewer — the browser handles the file type natively or prompts download.

| Alternative | Considered | Rejected because |
|---|---|---|
| Inline PDF viewer | considered | Heavy dependency (`pdf.js`); out of scope for consumption-only module |
| Custom preview | considered | Too complex for v1; each resource type would need a different renderer |
| Open in new tab | **Selected** | Simple, secure, browser-handled |

### 5.8 Empty-state UX

**Decision:** Each section shows a contextual `EmptyState` inline (not a full-page empty state). If all sections are empty, the page shows a single "No learning support content available" empty state.

| Section | Empty State Message | Icon |
|---|---|---|
| Notes | "No teacher notes available for this session." | `FileText` |
| Discussions | "No discussions have been posted." | `MessageSquare` |
| Resources | "No resources have been shared." | `Paperclip` |
| All sections empty | "No learning support content has been published yet." | `BookOpen` |

### 5.9 Responsive layout

**Decision:** 
- **Desktop (≥1024px):** Two-column grid (Notes + Discussions left, Resources + Repeat right) or full-width stacked with max-width
- **Tablet (768-1023px):** Single column, full-width sections
- **Mobile (<768px):** Tabbed navigation at top, one section visible at a time

The `useResponsive` hook drives the mobile tab behavior.

### 5.10 Repeat session card

**Decision:** A compact card showing the repeat session date and status. If no repeat session exists (`null`), the card is hidden entirely. The card is not an empty state — it's conditionally rendered.

```tsx
function RepeatSessionCard({ data }: { data: RepeatSessionDTO | null }) {
  if (!data) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Repeat Session</CardTitle>
      </CardHeader>
      <CardBody>
        <p>Scheduled for: {formatDate(data.repeatDate)}</p>
        <StatusBadge status={data.status} />
      </CardBody>
    </Card>
  );
}
```

### 5.11 Lazy loading — change import path only

**Decision:** Update the lazy import in `routeRegistry.ts` from `@/modules/student/pages/LearningSupport` to `@/modules/student-learning-support/StudentLearningSupport`. The nav item in `workspaceNavRegistry` stays unchanged (references path, not module).

### 5.12 No student interaction

**Decision:** Per requirements, students cannot:
- Write comments or replies
- Upload content
- Create notes or edit discussions
- React with emojis, like, or dislike

All sections are rendered as plain HTML/text. No forms, no text inputs, no interactive widgets.

### 5.13 Session context

**Decision:** The page may accept an optional `sessionId` search parameter to scope learning support to a specific session. If no sessionId is provided, it shows support content for the most recent session (backend determines default).

This matches the pattern of "after classroom activities" — the student navigates to learning support after a session ends.

### 5.14 Caching — long staleTime

**Decision:** All learning support queries use `staleTime: 5 * 60 * 1000` (5 minutes) and `gcTime: 30 * 60 * 1000` (30 minutes). Content is teacher-authored and slow-changing.

### 5.15 No additional npm dependencies

**Decision:** Zero new npm dependencies. All components use existing design system primitives. No chart library, no markdown renderer (content is rendered as plain text — the backend provides formatted content).

### 5.16 Accessibility — WCAG AA

**Decision:** 
- All sections have `role="region"` with `aria-labelledby` pointing to the section heading
- Resource links have descriptive text and `aria-label` with file type
- Tab navigation has `role="tablist"` with proper `aria-selected` and `aria-controls`
- Empty states have `role="status"` for screen reader announcement
- Error banners have `role="alert"`
- Color contrast meets WCAG AA

### 5.17 Query keys

**Decision:** Add a `learningSupport` entry to `queryKeys`:

```ts
learningSupport: {
  all: ['learning-support'] as const,
  notes: (sessionId: string) => [...queryKeys.learningSupport.all, 'notes', sessionId] as const,
  discussions: (sessionId: string) => [...queryKeys.learningSupport.all, 'discussions', sessionId] as const,
  resources: (sessionId: string) => [...queryKeys.learningSupport.all, 'resources', sessionId] as const,
  repeat: (sessionId: string) => [...queryKeys.learningSupport.all, 'repeat', sessionId] as const,
}
```

This follows the existing pattern from other query key namespaces.

### 5.18 No WebSocket integration

**Decision:** Learning support is static content published by teachers. No WebSocket subscriptions, no real-time updates. The student refreshes the page to see new content. A future enhancement (RE-LS-1) could add push notifications for new content.

---

## 6. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/student-learning-support/context.md` | This file | 200 |
| `src/modules/student-learning-support/index.ts` | Barrel | 20 |
| `src/modules/student-learning-support/StudentLearningSupport.tsx` | Page composition | 80 |
| `src/modules/student-learning-support/api/learningSupportService.ts` | REST calls to Learning Support Service | 50 |
| `src/modules/student-learning-support/api/queries.ts` | TanStack Query wrappers | 60 |
| `src/modules/student-learning-support/hooks/useLearningSupportSession.ts` | Session ID resolution | 20 |
| `src/modules/student-learning-support/components/PageHeader.tsx` | Title + subtitle | 20 |
| `src/modules/student-learning-support/components/NotesSection.tsx` | Teacher notes list | 50 |
| `src/modules/student-learning-support/components/DiscussionsSection.tsx` | Teacher discussions list | 50 |
| `src/modules/student-learning-support/components/ResourcesSection.tsx` | Resources with download links | 60 |
| `src/modules/student-learning-support/components/RepeatSessionCard.tsx` | Repeat session info card | 30 |
| `src/modules/student-learning-support/components/MobileTabNav.tsx` | Tab navigation for mobile | 40 |
| `src/modules/student-learning-support/types.ts` | DTOs + component types | 60 |
| `src/modules/student-learning-support/__tests__/StudentLearningSupport.test.tsx` | Page render + section composition | 80 |
| `src/modules/student-learning-support/__tests__/NotesSection.test.tsx` | Notes loading/error/empty/rendered states | 60 |
| `src/modules/student-learning-support/__tests__/DiscussionsSection.test.tsx` | Discussions loading/error/empty/rendered states | 60 |
| `src/modules/student-learning-support/__tests__/ResourcesSection.test.tsx` | Resources with download link testing | 60 |
| `src/modules/student-learning-support/__tests__/RepeatSessionCard.test.tsx` | Repeat card render + null hiding | 30 |
| `src/modules/student-learning-support/__tests__/MobileTabNav.test.tsx` | Tab navigation interaction | 30 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` (line 25) | Change lazy import: `@/modules/student/pages/LearningSupport` → `@/modules/student-learning-support/StudentLearningSupport` |
| `src/core/state/queryKeys.ts` | Add `learningSupport` namespace |

### Files to create at the end (per BARREL FILE RULE)

| Path | Action |
|---|---|
| `src/modules/student-learning-support/index.ts` | Barrel — export page, components, hooks, types |

The barrel is **created last** after every implementation file is in place.

---

## 7. Dependencies

**Zero new npm dependencies.** All needed packages are already in `package.json`:

```json
"react": "^18.3.1",
"react-dom": "^18.3.1",
"react-router-dom": "^6.27.0",
"@tanstack/react-query": "^5.59.0",
"zustand": "^4.5.5",
"lucide-react": "^0.453.0",
"tailwindcss": "^4.0.0"
```

All design system components are from `@/core/design-system/components/`.

---

## 8. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| Backend Learning Support Service does not exist yet | All API calls are typed against expected DTOs; service is swappable via adapter layer | Medium |
| Backend returns different DTO shape than expected | API service layer maps backend response to frontend DTOs | Low |
| No session context (student navigates directly) | Page shows most recent session's support content; backend default | Low |
| Resources with unknown file types | Generic file icon + browser default handling; no custom preview | Low |
| Large discussion content | Use `max-h` with scroll for long content; `Accordion` for expandable sections | Low |
| Mobile tab state lost on navigation | Tab state is local (React state); reset on mount is acceptable | Low |
| Route registry import change fails | Single import in `routeRegistry.ts`; verified at build time | Low |

---

## 9. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-LS-1 — Push notification for new support content

When a teacher publishes new notes/discussions/resources, push a notification to students via the existing notification service (WebSocket → `notifications.new` event).

- **Benefits:** Students know when new content is available.
- **Trade-offs:** Requires backend integration with Notification Service.
- **Impact:** Medium.

### RE-LS-2 — Resource search and filter

Add a search bar to filter resources by title/type, and a type filter (PDF, video, etc.).

- **Benefits:** Faster resource discovery.
- **Trade-offs:** Client-side filtering is acceptable; server-side search is better for large collections.
- **Impact:** Low (client-side) / Medium (server-side).

### RE-LS-3 — Resource preview modal

Show a modal preview for PDFs and images before downloading.

- **Benefits:** Confirm content before download.
- **Trade-offs:** New modal component + preview logic per type.
- **Impact:** Medium.

### RE-LS-4 — Bookmark resources

Let students bookmark resources for quick access from the student home page.

- **Benefits:** Study workflow.
- **Trade-offs:** New bookmark endpoint + UI.
- **Impact:** Medium.

### RE-LS-5 — Markdown rendering for notes

If the backend returns notes in Markdown, render them with a lightweight Markdown parser (e.g., `marked`).

- **Benefits:** Richer formatting.
- **Trade-offs:** New dependency; XSS sanitization required.
- **Impact:** Low.

---

## 10. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: module lives at `src/modules/student-learning-support/`
- [ ] Route integration: lazy import path updated in `routeRegistry.ts`
- [ ] Query keys: `learningSupport` namespace added to `queryKeys.ts`
- [ ] Page composition: `StudentLearningSupport` composes Notes, Discussions, Resources, Repeat Session sections
- [ ] Per-section data fetching: each section fetches independently, handles loading/error/empty states
- [ ] Backend compatibility: all DTOs are frontend-defined; adapter layer maps backend response
- [ ] No student interaction: no forms, text inputs, comments, replies, uploads, likes, or reactions
- [ ] Resource download: opens in new tab with `target="_blank" rel="noopener noreferrer"`
- [ ] Repeat session: card conditionally rendered (hidden when null)
- [ ] Responsive: stacked layout on desktop, tabbed navigation on mobile
- [ ] Loading: per-section skeletons (no page-level spinner)
- [ ] Error: per-section `ErrorBanner` with retry
- [ ] Empty: contextual `EmptyState` per section
- [ ] Accessibility: `role="region"`, `aria-labelledby`, tab ARIA attributes, resource link descriptions
- [ ] Testing: section-level tests with mocked data, download link tests, mobile tab tests
- [ ] Dependencies: zero new npm dependencies

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
