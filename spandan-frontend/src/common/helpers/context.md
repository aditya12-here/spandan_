# Spandan Frontend — Helpers Architecture (Context)

> Phase 1 deliverable — Architecture analysis, engineering decisions, and implementation plan.
> Phase 2 will produce the production-ready code based on this document.

---

## 1. Overview

### Purpose
Produce the engineering implementation plan for the **Frontend Helpers Architecture** of the Spandan platform. The Helpers Architecture is a curated convenience layer atop the existing `src/core/utils/` (100+ pure functions across 15 categories) that provides unified import paths, commonly-needed compositions, and reusable abstractions for module authors. It lives in the designated-but-empty `src/common/helpers/` directory.

### Objectives
1. **Unified import surface** — One barrel (`@/common/helpers`) for the most commonly used helpers; no need to dig into `core/utils/date/`, `core/utils/string/`, etc.
2. **Composable** — Combine multiple core utilities into single-purpose helper functions (e.g. `searchItems` = normalize + filter + sort).
3. **Pure + stateless** — Every helper is a pure function; zero side effects, zero application state.
4. **Typed** — Full TypeScript inference; no `any`, no type casts.
5. **Discovered** — Module authors find helpers by browsing one directory, not six.
6. **Backward-compatible** — Existing `core/utils/` imports continue working; helpers layer is additive.
7. **Tree-shakable** — Dead-code elimination works because every function is a named export from a barrel.

### Scope
- Convenience re-exports of the most-used functions from `src/core/utils/` (date, string, number, array, object, url, file, error, security, dom, accessibility, validation, api)
- New composable helpers that combine multiple core utilities (search, pagination, analytics formatting, API call helpers, realtime subscription helpers, UI state helpers)
- Barrel exports (`index.ts` per subdirectory + top-level barrel)
- Unit tests for all composable helpers
- Module integration guidance (modules import from `@/common/helpers`, never from `core/utils/` directly in new code)

**Out of scope (this prompt):**
- Modification of existing `src/core/utils/` files (they are stable; helpers is a convenience layer)
- Duplication of `src/common/permissions/` (already has its own barrel and architecture)
- Duplication of `src/common/validation/` (already has its own barrel and architecture)
- Business logic helpers (correct streak, evaluation profiles, quiz scoring — these live in Modules)
- Backend service changes
- State management helpers (Zustand stores are in `core/state/`)
- React hooks (hooks live in `core/hooks/`; helpers remain function-only)
- UI components (components live in `core/design-system/`)

---

## 2. Existing Architecture Analysis

### Current Helpers State

| Location | Content | Status |
|---|---|---|
| `src/common/helpers/` | Empty directory | Designated home; nothing implemented. No `index.ts`. |
| `src/core/utils/` | 100+ pure functions across 15 categories (common, date, time, string, number, array, object, validation, url, file, error, security, accessibility, dom, api) | Production-ready; granular subdirectories; barrel at `core/utils/index.ts` |
| `src/core/hooks/` | React hooks: responsive, storage, utility (debounce, throttle, clipboard, etc.) | Production-ready; separate from pure helpers |
| `src/common/permissions/` | 55 files: registry, permissionMap, utils, hooks, components, navigation, integration, tests | Fully implemented; independent barrel |
| `src/common/validation/` | 45 files: Zod schemas, helpers, RHF integration, hooks, tests | Fully implemented; independent barrel |
| `src/core/api/` | Axios client, errors, upload, download, queryKeys, cancellation, interceptors | Production-ready; in `core/` |
| `src/core/websocket/` | STOMP client, connection manager, subscription manager, events, hooks | Production-ready; in `core/` |
| `src/core/state/` | Zustand stores (auth, layout, websocket, theme, ui), hooks, persistence | Production-ready; in `core/` |
| `src/core/types/` | API types (pagination, filter, sort), analytics types (metric, stat, trend), form types, UI types | Production-ready |

### Strengths
- **`src/core/utils/` is mature and comprehensive** — 100+ pure functions across 15 categories with 12 test files. Functions are granular, well-named, and individually tree-shakable.
- **Barrel exists at `core/utils/index.ts`** — All core utils are re-exported from a single file, though it requires importing from `@/core/utils` rather than `@/common/helpers`.
- **No conflicting patterns** — The helpers directory is clean slate.
- **Permissions and Validation already have their own architecture** — They don't need to be duplicated or moved.
- **TypeScript strict mode** — All existing code is strict-compatible.
- **Pure function philosophy is established** — `core/utils/` functions are already stateless and deterministic.
- **Vite 5 + ESM** — Tree shaking works out of the box.
- **Test infrastructure exists** — Vitest, happy-dom, `@testing-library/react` are installed.

### Weaknesses
1. **No unified helpers barrel.** Developers must know the granular `core/utils/` subdirectory structure to find utilities. The `@/core/utils` barrel exists but is in the platform layer, not the common layer.
2. **No composable helpers.** Common patterns like "search and filter a list" require composing 3-4 `core/utils/` calls manually. No canonical helper wraps this.
3. **No pagination helper.** Pagination types exist in `core/types/api/pagination.ts` and a component exists in `core/design-system/`, but there is no pure-function helper for common pagination math (offset calculation, page count, window generation).
4. **No analytics formatting helper.** Analytics types exist in `core/types/analytics/` and number/date formatters exist in `core/utils/`, but no function converts a `Metric<T>` or `Stat<T>` into a display-ready string with a single call.
5. **No API call helper.** The API client (`core/api/client.ts`), error handling (`core/api/errors.ts`), and query building (`core/utils/api/`) are separate. No function combines error normalization + retry + response unwrapping for one-shot API calls.
6. **No realtime subscription helper.** The STOMP hooks (`useStompTopic`, `useRealtimeEvent`) exist, but there's no helper that handles the common "subscribe with loading/error states and auto-cleanup" pattern.
7. **No search/filter/sort composable.** `normalizeForSearch` exists, `sortBy` exists, but no `searchAndFilter<T>(items, query, fields)` helper.
8. **No export helpers.** The file utility `saveBlob` exists, but no helper for common export patterns (export CSV from array of objects, export JSON).
9. **No UI state composable.** `isReducedMotion`, `isHighContrast`, theme detection exist separately. No helper aggregates these into a single `useUIState()` or pure-function equivalent.
10. **Module authors import from core directly.** There's no convention that module code should go through `common/`. New modules will import from `@/core/utils` directly, creating coupling to the platform layer.

### Compatibility Analysis

| Concern | Status |
|---|---|
| TypeScript strict + helpers | ✅ Functions are pure; no compatibility issues |
| Vite 5 + ESM | ✅ Named exports are tree-shakable |
| Existing `core/utils/` | ✅ Helpers re-export and compose; no modification |
| Existing `common/permissions/` | ✅ Separate barrel; no conflict |
| Existing `common/validation/` | ✅ Separate barrel; no conflict |
| React 18 | ✅ Helpers are function-only; no React dependency |
| Zustand v4 | ✅ Helpers don't touch state |
| TanStack Query v5 | ✅ Helpers don't wrap query logic (composable helpers are pure) |
| Tailwind v4 | ✅ Helpers are CSS-framework agnostic |
| happy-dom (test) | ✅ Pure functions test without DOM |

---

## 3. Relevant Backend Analysis

Helpers are backend-independent by design. They provide frontend-only utility logic. However, certain helper categories are motivated by backend contracts:

| Backend service | Frontend helper relevance |
|---|---|
| **Authentication Service** (8081) | Token storage/retrieval helpers, session expiry calculations |
| **API Platform** (8080) | Response shape helpers, pagination offset/page calculation matching backend params |
| **Analytics Service** (8086) | Metric/stat formatting matching backend response structure |
| **Polling Service** (8082) | No direct helper impact (module-specific) |
| **Notification Service** (8087) | No direct helper impact (module-specific) |
| **Realtime Communication Service** (8090) | Subscription lifecycle helpers matching STOMP topic patterns |
| **Question Review Service** (8084) | No direct helper impact (module-specific) |
| **Response Service** (8085) | No direct helper impact (module-specific) |
| **Reporting Service** (8088) | Date range helpers, export format helpers matching report download |
| **Recording Service** (8091) | File size/type helpers matching upload constraints |
| **Transcript Service** | No direct helper impact (READ-only) |

**Key insight:** Backend service contracts motivate the shape of certain helpers (pagination, file validation, date formatting), but helpers never call backend APIs. They are pure functions that transform data into the shapes the backend expects or the frontend displays.

---

## 4. Gap Analysis

### Current vs Required

| Dimension | Current | Required |
|---|---|---|
| Unified helpers barrel | ❌ No `common/helpers/` barrel | ✅ Single `@/common/helpers` import |
| Composables (search, pagination, analytics) | ❌ Manual composition | ✅ One-call helpers |
| Pagination math | ❌ Scattered across types + component | ✅ Pure `paginationHelpers` |
| Analytics formatting | ❌ Manual combination of number + date | ✅ `formatMetric`, `formatStat` |
| API call helper | ❌ Manual error + retry + client | ✅ `callApi` with error normalization |
| Realtime subscription helper | ❌ Hook-only; no loading state | ✅ `subscribeWithState` pattern |
| Export helpers | ❌ Only `saveBlob` | ✅ `exportCsv`, `exportJson` |
| UI state composable | ❌ Separate utils | ✅ `uiState` aggregate |
| Search/filter/sort composable | ❌ Manual compose | ✅ `searchItems`, `filterItems` |
| Module import convention | ❌ Imports from `@/core/utils` | ✅ Imports from `@/common/helpers` |

### Architecture Gaps
- **No single helpers barrel.** Developers must know the `core/utils/` directory layout.
- **No composable helpers.** Common multi-step patterns require manual composition.
- **No pagination pure functions.** Pagination logic is split between types (`core/types/api/pagination.ts`) and a React component (`Pagination.tsx`). No pure math helper.
- **No analytics display helpers.** Backend returns `Metric<T>` objects; frontend must format them. No single function does this.
- **No API call helper for one-off calls.** Components that make direct API calls (outside TanStack Query) must manually wire error handling + retry.

### Developer Experience Gaps
- **Discoverability.** `core/utils/` has 15 subdirectories. Developers search by guessing file names.
- **Onboarding.** New developers must learn the `core/utils/` taxonomy before being productive.
- **Import verbosity.** `import { formatDate } from '@/core/utils/date/formatDate'` is verbose compared to `import { formatDate } from '@/common/helpers'`.
- **Pattern consistency.** Without a canonical composable, each module reinvents "search + filter + sort".

### Performance Gaps
- **No bundle concern.** Helpers are pure functions; they tree-shake completely. The barrel adds no runtime cost.
- **No lazy-loading needed.** Helpers are small (a few KB total) and eagerly loaded.

### Scalability Gaps
- **No organization principle.** As more helpers are added, they must follow the pattern established here.
- **No versioning.** Helper function signatures evolve; consumers update in lockstep.

---

## 5. Engineering Decisions

### D-1 — Organization: flat file structure per category
**Decision:** Helpers are organized as flat `.ts` files in `src/common/helpers/`, one file per category (e.g. `date.ts`, `search.ts`, `pagination.ts`, `analytics.ts`). Each file exports multiple named functions. A single `index.ts` barrel re-exports everything.
**Reason:** Flat structure is easier to navigate than nested subdirectories. With ~10 files total, nesting adds indirection without benefit. Module authors scan `src/common/helpers/` and see all available categories immediately.
**Rejected:** Nested subdirectories per category (over-engineering for 10 files), single monolithic `helpers.ts` (unmaintainable).
**Impact:** Simple; one import path per category; barrel hides file boundaries.

### D-2 — Naming convention: `camelCase` files, `camelCase` functions
**Decision:** File names use `camelCase` (e.g. `pagination.ts`, `analytics.ts`). Function names use `camelCase` (e.g. `searchItems`, `formatMetric`).
**Reason:** Follows existing conventions in `core/utils/` and the broader codebase. TypeScript/ESLint enforce `camelCase` by default.
**Rejected:** `kebab-case` files (inconsistent with existing code), PascalCase (reserved for classes/components/types).
**Impact:** Zero learning curve; matches existing code.

### D-3 — Export strategy: named exports + barrel
**Decision:** Every function is a named export. Each category file has its own purpose. The top-level `index.ts` barrel re-exports all named exports from all category files.
**Reason:** Named exports enable tree shaking. The barrel provides a single `import { searchItems, formatMetric } from '@/common/helpers'` for consumers. Auto-complete in IDEs surfaces all available helpers.
**Rejected:** Default exports (poor IDE auto-complete, inconsistent with codebase), per-function files (too many files).
**Impact:** One import; tree-shakable; discoverable.

### D-4 — Dependency rules: helpers → core/utils → nothing
**Decision:** Helpers import from `@/core/utils/...` (pure functions) and from `@/core/types/...` (types). They never import from `@/core/api/`, `@/core/state/`, `@/core/websocket/`, `@/common/permissions/`, `@/common/validation/`, or any module.
**Reason:** Helpers are pure functions. API client, state stores, and WebSocket have side effects or require React context. Permissions and validation have their own architecture. Modules would create circular dependency risk.
**Rejected:** Allowing imports from modules (circular dependency), disallowing all `core/` imports (too restrictive — types and pure utils are fine).
**Impact:** Clear dependency direction; helpers remain pure and testable.

### D-5 — Re-export vs re-implement
**Decision:** When a `core/utils/` function already provides the desired behavior, the helper file re-exports it (or a thin wrapper) rather than re-implementing. New composable helpers (search, pagination, analytics, export) are implemented fresh by composing existing utilities.
**Reason:** Re-export avoids duplication. Composition adds value by reducing boilerplate. Each composable is a genuine new capability, not a copy.
**Rejected:** Re-implement everything (wasteful), re-export everything (no value add).
**Impact:** Thin re-export layer for existing utils; genuine new helpers for compositions.

### D-6 — Pagination helper: pure functions for math + window generation
**Decision:** `pagination.ts` exports pure functions: `offsetFromPage(page, pageSize)`, `pageFromOffset(offset, pageSize)`, `totalPages(total, pageSize)`, `pageWindow(current, total, windowSize)` (returns array of page numbers for a pagination component). These compose with the existing `OffsetPage` / `CursorPage` types from `core/types/api/pagination.ts`.
**Reason:** Pagination math is universal. Every list view needs it. Currently duplicated across components. A pure helper makes it testable and consistent.
**Rejected:** Only in the Pagination component (not reusable for non-component pagination), only in types (no runtime logic).
**Impact:** One source of pagination math; usable in components, hooks, and API services.

### D-7 — Search/filter/sort composable
**Decision:** `search.ts` exports `searchItems<T>(items, query, fields)` that normalizes query and fields, then filters. It also exports `sortItems<T>(items, key, direction)`, `filterItems<T>(items, predicate)`, and a combined `searchAndSort<T>(items, query, fields, sortKey, sortDir)` helper.
**Reason:** This is the most common frontend data manipulation pattern. Every list, table, and dropdown uses it. A single canonical helper prevents each module from writing its own version.
**Rejected:** Only basic `normalizeForSearch` from `core/utils/` (incomplete), only in components (not reusable).
**Impact:** One canonical search/filter/sort pattern; modules compose.

### D-8 — Analytics formatting helpers
**Decision:** `analytics.ts` exports `formatMetric<T>(metric, options?)` and `formatStat<T>(stat, options?)` that accept the typed analytics models from `core/types/analytics/` and return display-ready strings by composing `formatNumber`, `formatPercent`, `formatCurrency`, and `formatDuration` from `core/utils/`.
**Reason:** Analytics display formatting is repetitive. Every dashboard card follows the same pattern: value + unit + trend + comparison. A single function makes dashboards consistent and reduces boilerplate.
**Rejected:** Format inline in each component (duplicated logic), only in MetricCard component (not available for custom displays).
**Impact:** Consistent analytics formatting; one function per display type.

### D-9 — API call helper (non-query)
**Decision:** `api.ts` exports `callApi<T>(client, config, options?)` that wraps an Axios call with `normalizeApiError`, optional `retryWithBackoff`, and response unwrapping. This is for one-shot API calls that don't use TanStack Query (e.g. file upload progress, WebSocket auth, form submissions outside RHF).
**Reason:** Components making direct API calls today duplicate error handling. A single helper standardizes the pattern.
**Rejected:** Always use TanStack Query (not always appropriate — file uploads, auth flows), no helper (duplicated error handling).
**Impact:** Standardized error handling for non-query API calls.

### D-10 — Realtime subscription helper
**Decision:** `realtime.ts` exports `subscribeToTopic<T>(topic, handlers)` that returns an unsubscribe function, and `withRealtimeState<T>(initial)` that wraps subscription callbacks with loading/error/data state transitions. These are pure wrappers around the STOMP API (not React hooks — hooks remain in `core/hooks/realtime/`).
**Reason:** The existing `useStompTopic` hook is tied to React. A pure subscription helper enables non-component usage (e.g. in Zustand stores, in service workers). The state wrapper reduces boilerplate.
**Rejected:** Only hooks (React-only), only raw STOMP client (no state management).
**Impact:** Pure subscription logic; usable outside React components.

### D-11 — Export helpers
**Decision:** `file.ts` (extending the re-export of `core/utils/file/`) exports `exportCsv<T>(rows, filename)`, `exportJson<T>(data, filename)` that compose `downloadBlob` with CSV/JSON serialization. CSV serialization is handled by a simple helper rather than a library dependency.
**Reason:** CSV/JSON export is a common frontend pattern. Adding a CSV library (e.g. `papaparse`) is unnecessary for simple data exports.
**Rejected:** Add `papaparse` dependency (heavy for simple use), only raw `saveBlob` (each module serializes differently).
**Impact:** Standardized export; no new dependencies.

### D-12 — UI state composable
**Decision:** `ui.ts` exports `getReducedMotion()` (pure wrapper around `window.matchMedia`), `isHighContrast()`, and a `uiPreferences()` function that aggregates these into a single object. These are factory functions that accept the window object (for testability).
**Reason:** UI state detection is scattered. A single composable makes it consistent and testable (by injecting the window object).
**Rejected:** Only hooks (`useReducedMotion`, `useHighContrast` — React-only), no injection (untestable).
**Impact:** Pure UI state detection; testable via window injection.

### D-13 — Testing strategy: unit tests for composable helpers
**Decision:** Every composable helper (search, pagination, analytics, export, API, realtime, UI) gets unit tests. Re-export-only files (date, string, number, array, object, url, error, security, dom, accessibility) get smoke tests verifying the re-exports work. Total: ~7 composable test files + ~10 smoke test files.
**Reason:** Composable helpers contain new logic that must be tested. Re-export files delegate to already-tested `core/utils/` functions, so smoke tests suffice.
**Rejected:** No tests for composables (risk of regression), full coverage for re-exports (redundant).
**Impact:** Comprehensive coverage for new logic; minimal overhead for re-exports.

### D-14 — Bundle strategy: eager, tree-shakable
**Decision:** All helpers are eagerly importable from the barrel. Each function is a named export. Vite's tree-shaking eliminates unused functions at build time.
**Reason:** Helpers are tiny (estimated ~3KB gzipped total). Lazy loading adds complexity without benefit. Named exports ensure that only used functions end up in the bundle.
**Rejected:** Lazy-loading per helper (unnecessary complexity), single default export (no tree-shaking).
**Impact:** Zero bundle overhead for unused helpers.

### D-15 — No dependency on `lodash` or similar
**Decision:** All composable helpers are implemented using native JavaScript (Array.prototype methods, Object.entries, Object.fromEntries, etc.) and existing `core/utils/` functions. No `lodash`, `rambda`, or similar utility library is added.
**Reason:** Modern JavaScript (ES2022 target) provides all needed primitives. Adding a utility library increases bundle size unnecessarily. `core/utils/` already fills the gaps.
**Rejected:** Add `lodash` (bundle size, dependency management), add `rambda` (less known, smaller ecosystem).
**Impact:** Zero new dependencies; native JS + existing utils.

### D-16 — Module import convention
**Decision:** New module code imports from `@/common/helpers` for utilities. Existing `@/core/utils` imports are not removed but new code follows the convention. The `context.md` documents this as the recommended pattern.
**Reason:** Establishes `common/` as the module-facing layer. `core/` remains the platform internal layer. Modules should depend on `common/`, not `core/` directly.
**Rejected:** Enforce via lint rule (too aggressive for existing code), ignore convention (perpetuates direct core imports).
**Impact:** Gradual migration; clear convention for new code.

---

## 6. Proposed Helpers Architecture

### 6.1 Folder Organization

```
src/common/helpers/
├── context.md              this file
├── index.ts                barrel — re-exports all helpers
├── date.ts                 re-export of core date utils + composable helpers
├── string.ts               re-export of core string utils + format helpers
├── number.ts               re-export of core number utils
├── array.ts                re-export of core array utils
├── object.ts               re-export of core object utils
├── url.ts                  re-export of core URL utils
├── file.ts                 re-export + exportCsv, exportJson
├── error.ts                re-export + callApi helper
├── security.ts             re-export of core security utils
├── dom.ts                  re-export of core DOM utils
├── accessibility.ts        re-export of core a11y utils
├── search.ts               searchItems, sortItems, filterItems, searchAndSort
├── pagination.ts           offsetFromPage, totalPages, pageWindow
├── analytics.ts            formatMetric, formatStat
├── api.ts                  callApi (one-shot API helper)
├── realtime.ts             subscribeToTopic, withRealtimeState
├── ui.ts                   getReducedMotion, isHighContrast, uiPreferences
└── __tests__/
    ├── search.test.ts
    ├── pagination.test.ts
    ├── analytics.test.ts
    ├── api.test.ts
    ├── realtime.test.ts
    ├── file.test.ts
    ├── ui.test.ts
    ├── date.test.ts          (smoke)
    ├── string.test.ts        (smoke)
    ├── number.test.ts        (smoke)
    ├── array.test.ts         (smoke)
    ├── object.test.ts        (smoke)
    ├── url.test.ts           (smoke)
    ├── error.test.ts         (smoke)
    ├── security.test.ts      (smoke)
    ├── dom.test.ts           (smoke)
    └── accessibility.test.ts (smoke)
```

### 6.2 File Responsibilities

| File | Type | Exports |
|---|---|---|
| `date.ts` | Re-export | `formatDate`, `formatRelativeTime`, `formatDuration`, `formatCountdown`, `isToday`, `isYesterday`, `parseIsoDate`, `addDays`, `addHours`, `diffInMinutes`, `startOfDay`, `endOfDay` |
| `string.ts` | Re-export | `slugify`, `truncate`, `capitalize`, `normalizeForSearch`, `stripHtml`, `initials`, `titleCase`, `camelCase`, `kebabCase`, `pascalCase` |
| `number.ts` | Re-export | `formatNumber`, `formatPercent`, `formatCurrency`, `formatBytes`, `clamp`, `round`, `sumBy`, `meanBy`, `percentageOf` |
| `array.ts` | Re-export | `sortBy`, `groupBy`, `chunk`, `uniqueBy`, `unique`, `flatten`, `partition`, `differenceBy`, `intersectionBy` |
| `object.ts` | Re-export | `deepClone`, `shallowEqual`, `safeGet`, `pick`, `omit`, `merge`, `mapValues`, `isEmpty` |
| `url.ts` | Re-export | `stripTrailingSlash`, `pathSegments`, `parseUrl`, `parseSearchParams`, `normalizePath`, `joinPath`, `buildSearchString` |
| `file.ts` | Re-export + composition | Re-exports: `formatFileSize`, `downloadBlob`, `mimeTypeFromExtension`, `splitFilename`. New: `exportCsv`, `exportJson` |
| `error.ts` | Re-export + composition | Re-exports: `normalizeError`, `errorMessage`, `isErrorLike`, `safeJsonParse`. New: thin wrappers |
| `security.ts` | Re-export | `sanitizeForLog`, `maskToken`, `escapeHtml`, `escapeAttribute` |
| `dom.ts` | Re-export | `copyToClipboard`, `scrollIntoViewIfNeeded`, `viewport` |
| `accessibility.ts` | Re-export | `ariaId`, `focusFirstFocusable`, `announceToScreenReader`, `trapTab` |
| `search.ts` | Composition | `searchItems`, `sortItems`, `filterItems`, `searchAndSort` |
| `pagination.ts` | Composition | `offsetFromPage`, `pageFromOffset`, `totalPages`, `pageWindow` |
| `analytics.ts` | Composition | `formatMetric`, `formatStat` |
| `api.ts` | Composition | `callApi` |
| `realtime.ts` | Composition | `subscribeToTopic`, `withRealtimeState` |
| `ui.ts` | Composition | `getReducedMotion`, `isHighContrast`, `uiPreferences` |

### 6.3 Dependency Graph

```
src/modules/*/          (import from @/common/helpers)
      │
      ▼
src/common/helpers/     (import from @/core/utils, @/core/types)
      │
      ▼
src/core/utils/         (no imports from common/ or modules/)
src/core/types/         (no imports from common/ or modules/)
```

### 6.4 Responsibility Boundaries

| Concern | Owner |
|---|---|
| Date formatting | `src/core/utils/date/` (implementation); `src/common/helpers/date.ts` (re-export) |
| String manipulation | `src/core/utils/string/` (implementation); `src/common/helpers/string.ts` (re-export) |
| Number formatting | `src/core/utils/number/` (implementation); `src/common/helpers/number.ts` (re-export) |
| Array operations | `src/core/utils/array/` (implementation); `src/common/helpers/array.ts` (re-export) |
| Object utilities | `src/core/utils/object/` (implementation); `src/common/helpers/object.ts` (re-export) |
| URL utilities | `src/core/utils/url/` (implementation); `src/common/helpers/url.ts` (re-export) |
| File utils + export | `src/core/utils/file/` (implementation); `src/common/helpers/file.ts` (re-export + export helpers) |
| Error handling | `src/core/utils/error/` (implementation); `src/common/helpers/error.ts` (re-export) |
| Security | `src/core/utils/security/` (implementation); `src/common/helpers/security.ts` (re-export) |
| DOM utilities | `src/core/utils/dom/` (implementation); `src/common/helpers/dom.ts` (re-export) |
| Accessibility | `src/core/utils/accessibility/` (implementation); `src/common/helpers/accessibility.ts` (re-export) |
| Search/filter/sort | `src/common/helpers/search.ts` (composition of core utils) |
| Pagination math | `src/common/helpers/pagination.ts` (new pure functions) |
| Analytics formatting | `src/common/helpers/analytics.ts` (composition of core utils) |
| API call helper | `src/common/helpers/api.ts` (composition of core api + error utils) |
| Realtime subscription | `src/common/helpers/realtime.ts` (STOMP wrappers) |
| UI state detection | `src/common/helpers/ui.ts` (window.matchMedia wrappers) |

---

## 7. Implementation Plan

### Order of implementation

1. **Phase 2.1 — Barrel + re-export files (10 files):** Create `index.ts`, `date.ts`, `string.ts`, `number.ts`, `array.ts`, `object.ts`, `url.ts`, `error.ts`, `security.ts`, `dom.ts`, `accessibility.ts`. These are thin files that re-export from `core/utils/`. The barrel re-exports all of them.

2. **Phase 2.2 — file.ts with export helpers:** Re-export from `core/utils/file/` + implement `exportCsv<T>(rows, filename)`, `exportJson<T>(data, filename)`.

3. **Phase 2.3 — search.ts:** Implement `searchItems`, `sortItems`, `filterItems`, `searchAndSort` using `core/utils/string/normalizeForSearch`, `core/utils/array/sortBy`.

4. **Phase 2.4 — pagination.ts:** Implement `offsetFromPage`, `pageFromOffset`, `totalPages`, `pageWindow` as pure functions.

5. **Phase 2.5 — analytics.ts:** Implement `formatMetric`, `formatStat` composing `core/utils/number/` and `core/types/analytics/`.

6. **Phase 2.6 — api.ts:** Implement `callApi` composing `core/api/errors.ts` (`normalizeApiError`), `core/utils/error/retryWithBackoff`.

7. **Phase 2.7 — realtime.ts:** Implement `subscribeToTopic`, `withRealtimeState`.

8. **Phase 2.8 — ui.ts:** Implement `getReducedMotion`, `isHighContrast`, `uiPreferences`.

9. **Phase 2.9 — Smoke tests:** Write smoke tests for re-export files (verify each re-exported function is callable and returns expected type).

10. **Phase 2.10 — Composable tests:** Write comprehensive tests for search, pagination, analytics, api, realtime, file, ui.

11. **Phase 2.11 — Typecheck + lint:** Verify zero errors.

### Files to create

```
src/common/helpers/
├── index.ts
├── date.ts
├── string.ts
├── number.ts
├── array.ts
├── object.ts
├── url.ts
├── file.ts
├── error.ts
├── security.ts
├── dom.ts
├── accessibility.ts
├── search.ts
├── pagination.ts
├── analytics.ts
├── api.ts
├── realtime.ts
├── ui.ts
└── __tests__/
    ├── search.test.ts
    ├── pagination.test.ts
    ├── analytics.test.ts
    ├── api.test.ts
    ├── realtime.test.ts
    ├── file.test.ts
    ├── ui.test.ts
    ├── date.test.ts
    ├── string.test.ts
    ├── number.test.ts
    ├── array.test.ts
    ├── object.test.ts
    ├── url.test.ts
    ├── error.test.ts
    ├── security.test.ts
    ├── dom.test.ts
    └── accessibility.test.ts
```

### Files to modify

None. This is a purely additive architecture. No existing files are modified.

### Files to remove

None.

### Dependencies

None. All helpers use existing `core/utils/`, `core/types/`, and `core/api/` code. No new npm packages.

### Integration Points

1. **`src/core/utils/`** — Re-exported from `src/common/helpers/` category files. No modification needed.
2. **`src/core/types/analytics/`** — Used by `analytics.ts` composable helpers (`Metric`, `Stat` types).
3. **`src/core/types/api/pagination.ts`** — Used by `pagination.ts` (`OffsetPage`, `CursorPage` types).
4. **`src/core/api/errors.ts`** — Used by `api.ts` (`normalizeApiError`).
5. **`src/common/helpers/index.ts`** — Barrel re-exports all helpers. Modules import from `@/common/helpers`.
6. **`src/modules/`** — Module code imports from `@/common/helpers` for new code. Existing `@/core/utils` imports are not migrated immediately.

---

## 8. Backend Compatibility Strategy

Helpers are backend-independent. No backend contracts are modified or affected.

| Backend service | Helper impact |
|---|---|
| **All services** | None. Helpers are frontend-only pure functions. |
| **API Platform** | Pagination helpers (`offsetFromPage`, `totalPages`) match the backend's offset-based pagination params. |
| **Analytics Service** | `formatMetric` and `formatStat` expect shapes compatible with `core/types/analytics/` which mirrors the backend response structure. |
| **Reporting Service** | `exportCsv` produces files compatible with the backend's CSV download format. |
| **Recording Service** | `formatFileSize` and file helpers match upload constraints. |

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| **Barrel import of many re-exports** — importing the barrel might include unused code in the module graph | Vite tree-shaking eliminates unused named exports; verify with `vite build --report` |
| **Composable API helper depends on `axios`** — `callApi` wraps Axios; changing HTTP client would break it | `callApi` is a thin wrapper; replace the internal client reference if needed |
| **`exportCsv` CSV serialization is naive** — no escaping for commas in values | Implement proper CSV quoting (wrap values in double quotes, escape internal quotes) |
| **`searchItems` performance on large lists** — O(n) filter on every keystroke | Debounce at the call site (hook layer); the helper itself is pure and fast |
| **`ui.ts` depends on `window`** — not available in SSR or test environments | Accept `window` as optional parameter; default to `globalThis` |
| **Module authors continue using `@/core/utils`** — new convention not adopted | Document in CONTEXT.md; add eslint rule in future iteration |
| **Composable helpers grow too large** — scope creep pulls in business logic | Strict code review; composables compose `core/utils/` only, never module code |

---

## 10. Future Improvements

- **ESLint rule `no-restricted-imports`** — enforce `module/*` code imports from `@/common/helpers` instead of `@/core/utils`
- **Helper function documentation generator** — extract JSDoc from `core/utils/` for auto-generated API docs
- **Bundle size tracking** — add `vite-plugin-visualizer` to monitor helper tree-shaking effectiveness
- **Migration codemod** — automated script to convert `@/core/utils/date/formatDate` imports to `@/common/helpers`
- **Helper performance benchmarks** — Vitest benchmark suite for composable helpers (search on 10K items, etc.)
- **React-hook-form integration helpers** — already covered by `validation/` architecture; no duplication needed

---

## 11. Recommended Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

| ID | Title | Problem | Recommendation | Benefits | Trade-offs | Impact |
|---|---|---|---|---|---|---|
| **RE-HELP-1** | ESLint restricted imports rule | Module code imports directly from `core/` | Add `no-restricted-imports` rule in ESLint config blocking `@/core/utils` from `src/modules/`, directing to `@/common/helpers` | Enforces convention; no drift | ESLint config change; migration needed for existing code | High |
| **RE-HELP-2** | Auto-generated JSDoc API docs | Developers don't know what helpers exist | TypeDoc or `api-extractor` generates HTML docs from JSDoc in `core/utils/` and `common/helpers/` | Discoverable API surface | Build integration; doc maintenance | Medium |
| **RE-HELP-3** | Bundle visualizer for helpers | No visibility into which helpers contribute to bundle size | `vite-plugin-visualizer` or `rollup-plugin-visualizer` in build pipeline | Identify tree-shaking gaps | CI integration | Low |
| **RE-HELP-4** | Debounced search hook in common | Each module implements its own search debounce | `useDebouncedSearch` in `core/hooks/utility/` wrapping `searchItems` from helpers | Consistent UX; less duplicated code | New hook; must stay generic | Medium |
| **RE-HELP-5** | CSV export with streaming | Large datasets freeze the UI during CSV generation | Use `Blob` streaming + `scheduleMicrotask` to avoid blocking | Better UX for large exports | Complexity | Low |
| **RE-HELP-6** | Helper function memoization | Pure helpers re-execute on every render in React | Auto-memoization layer or guidance to use `useMemo` | Render performance for expensive helpers | Premature optimization for current scale | Low |
| **RE-HELP-7** | PropTypes / runtime validation for helper inputs | Helpers accept `any` at the JS boundary | Zod schemas for helper parameters (opt-in for critical helpers) | Runtime safety | Duplicates TypeScript types | Low |

---

## 12. Validation Checklist

- ✓ Frontend architecture respected (`common/helpers/` under `src/common/`)
- ✓ Folder structure respected (no reorganization of existing directories)
- ✓ Helpers remain feature agnostic (no business rules)
- ✓ No business logic introduced (quiz scoring, evaluation profiles, etc. not in this layer)
- ✓ Backend compatibility preserved (helpers don't call backend)
- ✓ Pure helper architecture maintained (no side effects, no state, no API calls)
- ✓ Security considered (security helpers re-exported; no new security concerns)
- ✓ Performance considered (tree-shaking, pure functions, no lazy-loading overhead)
- ✓ Accessibility considered (accessibility helpers re-exported; composables don't regress)
- ✓ No duplicate helper functions (re-export from core; new composables add value)
- ✓ No architectural violations (no module imports from helpers; helpers import only from core)
- ✓ Zero new dependencies (all composables use existing code or native JS)
- ✓ Module import convention established (new code imports from `@/common/helpers`)

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
