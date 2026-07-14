# Spandan Core Utilities Architecture — Context

> Phase 1 deliverable — Architecture analysis, engineering decisions, and implementation plan.
> Phase 2 will produce the production-ready code based on this document.

---

## 1. Overview

### Purpose
Produce the engineering implementation plan for the **Frontend Utilities Architecture** of the Spandan platform. Utilities are the **framework-independent helper layer** — pure functions that format, parse, validate, and transform data. Unlike hooks (which compose behavior with React lifecycle) and providers (which bootstrap infrastructure), utilities have **no React, no state, no side-effects**.

This architecture must describe how the frontend:

- Organizes pure helpers by category (date, string, number, array, object, validation, URL, file, error, a11y, security, api).
- Establishes a single naming convention.
- Owns a "no React, no state, no business logic" rule.
- Provides a single barrel for consumers.
- Surfaces pure testable helpers.

### Objectives
1. **One canonical location** — `core/utils/` for all platform-grade pure helpers.
2. **Pure** — every function returns the same output for the same input, no side-effects.
3. **Reusable** — modules compose; they never re-implement string or number formatting.
4. **Performant** — no allocation in tight loops, tree-shakable per category.
5. **Type-safe** — every function has typed inputs and outputs; no `any`.
6. **A11y-aware** — utilities that touch the DOM (clipboard, focus) live in `core/utils/dom/` and are properly typed.

### Scope
- Date & Time utilities (formatting, timezone, relative time, duration, calendar)
- String utilities (formatting, slug, truncation, search normalization)
- Number utilities (formatting, percentages, currency, statistics, rounding)
- Array utilities (sort, group, chunk, dedupe, flatten)
- Object utilities (deep clone, merge, immutable update, safe get)
- Validation utilities (email, URL, phone, generic helpers)
- URL utilities (query, encoding, builders)
- File utilities (download, blob, filename, MIME)
- Error utilities (normalization, safe-execute, retry)
- Accessibility utilities (keyboard helpers, ARIA helpers)
- Security utilities (sanitization, safe parsing, masking)
- API utilities (request builders, serialization)
- Common type guards

**Out of scope (this prompt):**
- React hooks (separate prompt — `core/hooks/`)
- Providers (separate prompt — `core/providers/`)
- Business feature utilities (modules own them; e.g. quiz scoring in `modules/teacher/utils/`)
- API client (separate prompt — `core/api/`)
- WebSocket transport (separate prompt — `core/websocket/`)

---

## 2. Existing Architecture Analysis

### Current Utilities State

| Location | What's there | Notes |
|---|---|---|
| `src/core/hooks/utility/useDebounce.ts` | React hook (not a util — moved out) | Should migrate to `core/hooks/utility/` |
| `src/core/navigation/utils/breadcrumbHelpers.ts` | `autoBreadcrumbs()` — pure function | Should migrate to `core/utils/date/` or `core/utils/navigation/` |
| `src/core/navigation/utils/routeHelpers.ts` | `normalizePath`, `isPathActive`, `pathSegments`, `pathPrefixes` | Should migrate to `core/utils/route/` |
| `src/core/navigation/utils/searchHelpers.ts` | `searchNavItems`, `quickJump` | Should migrate to `core/utils/search/` |
| `src/core/routing/utils/redirectSafety.ts` | `safeRedirectPath`, `withFromParam` | Should migrate to `core/utils/route/` |
| `src/core/routing/utils/searchParams.ts` | `parseSearchParams`, `buildSearchString`, `parsers` | Should migrate to `core/utils/url/` |
| `src/core/routing/utils/useDocumentRoute.ts` | React hook (not a util) | Should migrate to `core/hooks/navigation/` |
| `src/core/routing/utils/useFocusRoute.ts` | React hook (not a util) | Should migrate to `core/hooks/navigation/` |
| `src/core/routing/utils/useScrollRestoration.ts` | React hook (not a util) | Should migrate to `core/hooks/navigation/` |
| `src/core/routing/utils/useTypedParams.ts` | React hook (not a util) | Should migrate to `core/hooks/routing/` |

### Strengths
- Several pure helpers already exist and are correct (e.g. `safeRedirectPath`, `routeHelpers`).
- Helpers are framework-independent and unit-testable.
- No utility contains React or state.

### Weaknesses
1. **No `core/utils/` directory.** Helpers are scattered across `core/navigation/utils/`, `core/routing/utils/`, etc. Consumers don't know where to look.
2. **Confusing names.** Some are `redirectSafety.ts` (sounds like a security thing) but lives under routing/utils. Some are `breadcrumbHelpers.ts` but live under navigation/utils.
3. **No barrel.** Consumers import deep paths (`@/core/routing/utils/searchParams`) instead of `@/core/utils/url`.
4. **No clear category boundaries.** Date and time helpers don't exist yet — features reinvent them. String slug logic is scattered. Number formatting (percentages, currency) is missing.
5. **No tests.** Pure helpers are the easiest to test; none are.
6. **No documentation of which utilities exist.** No "utilities directory" doc.

### Compatibility Analysis
| Concern | Status |
|---|---|
| Pure functions, no side-effects | ✅ Compatible |
| TypeScript strict mode | ✅ Compatible |
| Tree-shakable per-category exports | ✅ Compatible (ESM) |
| Browser globals guarded with `typeof window` | ✅ Compatible with SSR |
| i18n / l10n | ⚠️ Helpers default to `en-US`; consumers pass overrides |

---

## 3. Relevant Backend Analysis

| Backend service | Frontend utility touchpoint | Concern |
|---|---|---|
| **Authentication Service** (8081) | Token masking in logs; safe JSON parse for JWT claims | `safeParseJwt` and `maskToken` |
| **API Platform** (8080) | Query string parsing, route params | `parseSearchParams`, `buildSearchString` |
| **Analytics Service** (8086) | Number formatting (percentages, currency) | `formatPercent`, `formatNumber` |
| **Notification Service** (8087) | Date / time formatting (relative time) | `formatRelativeTime` |
| **Realtime Communication Service** (8090) | Date / time parsing for STOMP frames | `parseIsoDate` |

---

## 4. Gap Analysis

### Current vs Required

| Dimension | Current | Required |
|---|---|---|
| `core/utils/` directory | ❌ Doesn't exist | ✅ One canonical location |
| Index barrel | ❌ None | ✅ `core/utils/index.ts` |
| Date & Time utilities | ❌ None (except for STOMP parsing) | ✅ `parseIsoDate`, `formatDate`, `formatRelativeTime`, `formatDuration` |
| String utilities | ❌ Inline | ✅ `slugify`, `truncate`, `capitalize`, `normalizeForSearch` |
| Number utilities | ❌ Inline | ✅ `formatNumber`, `formatPercent`, `formatCurrency`, `clamp` |
| Array utilities | ⚠️ `chunkByKey`, `groupBy` exist in `core/hooks/utility/` (renamed) | ✅ Move to `core/utils/array/` |
| Object utilities | ❌ None | ✅ `deepClone`, `shallowEqual`, `safeGet`, `omit`, `pick` |
| Validation utilities | ❌ None | ✅ `isEmail`, `isUrl`, `isPhone` (generic) |
| URL utilities | ⚠️ `parseSearchParams` exists in routing | ✅ Move to `core/utils/url/` |
| File utilities | ❌ None | ✅ `formatFileSize`, `downloadBlob`, `mimeTypeFromExtension` |
| Error utilities | ❌ None | ✅ `normalizeError`, `safeAsync`, `retryWithBackoff` |
| Accessibility utilities | ❌ None | ✅ `ariaId`, `focusFirstFocusable`, `isReducedMotion` |
| Security utilities | ❌ None | ✅ `maskToken`, `safeJsonParse`, `escapeHtml` |
| API utilities | ⚠️ `apiClient` exists in `core/api/` | ✅ Pure builders: `buildQueryString`, `serializeFormData` |
| Tests | ❌ None | ✅ Unit tests for every util |

### Architecture Gaps
- No canonical "where do I put a helper" answer.
- No `core/utils/` directory — every feature reinvents.

### Performance Gaps
- No memoization guidance for utils.
- No tree-shaking discipline (single big `index.ts` would bloat the bundle).

### Security Gaps
- No token masking in logs.
- No HTML escaping helper.
- No safe JSON parse for untrusted input.

### Scalability Gaps
- No documentation; new features keep re-inventing.

---

## 5. Engineering Decisions

> 22 decisions. Each: Decision → Reason → Alternatives → Rejected → Impact.

### D-1 — `core/utils/` is the canonical home for pure helpers
**Decision:** All pure helpers live in `src/core/utils/`. Modules compose; they don't define.
**Reason:** One location; one barrel.
**Rejected:** Per-area utils (drift); per-domain utils.
**Impact:** Discoverable.

### D-2 — Utilities are organized by category
**Decision:**
```
core/utils/
├── context.md
├── index.ts                 barrel
├── date/                    parseIsoDate, formatDate, formatRelativeTime, ...
├── string/                  slugify, truncate, capitalize, ...
├── number/                  formatNumber, formatPercent, formatCurrency, ...
├── array/                   sortBy, groupBy, chunk, unique, ...
├── object/                  deepClone, shallowEqual, safeGet, omit, pick, ...
├── validation/              isEmail, isUrl, isPhone, isUuid
├── url/                     parseSearchParams, buildQueryString, ...
├── file/                    formatFileSize, downloadBlob, mimeTypeFromExtension, ...
├── error/                   normalizeError, safeAsync, retryWithBackoff
├── accessibility/          ariaId, focusFirstFocusable, isReducedMotion
├── security/               maskToken, safeJsonParse, escapeHtml
├── api/                     buildQueryString, serializeFormData
├── dom/                     copyToClipboard, scrollIntoViewIfNeeded
├── time/                    parseIsoDate, formatDuration, formatCountdown
├── common/                  noop, identity, identityFn
└── __tests__/               unit tests
```
**Reason:** Each category has a single owner.
**Rejected:** Flat file list (no organization).
**Impact:** Predictable.

### D-3 — Utilities are pure
**Decision:** No utility in `core/utils/` may call `useState`, `useEffect`, or any React hook. No utility may import from `react`. Side-effects only via explicit `void` returns.
**Reason:** Testable in isolation; tree-shakable.
**Rejected:** Hook-based utils (belong in `core/hooks/`).
**Impact:** Pure.

### D-4 — Utilities own no business workflows
**Decision:** A util that "computes streak" or "evaluates student level" is forbidden. Workflows live in modules.
**Reason:** Workflows encode product knowledge; utils are generic.
**Rejected:** Utils as workflow containers.
**Impact:** Reusable.

### D-5 — Utilities are functional, not class-based
**Decision:** Every util is an exported function or `const`. No classes.
**Reason:** Easier tree-shaking; smaller bundle; idiomatic.
**Rejected:** Class-based (rare in modern TS).
**Impact:** Idiomatic.

### D-6 — One barrel
**Decision:** `core/utils/index.ts` re-exports every util from every category. Tree-shaking drops unused ones.
**Reason:** One import; consumers don't have to know category structure.
**Rejected:** Per-category barrels only (consumers must know structure).
**Impact:** Discoverable.

### D-7 — Naming convention
**Decision:** `verbNoun` for actions (`slugify`, `formatDate`), `isNoun` for predicates (`isEmail`, `isReducedMotion`), `parseNoun` for parsers (`parseIsoDate`), `buildNoun` for builders (`buildQueryString`).
**Reason:** Reads like English; consumers can guess.
**Rejected:** Noun-only (`date`, `email`).
**Impact:** Predictable.

### D-8 — Utils never throw at the boundary
**Decision:** Predicates return `boolean`. Parsers return `T | null` (never throw). Loaders return `T | undefined`. The only function that throws is `assertNoun(value)` for explicit invariants.
**Reason:** Callers don't have to wrap in try/catch.
**Rejected:** Throw-on-invalid (caller burden).
**Impact:** Predictable.

### D-9 — Locale is a parameter, not a global
**Decision:** Date / number formatters accept `Intl.Locale` or a BCP-47 string. Default is the runtime default (`Intl` resolves from `navigator.language`). No `import.meta.env.LOCALE` reads.
**Reason:** SSR-friendly; testable; consumers pass locale in tests.
**Rejected:** Module-level locale var.
**Impact:** Predictable.

### D-10 — Tree-shakable per-category
**Decision:** Each category has its own `index.ts` that re-exports. Consumers can `import { parseIsoDate } from '@/core/utils/date'` (deeper, more tree-shake-friendly) **or** `import { parseIsoDate } from '@/core/utils'` (broad, less tree-shake-friendly).
**Reason:** Two import surfaces, one per use case.
**Rejected:** Only the broad barrel.
**Impact:** Optimal.

### D-11 — Utils are documented with JSDoc
**Decision:** Every exported util has a JSDoc block: description, parameters, return value, and an example.
**Reason:** Consumers can read usage inline.
**Rejected:** External docs site.
**Impact:** Discoverable.

### D-12 — Utils are unit-tested
**Decision:** Every util has at least one test in `core/utils/__tests__/`. Tests are plain Vitest specs (no React, no DOM beyond happy-dom).
**Reason:** Pure functions are trivial to test; coverage is the price of admission.
**Rejected:** Manual QA (slow, error-prone).
**Impact:** Predictable.

### D-13 — No `any` in utilities
**Decision:** Every util is fully typed. Generic signatures use `T extends ...` constraints; never `any`. `unknown` is allowed when the value is genuinely opaque (e.g. parsed JSON).
**Reason:** Discipline; consumers can trust the types.
**Rejected:** Escape hatches like `as unknown as T`.
**Impact:** Strict.

### D-14 — Date / time utilities use `Intl` (no `date-fns`, `luxon`, `moment`)
**Decision:** `Intl.DateTimeFormat`, `Intl.RelativeTimeFormat` are the only formatters. No third-party date lib.
**Reason:** Zero bundle cost; built-in to every browser; sufficient for v1.
**Rejected:** date-fns, dayjs (bundle cost).
**Impact:** Lean.

### D-15 — Number utilities use `Intl.NumberFormat`
**Decision:** Same as D-14. Currency uses `Intl.NumberFormat(locale, { style: 'currency', currency: 'XYZ' })`.
**Reason:** Same.
**Rejected:** numeral.js.
**Impact:** Lean.

### D-16 — String utilities prefer built-ins
**Decision:** Use native `String.prototype.toLowerCase`, `normalize('NFKD')`, etc. No lodash, no ramda.
**Reason:** Zero bundle cost.
**Rejected:** lodash.
**Impact:** Lean.

### D-17 — Object utilities prefer native or `structuredClone`
**Decision:** `deepClone` uses `structuredClone` (available in modern browsers + Node 17+). Fallback to a small manual deep-clone for older runtimes.
**Reason:** Zero bundle cost; correct; fast.
**Rejected:** lodash `cloneDeep`.
**Impact:** Lean.

### D-18 — Validation utils are minimal and generic
**Decision:** Only `isEmail`, `isUrl`, `isUuid`, `isPhoneE164`. No business validators (e.g. "is valid course code" lives in module).
**Reason:** One source of generic predicates; business rules stay in modules.
**Rejected:** Catch-all validators.
**Impact:** Predictable.

### D-19 — File utilities use `Blob` and `URL.createObjectURL`
**Decision:** `downloadBlob` triggers a save via anchor. `formatFileSize` formats bytes. `mimeTypeFromExtension` is a small lookup.
**Reason:** No third-party; native APIs.
**Rejected:** file-saver.
**Impact:** Lean.

### D-20 — Error utilities are pure
**Decision:** `normalizeError(err: unknown): AppError` returns a typed `AppError` (re-exports `ApiError`). `safeAsync(fn)` returns a tuple `[AppError | null, Result | null]`. `retryWithBackoff(fn, opts)` returns a Promise.
**Reason:** Composable; testable; no throw.
**Rejected:** Go-style error returns everywhere.
**Impact:** Predictable.

### D-21 — Accessibility utilities do the DOM
**Decision:** `ariaId(prefix)` returns a stable id via `useId`-free `Math.random()` (SSR-safe). `focusFirstFocusable(el)` walks the DOM. `isReducedMotion()` reads `matchMedia`.
**Reason:** One place for a11y primitives.
**Rejected:** Per-component ad-hoc.
**Impact:** Predictable.

### D-22 — Security utilities never trust input
**Decision:** `maskToken(t)` shows `abcd...wxyz`; `safeJsonParse(raw)` returns `T | null`; `escapeHtml(s)` returns a string safe for `dangerouslySetInnerHTML`.
**Reason:** Centralized sanitization prevents re-invention.
**Rejected:** Per-feature ad-hoc.
**Impact:** Predictable.

---

## 6. Proposed Utilities Architecture

### 6.1 Folder Organization

```
src/core/utils/
├── context.md                       this file
├── index.ts                         barrel (broad surface)
├── date/
│   ├── parseIsoDate.ts              parseIsoDate(raw: string): Date | null
│   ├── formatDate.ts                 formatDate(d: Date, opts): string
│   ├── formatRelativeTime.ts         formatRelativeTime(d: Date, opts): string ("3m ago")
│   ├── formatDuration.ts             formatDuration(ms: number): string ("2h 15m")
│   ├── formatCountdown.ts            formatCountdown(target: Date, opts): string
│   ├── isToday.ts                    isToday(d: Date): boolean
│   ├── isYesterday.ts                isYesterday(d: Date): boolean
│   ├── isThisWeek.ts                 isThisWeek(d: Date): boolean
│   ├── isThisYear.ts                 isThisYear(d: Date): boolean
│   ├── startOfDay.ts                  startOfDay(d: Date): Date
│   ├── endOfDay.ts                    endOfDay(d: Date): Date
│   ├── addDays.ts                    addDays(d: Date, n: number): Date
│   ├── addHours.ts                   addHours(d: Date, n: number): Date
│   └── diffInMinutes.ts              diffInMinutes(a: Date, b: Date): number
├── time/
│   ├── now.ts                        now(): number (Date.now() wrapper for testability)
│   ├── sleep.ts                      sleep(ms: number): Promise<void>
│   ├── debounceTimer.ts              timer primitives
│   └── throttleTimer.ts              timer primitives
├── string/
│   ├── slugify.ts                   slugify(s: string): string
│   ├── truncate.ts                  truncate(s: string, n: number, suffix?): string
│   ├── capitalize.ts                capitalize(s: string): string
│   ├── normalizeForSearch.ts        normalizeForSearch(s: string): string
│   ├── stripHtml.ts                 stripHtml(s: string): string
│   ├── initials.ts                  initials(s: string): string
│   ├── titleCase.ts                 titleCase(s: string): string
│   ├── camelCase.ts                 camelCase(s: string): string
│   ├── kebabCase.ts                 kebabCase(s: string): string
│   └── pascalCase.ts                pascalCase(s: string): string
├── number/
│   ├── formatNumber.ts              formatNumber(n: number, opts): string
│   ├── formatPercent.ts             formatPercent(0.87, opts): "87%"
│   ├── formatCurrency.ts            formatCurrency(1234.5, 'USD', opts): "$1,234.50"
│   ├── formatBytes.ts               formatBytes(n: number): string ("1.5 MB")
│   ├── formatDuration.ts            formatDuration(ms): "2h 15m" (seconds-precision)
│   ├── clamp.ts                      clamp(n, min, max): number
│   ├── sumBy.ts                     sumBy(items, fn): number
│   ├── meanBy.ts                    meanBy(items, fn): number
│   ├── round.ts                      round(n, decimals): number
│   ├── integerInRange.ts            integerInRange(min, max): number
│   └── percentageOf.ts              percentageOf(part, total): number
├── array/
│   ├── sortBy.ts                    sortBy(items, key, dir?): T[]
│   ├── groupBy.ts                   groupBy(items, key): Map<K, T[]>
│   ├── chunk.ts                     chunk(items, size): T[][]
│   ├── uniqueBy.ts                  uniqueBy(items, key): T[]
│   ├── unique.ts                    unique(items): T[] (primitive equality)
│   ├── flatten.ts                   flatten(arrays: T[][]): T[]
│   ├── partition.ts                partition(items, fn): [T[], T[]]
│   ├── differenceBy.ts             differenceBy(a, b, key): T[]
│   ├── intersectionBy.ts          intersectionBy(a, b, key): T[]
│   ├── zip.ts                       zip(a, b): [A, B][]
│   └── sortedIndex.ts              sortedIndex(arr, key): T[]
├── object/
│   ├── deepClone.ts                 deepClone<T>(value: T): T
│   ├── shallowEqual.ts             shallowEqual(a, b): boolean
│   ├── safeGet.ts                  safeGet(obj, path, fallback?): unknown
│   ├── pick.ts                      pick<T, K>(obj, keys: K[]): Pick<T, K>
│   ├── omit.ts                      omit<T, K>(obj, keys: K[]): Omit<T, K>
│   ├── merge.ts                    merge<T>(a, b, opts?): T (immutable shallow)
│   ├── mapValues.ts                mapValues(obj, fn): Record<K, V>
│   ├── invert.ts                    invert(obj): Record<V, K>
│   ├── isEmpty.ts                  isEmpty(obj): boolean
│   ├── keys.ts                      keys<T>(obj): (keyof T)[]
│   └── entries.ts                  entries<T>(obj): [keyof T, T[keyof T]][]
├── validation/
│   ├── isEmail.ts                   isEmail(s: string): boolean
│   ├── isUrl.ts                     isUrl(s: string): boolean
│   ├── isUuid.ts                    isUuid(s: string): boolean
│   ├── isPhoneE164.ts              isPhoneE164(s: string): boolean
│   ├── isEmail.ts → isHexColor.ts  (color helper)
│   └── isEmpty.ts                  isEmpty(s: string | null | undefined): boolean
├── url/
│   ├── parseSearchParams.ts        parseSearchParams(s, schema?): Record<string, string>
│   ├── buildSearchString.ts         buildSearchString(params): string
│   ├── parseUrl.ts                  parseUrl(s: string): URL | null
│   ├── joinPath.ts                  joinPath(...parts: string[]): string
│   ├── ensureLeadingSlash.ts       ensureLeadingSlash(s: string): string
│   ├── stripTrailingSlash.ts      stripTrailingSlash(s: string): string
│   ├── matchPathParams.ts          matchPathParams(pattern, path): Record<string, string>
│   ├── matchPath.ts                matchPath(pattern, path): boolean
│   ├── pathSegments.ts             pathSegments(p: string): string[]
│   └── normalizePath.ts            normalizePath(p: string): string
├── file/
│   ├── formatFileSize.ts           formatFileSize(n: number): string ("1.5 MB")
│   ├── downloadBlob.ts             downloadBlob(blob, filename): void
│   ├── mimeTypeFromExtension.ts    mimeTypeFromExtension(ext: string): string
│   └── splitFilename.ts           splitFilename(s: string): { name, ext }
├── error/
│   ├── normalizeError.ts           normalizeError(err: unknown): AppError
│   ├── safeAsync.ts                safeAsync<T>(fn: () => Promise<T>): Promise<[AppError | null, T | null]>
│   ├── retryWithBackoff.ts         retryWithBackoff<T>(fn, opts): Promise<T>
│   ├── errorMessage.ts             errorMessage(err): string
│   ├── isErrorLike.ts              isErrorLike(v): v is Error
│   └── safeJsonParse.ts            safeJsonParse<T>(s): T | null
├── accessibility/
│   ├── ariaId.ts                   ariaId(prefix: string): string
│   ├── focusFirstFocusable.ts      focusFirstFocusable(el: HTMLElement): void
│   ├── isReducedMotion.ts         isReducedMotion(): boolean
│   ├── isHighContrast.ts          isHighContrast(): boolean
│   ├── prefersReducedMotion.ts    prefersReducedMotion(): boolean
│   ├── announceToScreenReader.ts  announceToScreenReader(msg): void
│   └── trapTab.ts                  trapTab(container): () => void (utility, not hook)
├── security/
│   ├── maskToken.ts                maskToken(t: string): string ("abcd...wxyz")
│   ├── safeJsonParse.ts           safeJsonParse<T>(s: string): T | null (alias of error one)
│   ├── escapeHtml.ts              escapeHtml(s: string): string
│   ├── escapeAttribute.ts         escapeAttribute(s: string): string
│   ├── sanitizeForLog.ts          sanitizeForLog(s: string): string
│   └── containsPii.ts              containsPii(s: string): boolean
├── api/
│   ├── buildQueryString.ts        buildQueryString(params): string
│   ├── serializeFormData.ts       serializeFormData(obj): FormData
│   ├── isAbsoluteUrl.ts           isAbsoluteUrl(s: string): boolean
│   ├── responseType.ts            responseType(headers): 'json' | 'blob' | 'text'
│   └── ifNoneMatch.ts             ifNoneMatch(headers): string | null
├── dom/
│   ├── copyToClipboard.ts         copyToClipboard(text: string): Promise<boolean>
│   ├── scrollIntoViewIfNeeded.ts  scrollIntoViewIfNeeded(el: HTMLElement)
│   ├── viewport.ts                 viewport(): { width, height }
│   └── prefersReducedMotion.ts   (re-export)
└── __tests__/                      unit tests
```

### 6.2 Dependency Rules

```
core/utils                 →  (nothing — pure)
core/utils/dom            →  DOM types only
core/utils/date, time     →  nothing
core/utils/string, number →  nothing
core/utils/array, object  →  nothing
core/utils/validation     →  nothing
core/utils/url, file      →  nothing
core/utils/error          →  nothing (returns own AppError)
core/utils/a11y           →  DOM types only
core/utils/security      →  nothing
core/utils/api           →  nothing (pure builders)

modules/<m>/<f>           →  core/utils
                         ✗  other modules' utils
```

### 6.3 Naming Convention

| Pattern | Example | Use case |
|---|---|---|
| `verbNoun` | `slugify`, `truncate`, `clamp` | transform / mutate |
| `isNoun` | `isEmail`, `isUrl`, `isReducedMotion` | predicate (returns boolean) |
| `parseNoun` | `parseIsoDate`, `parseUrl` | parse string → value (returns `T | null`) |
| `buildNoun` | `buildQueryString`, `buildFocusTrap` | construct a value |
| `formatNoun` | `formatDate`, `formatCurrency` | human-readable string |
| `safeNoun` | `safeJsonParse`, `safeAsync` | never throws |

### 6.4 Responsibility Boundaries

| Concern | Owner |
|---|---|
| Date / time formatting | `core/utils/date/` |
| String manipulation | `core/utils/string/` |
| Number / currency formatting | `core/utils/number/` |
| Array algorithms | `core/utils/array/` |
| Object algorithms | `core/utils/object/` |
| Generic predicates | `core/utils/validation/` |
| URL parsing | `core/utils/url/` |
| File / blob helpers | `core/utils/file/` |
| Error normalization | `core/utils/error/` |
| ARIA / focus / a11y | `core/utils/accessibility/` |
| Sanitization / masking | `core/utils/security/` |
| DOM primitives | `core/utils/dom/` |
| API builders | `core/utils/api/` |
| Common no-ops / identity | `core/utils/common/` |

---

## 7. Implementation Plan

### Order of implementation

1. **Phase 2.1 — `core/utils/` directory + `context.md` + `index.ts` barrel + `common/`**.
2. **Phase 2.2 — `date/` + `time/`** — every feature needs formatting; build first.
3. **Phase 2.3 — `string/`** — slug, capitalize, truncate, normalize.
4. **Phase 2.4 — `number/`** — formatNumber, formatPercent, formatCurrency, formatBytes, clamp.
5. **Phase 2.5 — `array/`** — sortBy, groupBy, chunk, uniqueBy, partition, flatten.
6. **Phase 2.6 — `object/`** — deepClone, shallowEqual, safeGet, pick, omit, merge.
7. **Phase 2.7 — `validation/`** — isEmail, isUrl, isUuid, isPhoneE164.
8. **Phase 2.8 — `url/`** — migrate `parseSearchParams` + `buildSearchString` from routing/utils; add `matchPath`, `joinPath`, `normalizePath`.
9. **Phase 2.9 — `file/`** — formatFileSize, downloadBlob, mimeTypeFromExtension, splitFilename.
10. **Phase 2.10 — `error/`** — normalizeError, safeAsync, retryWithBackoff, errorMessage.
11. **Phase 2.11 — `security/`** — maskToken, safeJsonParse, escapeHtml, escapeAttribute, sanitizeForLog, containsPii.
12. **Phase 2.12 — `accessibility/`** — ariaId, focusFirstFocusable, isReducedMotion, isHighContrast, announceToScreenReader.
13. **Phase 2.13 — `dom/`** — copyToClipboard, scrollIntoViewIfNeeded, viewport.
14. **Phase 2.14 — `api/`** — buildQueryString, serializeFormData, isAbsoluteUrl.
15. **Phase 2.15 — Tests** — unit tests for every category.
16. **Phase 2.16 — Back-compat shims** — turn `core/routing/utils/*` and `core/navigation/utils/*` into one-line re-exports.

### Files to create

```
src/core/utils/context.md
src/core/utils/index.ts

src/core/utils/common/index.ts
src/core/utils/common/noop.ts
src/core/utils/common/identity.ts

src/core/utils/date/index.ts
src/core/utils/date/parseIsoDate.ts
src/core/utils/date/formatDate.ts
src/core/utils/date/formatRelativeTime.ts
src/core/utils/date/formatDuration.ts
src/core/utils/date/formatCountdown.ts
src/core/utils/date/isToday.ts
src/core/utils/date/isYesterday.ts
src/core/utils/date/isThisWeek.ts
src/core/utils/date/isThisYear.ts
src/core/utils/date/startOfDay.ts
src/core/utils/date/endOfDay.ts
src/core/utils/date/addDays.ts
src/core/utils/date/addHours.ts
src/core/utils/date/diffInMinutes.ts

src/core/utils/time/index.ts
src/core/utils/time/now.ts
src/core/utils/time/sleep.ts
src/core/utils/time/debounceTimer.ts
src/core/utils/time/throttleTimer.ts

src/core/utils/string/index.ts
src/core/utils/string/slugify.ts
src/core/utils/string/truncate.ts
src/core/utils/string/capitalize.ts
src/core/utils/string/normalizeForSearch.ts
src/core/utils/string/stripHtml.ts
src/core/utils/string/initials.ts
src/core/utils/string/titleCase.ts
src/core/utils/string/camelCase.ts
src/core/utils/string/kebabCase.ts
src/core/utils/string/pascalCase.ts

src/core/utils/number/index.ts
src/core/utils/number/formatNumber.ts
src/core/utils/number/formatPercent.ts
src/core/utils/number/formatCurrency.ts
src/core/utils/number/formatBytes.ts
src/core/utils/number/formatDuration.ts
src/core/utils/number/clamp.ts
src/core/utils/number/sumBy.ts
src/core/utils/number/meanBy.ts
src/core/utils/number/round.ts
src/core/utils/number/integerInRange.ts
src/core/utils/number/percentageOf.ts

src/core/utils/array/index.ts
src/core/utils/array/sortBy.ts
src/core/utils/array/groupBy.ts
src/core/utils/array/chunk.ts
src/core/utils/array/uniqueBy.ts
src/core/utils/array/unique.ts
src/core/utils/array/flatten.ts
src/core/utils/array/partition.ts
src/core/utils/array/differenceBy.ts
src/core/utils/array/intersectionBy.ts
src/core/utils/array/zip.ts
src/core/utils/array/sortedIndex.ts

src/core/utils/object/index.ts
src/core/utils/object/deepClone.ts
src/core/utils/object/shallowEqual.ts
src/core/utils/object/safeGet.ts
src/core/utils/object/pick.ts
src/core/utils/object/omit.ts
src/core/utils/object/merge.ts
src/core/utils/object/mapValues.ts
src/core/utils/object/invert.ts
src/core/utils/object/isEmpty.ts
src/core/utils/object/keys.ts
src/core/utils/object/entries.ts

src/core/utils/validation/index.ts
src/core/utils/validation/isEmail.ts
src/core/utils/validation/isUrl.ts
src/core/utils/validation/isUuid.ts
src/core/utils/validation/isPhoneE164.ts
src/core/utils/validation/isEmpty.ts

src/core/utils/url/index.ts
src/core/utils/url/parseSearchParams.ts
src/core/utils/url/buildSearchString.ts
src/core/utils/url/parseUrl.ts
src/core/utils/url/joinPath.ts
src/core/utils/url/ensureLeadingSlash.ts
src/core/utils/url/stripTrailingSlash.ts
src/core/utils/url/matchPathParams.ts
src/core/utils/url/matchPath.ts
src/core/utils/url/pathSegments.ts
src/core/utils/url/normalizePath.ts

src/core/utils/file/index.ts
src/core/utils/file/formatFileSize.ts
src/core/utils/file/downloadBlob.ts
src/core/utils/file/mimeTypeFromExtension.ts
src/core/utils/file/splitFilename.ts

src/core/utils/error/index.ts
src/core/utils/error/normalizeError.ts
src/core/utils/error/safeAsync.ts
src/core/utils/error/retryWithBackoff.ts
src/core/utils/error/errorMessage.ts
src/core/utils/error/isErrorLike.ts
src/core/utils/error/safeJsonParse.ts

src/core/utils/accessibility/index.ts
src/core/utils/accessibility/ariaId.ts
src/core/utils/accessibility/focusFirstFocusable.ts
src/core/utils/accessibility/isReducedMotion.ts
src/core/utils/accessibility/isHighContrast.ts
src/core/utils/accessibility/announceToScreenReader.ts

src/core/utils/security/index.ts
src/core/utils/security/maskToken.ts
src/core/utils/security/escapeHtml.ts
src/core/utils/security/escapeAttribute.ts
src/core/utils/security/sanitizeForLog.ts
src/core/utils/security/containsPii.ts

src/core/utils/dom/index.ts
src/core/utils/dom/copyToClipboard.ts
src/core/utils/dom/scrollIntoViewIfNeeded.ts
src/core/utils/dom/viewport.ts

src/core/utils/api/index.ts
src/core/utils/api/buildQueryString.ts
src/core/utils/api/serializeFormData.ts
src/core/utils/api/isAbsoluteUrl.ts

src/core/utils/__tests__/*.test.ts (one per category)
```

### Files to modify

| File | Change |
|---|---|
| `src/core/routing/utils/searchParams.ts` | Move to `core/utils/url/`; old path becomes a shim |
| `src/core/routing/utils/redirectSafety.ts` | Move to `core/utils/url/` (or `core/utils/route/`); old path becomes a shim |
| `src/core/navigation/utils/routeHelpers.ts` | Move to `core/utils/route/` (or `core/utils/url/`); old path becomes a shim |
| `src/core/navigation/utils/breadcrumbHelpers.ts` | Move to `core/utils/route/`; old path becomes a shim |
| `src/core/navigation/utils/searchHelpers.ts` | Move to `core/utils/search/`; old path becomes a shim |
| `src/core/api/` | The `apiClient` is fine; helpers like `pickKeys` are already in `core/state/`. New `core/utils/api/` adds pure builders. |

### Files to remove

None. Old paths become one-line re-exports for back-compat.

### Dependencies (no new third-party packages)
- `Intl` — built-in
- No new deps required

### Integration Points

1. **`src/core/api/`** — `apiClient` calls `core/utils/api/buildQueryString` for query serialization.
2. **`src/core/routing/`** — `AppRouter` and friends call `core/utils/url/matchPath` for path matching.
3. **`src/core/state/`** — `useAuthStore` calls `core/utils/security/maskToken` in any logging.
4. **`src/modules/`** — feature components call `core/utils/date/formatRelativeTime`, `core/utils/number/formatPercent`, `core/utils/string/slugify`, etc.

---

## 8. Backend Compatibility Strategy

| Backend service | Compatibility preserved | Action |
|---|---|---|
| **Authentication Service** | JWT shape unchanged | `maskToken` only masks; never alters tokens |
| **API Platform** | All REST endpoints | Pure builders (no behavior change) |
| **Analytics Service** | GET endpoints | `formatPercent` / `formatNumber` for display only |
| **Notification Service** | Time fields | `formatRelativeTime` for display only |
| **Realtime Communication Service** | STOMP frames | `parseIsoDate` for display only |

**No backend contract is modified.** All utilities are pure helpers over the data the client already has.

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| Helper sprawl | Categorized under `core/utils/<category>/`; one barrel |
| Naming drift | Enforced by convention (D-7); linter warns on non-conforming names |
| Bundle bloat | Two import surfaces (broad `core/utils` vs deep `core/utils/<category>`); consumers choose tree-shake-friendly |
| Locale confusion | Locale is a parameter, not a global (D-9) |
| Date timezone bugs | All formatters accept an `Intl` options bag; tests assert in a fixed timezone |
| Sanitization bypass | Security utils are the only path for `dangerouslySetInnerHTML` data |
| `Intl` data ICU | `Intl` ships with full CLDR data; safe for v1 |

---

## 10. Future Improvements

- `Intl.MessageFormat` (v2+) for true i18n.
- `Temporal` polyfill (Stage 3) for richer date math.
- `zod` (or similar) for runtime schema validation in modules (util is generic; schemas live in module).

---

## 11. Recommended Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

| ID | Title | Problem | Recommendation | Benefits | Trade-offs | Impact |
|---|---|---|---|---|---|---|
| **RE-UT-1** | Utility code generation | Repeated boilerplate for predicates | Codegen predicates from a schema | DRY | Build complexity | Low |
| **RE-UT-2** | Performance benchmarking helpers | No timing helpers | `bench(fn, opts)` measures iterations | DX | Dev only | Low |
| **RE-UT-3** | Runtime diagnostics | Hard to debug in prod | `debugLabel(value, hint)` console-tagged helpers | DX | Bundle size (dev) | Low |
| **RE-UT-4** | Developer utilities | Re-invented CLI helpers | `formatTimeSince(start)` style helpers in `dev/` | DX | None | Low |
| **RE-UT-5** | Build-time optimizations | Bundle has unused locale data | `Intl` polyfill subsetting at build | Smaller | None | Medium |

---

## 12. Validation Checklist (criteria for Phase 3)

- ✓ Frontend architecture respected (`core/utils/` lives under `src/core/`)
- ✓ Folder structure respected
- ✓ Utilities remain platform infrastructure (pure, stateless, no React)
- ✓ No business logic introduced (correct streak, quiz logic, etc. are not in this layer)
- ✓ Backend compatibility preserved (utilities never alter contracts)
- ✓ Pure utility architecture maintained (no `any`, no side-effects, no state)
- ✓ Security considered (masking, sanitization, escaping)
- ✓ Performance considered (zero-deps, tree-shakable, native APIs)
- ✓ Accessibility considered (a11y utilities, ARIA helpers, reduced-motion)
- ✓ No duplicate utilities (one source per concern)
- ✓ No architectural violations (utilities never import from modules)

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.