# Spandan Frontend — Teacher Transcript Module (Context)

> Phase 1 deliverable — architecture analysis, registry analysis, backend compatibility, engineering decisions, files to create, files to modify, dependencies, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Teacher Transcript — current state

The teacher transcript page (`/teacher/transcript`) is a 17-line placeholder:

| Path | Lines | Purpose |
|---|---|---|
| `src/modules/teacher/pages/Transcript.tsx` | 17 | Single `<Card>` with "Transcript viewer will render here." |

**No transcript viewer, no session selection, no segment display, no search, no action toolbar exists today.** The page is purely decorative.

### 1.2 Available teacher infrastructure (Modules 30-34)

| Component/Hook | Purpose |
|---|---|
| `TeacherWorkspaceRoot` | Composition root — ErrorBoundary + WorkspaceLoader + WorkspaceLayout + Outlet |
| `useTeacherSession` | Facade: `{ userId, role, fullName, email, currentPath, isLiveSessionActive }` |
| `useTeacherPrefetch` | Warms sessions list + unread count cache on workspace mount |
| `useSessionsList()` | Returns `OffsetPage<SessionDTO>` — staleTime 30s |
| `useSessionDetail(id)` | Returns `SessionDTO` — disabled when id is undefined |

### 1.3 Available teacher API surface

| File | Hooks | Endpoint |
|---|---|---|
| `teacher/api/queries.ts` | `useSessionsList`, `useSessionDetail`, `useCurrentQuestion` | `GET /v1/sessions`, `GET /v1/sessions/{id}`, `GET /v1/sessions/{id}/current` |
| `teacher/api/mutations.ts` | `useStartSessionMutation`, `useEndSessionMutation`, `useCreateSessionMutation` | `POST /v1/sessions/{id}/start`, `POST /v1/sessions/{id}/end`, `POST /v1/sessions` |

**No transcript API hooks or services exist.** These must be created in the new module.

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
| `Modal` | `@/core/design-system/components/Modal` |
| `Input` | `@/core/design-system/components/Input` |
| `Select` | `@/core/design-system/components/Select` |
| `DataPagination` | `@/core/design-system/components/Pagination` |

### 1.5 Existing routing and navigation

| Concern | Detail |
|---|---|
| Transcript route | `/teacher/transcript` — lazy `TeacherTranscript` from `@/modules/teacher/pages/Transcript` |
| Workspace | `TeacherWorkspace` (lazy from `@/modules/teacher/workspace` → `TeacherWorkspaceRoot`) |
| Guards | `[{ maintenance }, { auth }, { session }, { role, allow: ['TEACHER', 'ADMIN'] }]` |
| Nav tree | "Classroom" group: Students, Analytics, Question Generation, **Transcript** (FileText icon), Interventions, Resources, Notifications |

**The route is fully wired with a placeholder.** The lazy import path must be updated to point to the new module.

### 1.6 Existing core utilities

| Utility | Import path | Used for |
|---|---|---|
| `parseIsoDate(iso)` | `@/core/utils/date` | Parse timestamps |
| `formatDate(date, opts)` | `@/core/utils/date` | Format timestamps for display |
| `cn` | `@/core/design-system/foundation/cn` | Class merging |

---

## 2. Registry Analysis

### 2.1 Module Registry drift

| Source | Registry claims | Actual |
|---|---|---|
| Transcript page | Listed as part of teacher module (21 source files) | `Transcript.tsx` (17 lines) exists at `teacher/pages/` |
| Teacher transcript | Not listed as a separate feature module | Module 36 will create `teacher-transcript/` |

**Drift Notice:** The registry must be updated to add a `teacher-transcript/` module entry and remove the placeholder from the teacher module file map.

### 2.2 API Registry — services consumed by Teacher Transcript

| Service | Port | Gateway prefix | Transcript usage |
|---|---|---|---|
| Recording Service | 8091 | `/api/v1/recordings/**` | Fetch transcript segments for a session |
| Question Generation Service | 8086 | `/api/v1/question-generation/**` | Generate questions from transcript (reuse QGS with transcriptId) |
| Learning Support Service | TBD | `/api/v1/learning-support/**` | Generate learning resources from transcript |
| Auth Service | 8081 | `/api/v1/auth/**` | Teacher identity (via useTeacherSession) |
| Polling Service | 8082 | `/api/v1/quiz/**` | Session listing (for session select dropdown) |

**Note:** The Recording Service and Learning Support Service API contracts need verification. The API registry (`07-api-registry.md`) may not yet list the transcript-specific endpoints for these services.

### 2.3 Route Registry

| Concern | Detail |
|---|---|
| Transcript route | `/teacher/transcript` — lazy from `@/modules/teacher/pages/Transcript` → will change to `@/modules/teacher-transcript/TeacherTranscript` |
| Guards | Inherited from `teacher-root`: maintenance → auth → session → role |

The route is fully wired. The lazy import path must be updated to point to the new module.

### 2.4 Query keys relevant to transcript

```ts
queryKeys.polling.sessions.list(params)     // existing — session context for transcript selection
// New keys to add:
queryKeys.transcript.all                     // ['transcript']
queryKeys.transcript.set(sessionId)          // ['transcript', 'set', sessionId]
queryKeys.transcript.segments(sessionId)     // ['transcript', 'segments', sessionId]
queryKeys.transcript.search(sessionId, q)    // ['transcript', 'search', sessionId, q]
```

These will be added to `core/api/queryKeys.ts` under a new `transcript` namespace.

---

## 3. Baseline Analysis (Teacher Question Generation — Module 35)

### 3.1 Teacher Question Generation composition pattern

```
TeacherQuestionGeneration (page — /teacher/question-generation)

--- STATE: Form ---
├── Card with title + description
├── Session/Transcript ID inputs
└── "Generate Questions" button

--- STATE: Generating ---
├── Status card with spinner + progress
├── Auto-polling via useQuestionGenerationStatus (5s interval)
└── Error state on failure

--- STATE: Results ---
├── Question preview cards (type badge, text, options)
├── Edit dialog for local drafts
└── Action buttons (Save, Regenerate, Delete)
```

### 3.2 Transcript delta from teacher question generation baseline

| Aspect | Teacher Question Generation (M35) | Teacher Transcript (M36) |
|---|---|---|
| Data source | QGS: generate, status, set, save, delete | **New** Transcription Service: segments, search; plus QGS + LSS for actions |
| Primary view | Question preview cards | **Segmented transcript** with timestamps and speaker labels |
| Async operations | Generation polling (status → results) | **Transcript fetch** + optional async resource/question generation |
| Pages | 1 page (generation workspace) | **1 page** (transcript viewer) |
| Actions | Generate, regenerate, save, delete | **Generate questions from segment**, **generate resources**, **search/filter** |
| Search | None | **Client-side segment search** with highlight |
| Timestamps | None | **Per-segment timestamps** with click-to-scroll |
| Reusable | None | **Can drive QGS** by passing transcriptId to generate endpoint |

### 3.3 Key architectural patterns inherited

- **Per-page data ownership** — page fetches its own data via TanStack Query hooks
- **States handled per-view**: loading (skeleton), error (InlineError + retry), empty (EmptyState)
- **CSS Grid layout** — responsive with breakpoints
- **Zero new npm dependencies** — reuse design system
- **Pessimistic mutations** — wait for server response, invalidate cache
- **Polling for async operations** — 5s interval for generation/resource status

---

## 4. Backend Compatibility Analysis

### 4.1 Available endpoints for teacher transcript

#### Recording Service (`:8091`, gateway `/api/v1/recordings/**`) — Transcription

| Method | Path | Purpose | Auth | Used by | Status |
|---|---|---|---|---|---|
| `GET` | `/api/v1/recordings/{sessionId}/transcript` | Get full transcript for a session | TEACHER | TeacherTranscript | ⚠️ Contract TBD |
| `GET` | `/api/v1/recordings/{sessionId}/transcript/segments` | Get transcript segments with timestamps | TEACHER | TeacherTranscript | ⚠️ Contract TBD |
| `GET` | `/api/v1/recordings/{sessionId}/transcript/search?q=` | Search within transcript | TEACHER | TeacherTranscript | ⚠️ Contract TBD |

**Backend uncertainty:** The Recording Service API contract for transcript endpoints is not yet confirmed. The document assumes reasonable REST conventions. If the service uses WebSocket for live transcription (as noted in the API context.md: "Mostly WS"), a REST fallback endpoint must exist or be created for the asynchronous transcript viewer.

#### Question Generation Service (`:8086`, gateway `/api/v1/question-generation/**`) — reuse

| Method | Path | Purpose | Auth | Used by | Status |
|---|---|---|---|---|---|
| `POST` | `/api/v1/question-generation/generate` | Generate questions from transcript | TEACHER | TeacherTranscript | ✅ Available (from M35) |

The QGS `generate` endpoint accepts `transcriptId` in the `GenerateRequest` body, making it directly usable from the transcript page.

#### Learning Support Service (TBD port, gateway `/api/v1/learning-support/**`) — Resource generation

| Method | Path | Purpose | Auth | Used by | Status |
|---|---|---|---|---|---|
| `POST` | `/api/v1/learning-support/generate` | Generate resources from transcript | TEACHER | TeacherTranscript | ⚠️ Contract TBD |
| `GET` | `/api/v1/learning-support/{id}/status` | Check resource generation status | TEACHER | TeacherTranscript | ⚠️ Contract TBD |
| `GET` | `/api/v1/learning-support/{id}` | Get generated resources | TEACHER | TeacherTranscript | ⚠️ Contract TBD |

**Backend uncertainty:** The Learning Support Service is a new service. No backend contract or port is confirmed. The endpoints above are plausible guesses following the QGS pattern (async generation with status polling). The implementation should treat LSS as optional — if endpoints are not yet available, the "Generate Resources" button should be disabled or hidden behind a feature flag.

### 4.2 TranscriptSegment response shape (assumed)

```ts
interface TranscriptSegmentDTO {
  id: string;
  sessionId: string;
  sequenceNumber: number;
  startTime: number;         // milliseconds from session start
  endTime: number;           // milliseconds from session start
  speakerLabel: string;      // "Teacher" | "Student" | "Unknown"
  text: string;
  confidence: number;        // 0.0–1.0
}

interface TranscriptDTO {
  sessionId: string;
  sessionTitle: string;
  segments: TranscriptSegmentDTO[];
  totalDuration: number;     // milliseconds
}

interface SearchResultDTO {
  segmentId: string;
  text: string;
  matchContext: string;      // surrounding text with highlights
  startTime: number;
}
```

### 4.3 Backend compatibility verdict

**Partially compatible.** The sessions list (for the session select dropdown) has existing hooks. QGS is fully available. Recording Service and Learning Support Service contracts are **unconfirmed** — the document assumes reasonable REST conventions that may need adjustment when the actual backend contract is available.

---

## 5. Engineering Decisions

### 5.1 Module location

**Decision: Create a `teacher-transcript/` module at `src/modules/teacher-transcript/`, peer to `teacher-sessions/` and `teacher-question-generation/`. The route registry lazy import changes from `@/modules/teacher/pages/Transcript` to `@/modules/teacher-transcript/TeacherTranscript`.**

| Alternative | Considered | Rejected because |
|---|---|---|
| New `teacher-transcript/` module | **Selected** | Follows the established feature-module pattern; clean separation from teacher workspace infrastructure |
| In-place rewrite of `Transcript.tsx` | considered | Teacher module would accumulate all feature pages; precedent favors feature modules |

### 5.2 Page composition

**Decision: Single page with four distinct states — session selection, loading, transcript view, and action results.**

```
TeacherTranscript (page — /teacher/transcript)

--- STATE: Session Selection ---
├── Page header with title "Transcript" + description
├── Card with session select dropdown (from useSessionsList)
│   └── Session ID / title select, required
├── "View Transcript" button (disabled until session selected)
└── EmptyState: "Select a session to view its transcript"

--- STATE: Loading / Error ---
├── CardSkeleton while transcript fetches
├── ErrorBanner with retry on fetch failure
└── EmptyState: "No transcript available" when session has no transcript

--- STATE: Transcript Displayed ---
├── Page header with session title + back button
├── Search bar (client-side filter with debounce)
├── Segments list (scrollable, grouped by speaker)
│   ├── Per-segment: timestamp badge, speaker label, text content
│   ├── Click on timestamp to copy
│   └── Search results highlighted
├── Action toolbar (sticky bottom or sidebar)
│   ├── "Generate Questions" → POST to QGS with transcriptId
│   ├── "Generate Resources" → POST to LSS (feature-gated)
│   └── "Copy All" → clipboard
└── Action result display
    ├── Toast on success
    ├── InlineError on failure
    └── Generation status card for async operations

--- STATE: Action In-Progress ---
├── Generation status card (reuse pattern from M35)
│   ├── Spinner + status text
│   └── Polling for async operations
└── Toast on completion
```

### 5.3 Transcript fetch strategy

**Decision: Fetch transcript on session selection. Use TanStack Query with staleTime 0 to always get fresh data.**

```
Teacher selects a session
  → "View Transcript" button enabled
  → Click → GET /api/v1/recordings/{sessionId}/transcript
    → Display segments list
    → Error: "No transcript available" empty state or ErrorBanner
```

### 5.4 Search strategy

**Decision: Client-side filtering of transcript segments by text content. Debounced input (300ms). Server-side search as future enhancement.**

| Alternative | Considered | Rejected because |
|---|---|---|
| Client-side filter | **Selected** | No additional backend dependency; instant results for small-to-medium transcripts |
| Server-side search | considered | Requires confirmed search endpoint on Recording Service; overkill for v1 |
| No search | considered | Poor UX for long transcripts |

The search filters `segments` array by `text.includes(query)` (case-insensitive). Matched segments are highlighted with a background color.

### 5.5 Timestamp display

Each transcript segment shows `startTime` formatted as `mm:ss` (or `hh:mm:ss` for long sessions). Clicking a timestamp copies `startTime` value to clipboard with a brief toast.

### 5.6 Actions — "Generate Questions"

**Decision: Reuse QGS generate endpoint with the transcript's `sessionId` and `transcriptId`. Show a toast on success with a link to `/teacher/question-generation` to view results.**

The QGS `POST /api/v1/question-generation/generate` accepts `{ sessionId, transcriptId }` in its body, making it directly usable. No new QGS integration is needed — the existing `questionGenerationService.generate()` can be reused or a thin wrapper can be created in the transcript module.

### 5.7 Actions — "Generate Resources"

**Decision: Feature-gated behind a flag. When LSS endpoints are confirmed, POST to LSS generate endpoint and poll for status. For v1, the button is disabled with a tooltip "Coming soon" or hidden entirely.**

Given the backend uncertainty, resources generation is treated as an enhancement. The button can be rendered but disabled, or conditionally rendered based on a feature flag.

### 5.8 Actions — "Copy All"

**Decision: Client-side utility that concatenates all segment texts with speaker labels and timestamps, then writes to `navigator.clipboard`. Show toast on success.**

### 5.9 Speaker labeling

Transcript segments include a `speakerLabel` field. Render as a colored badge ("Teacher" in brand color, "Student" in secondary color, "Unknown" in neutral). Group consecutive segments from the same speaker to reduce visual noise.

### 5.10 Refresh strategy

| Data | Query | staleTime | Refetch on focus | Notes |
|---|---|---|---|---|
| Sessions list | `useSessionsList` | 30s | Yes | For session select dropdown |
| Transcript segments | `useTranscriptQuery(sessionId)` | 0 | Yes | Fresh data every visit |
| Generation status | Poll `GET /{setId}/status` | 0 | N/A | 5s interval during active gen (reuse pattern) |
| Resource status | Poll LSS status endpoint | 0 | N/A | Future, when LSS is confirmed |

### 5.11 Optimistic vs pessimistic updates

**Decision: No mutations in this module.** Transcript viewing is read-only. "Generate Questions" delegates to QGS (which has its own mutation pattern). "Generate Resources" is future. "Copy All" is client-side only.

### 5.12 Lazy loading

**Decision: The page is already lazy-loaded via route registry import. No additional code splitting within the module.**

### 5.13 Cache strategy

**Decision: New `transcript` namespace in query keys for all transcript data.**

| Query key | staleTime | gcTime | Notes |
|---|---|---|---|
| `queryKeys.transcript.segments(sessionId)` | 0 | 5min | Full transcript data |
| `queryKeys.transcript.search(sessionId, q)` | 0 | 5min | Search results (future server-side) |

### 5.14 Mutation error handling

No mutations in this module. Errors from transcript fetch are handled inline (ErrorBanner with retry). Errors from QGS/LSS actions are surfaced via toast.

### 5.15 Prohibited features

The following features are **explicitly out of scope** for Module 36:

| Feature | Reason |
|---|---|
| Live/streaming transcription | WebSocket integration is future; v1 is REST-only |
| Transcript editing | Teacher cannot edit transcript content |
| Speaker identification training | Backend concern |
| Audio playback of segments | Requires audio service integration; future |
| Translation of transcript | Future enhancement |
| AI-powered transcript analysis (summaries, key points) | Future enhancement; v1 is read-only display |
| Export as PDF/SRT | Future enhancement |

### 5.16 No WebSocket integration

The transcript module does not subscribe to any STOMP topics in v1. Transcript data is fetched via REST on session selection. Live transcription via WebSocket (`/topic/session/{sessionId}/transcript`) is a future enhancement.

---

## 6. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/teacher-transcript/context.md` | This file | — |
| `src/modules/teacher-transcript/TeacherTranscript.tsx` | Main page composition (four states: session select, loading, transcript, action results) | 160 |
| `src/modules/teacher-transcript/api/types.ts` | DTOs: TranscriptDTO, TranscriptSegmentDTO, SearchResultDTO, LSS types | 60 |
| `src/modules/teacher-transcript/api/transcriptService.ts` | REST calls to Recording Service transcript endpoints + LSS | 60 |
| `src/modules/teacher-transcript/api/queries.ts` | TanStack Query hooks: useTranscript, useTranscriptSearch | 40 |
| `src/modules/teacher-transcript/api/mutations.ts` | TanStack Query mutations: useGenerateQuestionsFromTranscript | 30 |
| `src/modules/teacher-transcript/components/TranscriptSessionSelect.tsx` | Session select dropdown + "View Transcript" button | 50 |
| `src/modules/teacher-transcript/components/TranscriptViewer.tsx` | Segments list container with grouping | 60 |
| `src/modules/teacher-transcript/components/TranscriptSegment.tsx` | Individual segment display (timestamp, speaker, text) | 50 |
| `src/modules/teacher-transcript/components/TranscriptSearch.tsx` | Search input with debounce and highlight | 45 |
| `src/modules/teacher-transcript/components/TranscriptToolbar.tsx` | Action buttons (Generate Questions, Generate Resources, Copy All) | 60 |
| `src/modules/teacher-transcript/hooks/useTranscriptSearch.ts` | Client-side search with debounce and highlight logic | 40 |
| `src/modules/teacher-transcript/hooks/useCopyTranscript.ts` | Clipboard copy utility hook | 25 |
| `src/modules/teacher-transcript/hooks/useTimestampFormat.ts` | Milliseconds to mm:ss/hh:mm:ss formatter | 20 |
| `src/modules/teacher-transcript/hooks/useSpeakerColor.ts` | Deterministic color derivation per speaker label | 25 |
| `src/modules/teacher-transcript/__tests__/TeacherTranscript.test.tsx` | Page-level tests | 80 |
| `src/modules/teacher-transcript/__tests__/TranscriptViewer.test.tsx` | Viewer tests | 50 |
| `src/modules/teacher-transcript/__tests__/TranscriptSegment.test.tsx` | Segment display tests | 40 |
| `src/modules/teacher-transcript/__tests__/TranscriptSearch.test.tsx` | Search/filter tests | 45 |
| `src/modules/teacher-transcript/__tests__/useTranscriptSearch.test.ts` | Search hook tests | 35 |
| `src/modules/teacher-transcript/index.ts` | Barrel export | 10 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Change lazy import `TeacherTranscript` from `@/modules/teacher/pages/Transcript` to `@/modules/teacher-transcript/TeacherTranscript` |
| `src/core/api/queryKeys.ts` | Add `transcript` namespace: `{ all, segments(sessionId), search(sessionId, q) }` |
| `docs/constitution/06-module-registry.md` | Add `teacher-transcript` module entry; update teacher module file map (remove Transcript.tsx placeholder, adjust file count); add dependency graph entry |
| `docs/constitution/07-api-registry.md` | Add teacher-transcript as consumer; add Recording Service transcript endpoints; add Learning Support Service placeholder |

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

The implementation uses only existing design system components (`Card`, `Button`, `Badge`, `Spinner`, `Skeleton`, `EmptyState`, `InlineError`, `Toast`, `Input`, `Select`) from `@/core/design-system/components`.

---

## 8. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| Recording Service transcript endpoint not yet available | Use a stub/mock during development; feature-flag the page if backend is not ready | High |
| Learning Support Service not yet available | Feature-gate "Generate Resources" button; hide or disable with tooltip | High |
| Transcript segment shape differs from assumed contract | Isolate parsing in `transcriptService.ts`; adapt when actual contract is known | Medium |
| Large transcripts (1000+ segments) cause render performance | Virtualize segment list with `react-window` or similar if needed; avoid for v1 | Medium |
| No search endpoint on backend | Client-side search is sufficient for transcripts under 500 segments | Low |
| Speaker label field may not exist in initial backend contract | Fall back to generic "Speaker" label; treat missing field as optional | Low |
| WebSocket transcript subscription planned but v1 uses REST | REST polling works for post-session viewing; live is future | Low |
| Session select dropdown loads all sessions | `useSessionsList` paginates; transcripts only relevant for ended/live sessions | Low |
| `Copy All` may fail in non-HTTPS contexts | `navigator.clipboard` requires secure context; fallback to `document.execCommand('copy')` | Low |

---

## 9. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-TT-1 — Live transcript streaming

Subscribe to `/topic/session/{sessionId}/transcript` via STOMP for real-time transcript updates during live sessions.

- **Benefits:** Live transcription during class.
- **Estimated impact:** High (WebSocket integration, state management).

### RE-TT-2 — Server-side transcript search

When the Recording Service provides a search endpoint, use it for full-text search with highlighting.

- **Benefits:** Faster search on large transcripts; backend-powered relevance ranking.
- **Estimated impact:** Low.

### RE-TT-3 — Audio playback per segment

Link each transcript segment to the corresponding audio segment for playback.

- **Benefits:** Teachers can hear the original context.
- **Estimated impact:** High (requires audio service integration).

### RE-TT-4 — Export transcript (PDF, SRT, TXT)

Add export buttons for common transcript formats.

- **Benefits:** Teachers can share or archive transcripts.
- **Estimated impact:** Medium.

### RE-TT-5 — AI transcript summary

Generate an AI summary of the transcript using the Learning Support Service.

- **Benefits:** Quick overview of class discussion.
- **Estimated impact:** Low (if LSS provides summary endpoint).

### RE-TT-6 — Transcript bookmarking

Allow teachers to bookmark important segments for later reference.

- **Benefits:** Mark key moments during class review.
- **Estimated impact:** Low.

### RE-TT-7 — Multi-session transcript comparison

Side-by-side view of transcripts from multiple sessions of the same course.

- **Benefits:** Track student participation trends across sessions.
- **Estimated impact:** Medium.

---

## 10. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: transcript lives at `src/modules/teacher-transcript/`
- [ ] Page composition: session select → transcript view → action results flow
- [ ] Transcript lifecycle: select session, view segments, search within, generate questions, copy
- [ ] Backend compatibility: uses Recording Service transcript endpoints + existing QGS
- [ ] Prohibited features: no live transcription, no audio playback, no translation, no editing
- [ ] No LMS features: no homework, courses, assignments, continue learning
- [ ] Loading: skeleton loading per section
- [ ] Error: ErrorBanner with retry for fetch failures
- [ ] Empty states: "Select a session" with CTA; "No transcript available" for missing data
- [ ] Mutation handling: no mutations (read-only; QGS delegation via toast + link)
- [ ] Route integration: lazy import path updated in `routeRegistry.ts`
- [ ] Query keys: new `transcript` namespace in `core/api/queryKeys.ts`
- [ ] API registry: Recording Service transcript endpoints documented; LSS placeholder
- [ ] Search: client-side debounced search with highlight
- [ ] Timestamps: formatted as mm:ss; click-to-copy
- [ ] Typecheck: zero new TypeScript errors
- [ ] Testing: page-level tests with mocked TanStack Query
- [ ] Maintainability: zero new npm dependencies
- [ ] Accessibility: `role="main"`, `aria-label` on pages, screen-reader-friendly states

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
