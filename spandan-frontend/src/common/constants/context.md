# Spandan Frontend — Constants Architecture (Context)

> Phase 1 deliverable — Architecture analysis, engineering decisions, and implementation plan.
> Phase 2 will produce the production-ready code based on this document.

---

## 1. Overview

### Purpose
Produce the engineering implementation plan for the **Frontend Constants Architecture** of the Spandan platform. The Constants Architecture is the centralized source of all cross-cutting immutable values — route paths, API endpoints, storage keys, timeouts, breakpoints, theme values, validation limits, error messages, accessibility constants, and environment configuration — that eliminate magic numbers and duplicated strings across the codebase.

### Objectives
1. **Single source of truth** — Every magic string and magic number is named once and imported everywhere.
2. **Immutable** — All constants are `as const` frozen objects; no runtime mutation.
3. **Typed** — Every constant carries an inferred literal type; consumers get autocomplete and compile-time safety.
4. **Backward-compatible** — Existing inline values continue working; migration is incremental.
5. **Tree-shakable** — Named exports ensure dead-code elimination.
6. **Discoverable** — One `@/common/constants` barrel for all cross-cutting constants.

### Scope
- Centralized constants in `src/common/constants/` for: routes, API endpoints, storage keys, timeouts, breakpoints, HTTP status codes, environment config, application metadata, theme/UI values, validation limits, file constraints, error messages, accessibility values, animation durations, MIME types, HTTP headers, DOM element IDs, and media query strings.
- Re-export of existing constant-like values from `src/core/design-system/foundation/tokens.ts` (z-index, spacing, radii, durations, easings, opacity, density, stroke, containers)
- Barrel export (`index.ts`) for all constants
- Integration with existing `src/core/api/`, `src/core/state/`, `src/core/providers/`, and `src/modules/`
- Migration guidance for existing inline constants

**Out of scope (this prompt):**
- Business constants (module-specific values like quiz scoring thresholds, evaluation profile configs — these live in Modules)
- Backend service changes
- State management (Zustand stores)
- Build-time configuration generation (recommended enhancement)
- Runtime configuration loading (recommended enhancement)
- Feature flag management (recommended enhancement)

---

## 2. Existing Architecture Analysis

### Current Constants State

| Location | Content | Status |
|---|---|---|
| `src/common/constants/` | 6 files (index.ts, routes.ts, apiEndpoints.ts, storageKeys.ts, timeouts.ts, breakpoints.ts) | **Already created** — covers ~25% of required constants |
| `src/common/constants/index.ts` | Barrel re-exporting all 5 category files | Exists, needs updating as new files added |
| `src/core/design-system/foundation/tokens.ts` | JS token mirrors: `colors`, `space`, `radius`, `stroke`, `containers`, `duration`, `ease`, `zIndex`, `breakpoints`, `focus`, `opacity`, `density` — all `as const` | Production-ready design tokens; some overlap with constants |
| `src/core/design-system/foundation/tokens.css` | 100+ CSS custom properties across 3 themes (light, dark, hc) | Source of truth for design values |
| `src/core/types/config/` | `AppConfig` (decomposed), `EnvironmentType`, `FeatureFlags`, `FlagState` | Design artifacts — richer than runtime; NOT wired to app |
| `src/core/providers/appConfigProvider.tsx` | Runtime `AppConfig` (flat interface), `useAppConfig()` hook | Active runtime config; reads `import.meta.env` once |
| `src/core/state/persistence/namespace.ts` | `PERSIST_NAMESPACE`, `namespacedKey()`, `DEFAULT_VERSION` | **Duplicated** in `constants/storageKeys.ts` |
| `src/core/state/stores/authStore.ts` | `STORAGE_KEY` computed via `namespacedKey('auth', 1)` | Inline-store key, not importing from constants |
| `src/core/state/stores/layoutStore.ts` | `STORAGE_KEY` computed via `namespacedKey('layout', 1)` | Same pattern — inline key |
| `src/core/state/stores/themeStore.ts` | `STORAGE_KEY` computed via `namespacedKey('theme', 1)` | Same pattern — inline key |
| `src/core/api/errors.ts` | HTTP status codes as inline numeric literals (400, 401, 403, 404, 408, 409, 422, 423, 429, 502-504) | Duplicated across 3+ files |
| `src/core/api/client.ts` | `timeout: 15_000` — duplicates `API_TIMEOUT` constant | Not importing from constants |
| `src/core/api/upload.ts` | `timeoutMs = 5 * 60 * 1000` — not in timeouts.ts | Unnamed upload timeout |
| `src/core/api/download.ts` | `timeoutMs = 5 * 60 * 1000` — not in timeouts.ts | Unnamed download timeout |
| `src/core/navigation/search/recentSearches.ts` | `const KEY = 'spandan:search:recents'` — duplicates `STORAGE_KEY_SEARCH_RECENTS` | Not importing from constants |
| `src/core/state/queryClient.ts` | Inline `staleTime: 30_000`, `gcTime: 5 * 60_000`, `retry: 2`, retryDelay formula | Duplicates `QUERY_*` constants |
| `src/modules/authentication/endpoints.ts` | `AUTH_ENDPOINTS` object duplicates `apiEndpoints.ts` | Duplicate auth endpoint definitions |
| `src/common/validation/schemas/file.ts` | `DEFAULT_MAX_SIZE_MB`, `DEFAULT_ALLOWED_TYPES`, `DEFAULT_IMAGE_TYPES`, `ALLOWED_UPLOAD_EXTENSIONS` | Validation constants should live in constants |
| `src/core/utils/file/mimeTypeFromExtension.ts` | MIME type map | Centralized but not in constants; overlaps with validation allowed types |
| Various components | ARIA labels, DOM element IDs, media query strings scattered | Inline strings duplicated across 5-10 files each |

### Strengths
- **`src/common/constants/` directory already exists** with 6 well-structured files using `as const`, named exports, and a barrel. The foundation is correct — Phase 2 builds on it.
- **`as const` is the universal pattern** — every constant uses `as const`. Types are derived via `keyof typeof X` or `typeof X[number]`. This is the established convention.
- **Zero TypeScript `enum` declarations** — the architecture explicitly rejects enums. The codebase uses string literal unions everywhere.
- **Design token system is mature** — 100+ CSS custom properties in `tokens.css` mirrored as JS objects in `tokens.ts`. The z-index, spacing, radii, duration, ease, focus, opacity, density, and stroke constants are production-ready and only need re-export.
- **Route registry is centralized** — `core/routing/registry/routeRegistry.ts` is the single source for all route definitions with typed metadata.
- **Persistence key pattern is systematic** — `namespacedKey('store', version)` produces `spanden:store:v1`. Already used in all 3 persisted Zustand stores.
- **No runtime code in constants** — existing constants files are pure type+value declarations. No logic, no side effects.

### Weaknesses
1. **Constants directory is incomplete.** Only 5 categories exist (routes, API endpoints, storage keys, timeouts, breakpoints). Missing: theme, UI, validation limits, file constraints, error messages, HTTP status codes, environment config, application metadata, animation durations, MIME types, HTTP headers, DOM element IDs, accessibility values, media queries.
2. **Existing constants not consumed.** `core/api/client.ts` still hardcodes `15_000` instead of importing `API_TIMEOUT`. `core/state/queryClient.ts` still hardcodes `30_000`, `5 * 60_000`, etc. Zero migration done.
3. **Dual `namespacedKey` definitions.** `core/state/persistence/namespace.ts` defines its own `namespacedKey()`. `constants/storageKeys.ts` defines another. Different files, same logic — drift risk.
4. **Dual `AppConfig` types.** `core/providers/appConfigProvider.tsx` has a flat `AppConfig` interface. `core/types/config/appConfig.ts` has a decomposed `AppConfig` with `ApiConfig`, `AuthConfig`, `UIConfig`, etc. The decomposed type is NOT wired to the runtime provider.
5. **Dual auth endpoint definitions.** `constants/apiEndpoints.ts` has individual `AUTH_LOGIN`, `AUTH_LOGOUT`, etc. `modules/authentication/endpoints.ts` has a grouped `AUTH_ENDPOINTS` object. Two sources of truth.
6. **Dual `WORKSPACE_LANDING` definitions.** `constants/routes.ts` defines it. Two other files (`core/layout/utils/workspaces.ts`, `core/routing/guards/workspaceDetermination.ts`) have independent inline versions.
7. **Dual breakpoint definitions.** `constants/breakpoints.ts` defines pixel values. `core/design-system/foundation/tokens.ts` `breakpoints` object duplicates them. The comment in `breakpoints.ts` warns about 4 synchronization points — a clear symptom of drift risk.
8. **HTTP status codes are raw literals.** `core/api/errors.ts` maps status 400 → `'BAD_REQUEST'`, 401 → `'UNAUTHORIZED'`, etc. using inline numbers. The same numbers appear in `interceptors/response.ts` (401, 502-504) and `modules/authentication/api.ts` (401, 403). No `HTTP_STATUS` constant exists.
9. **ARIA labels and DOM element IDs scattered.** `'spandan-main-content'` appears in 10 files. `'prefers-reduced-motion: reduce'` in 5 files. `'prefers-color-scheme: dark'` in 3 files. Media query strings in 5+ files.
10. **No env var type coverage.** `vite-env.d.ts` declares 3 `VITE_*` vars. But `VITE_VERSION`, `VITE_BUILD_HASH`, and `VITE_MAINTENANCE_MODE` are used in code and NOT declared — TypeScript would allow typos.
11. **No cross-import between constants and design tokens.** The design system's `breakpoints` in `tokens.ts` duplicates `constants/breakpoints.ts`. They should be a single source.
12. **No validation constants in constants directory.** `common/validation/schemas/file.ts` defines `DEFAULT_MAX_SIZE_MB`, `DEFAULT_ALLOWED_TYPES`, `ALLOWED_UPLOAD_EXTENSIONS` — these are constant values, not logic, and belong in `constants/`.

### Compatibility Analysis

| Concern | Status |
|---|---|
| TypeScript strict + constants | ✅ `as const` produces literal types; fully compatible |
| Vite 5 + ESM + tree-shaking | ✅ Named exports tree-shake completely |
| Existing `core/utils/` | ✅ Constants are independent; no modification |
| Existing `core/design-system/` | ✅ Design tokens will be re-exported; no modification |
| Existing `common/helpers/` | ✅ Helpers may import constants; dependency direction is correct |
| Existing `common/validation/` | ✅ Validation limit constants migrate to constants; validation logic stays |
| React 18 | ✅ Constants are function-free; no React dependency |
| Zustand v4 | ✅ Store persist keys centralize the string, not the store logic |
| TanStack Query v5 | ✅ staleTime/gcTime constants replace inline values |
| Tailwind v4 CSS | ✅ Breakpoint constants mirror Tailwind's `@theme` values |
| happy-dom (test) | ✅ Constants need no DOM |

---

## 3. Relevant Backend Analysis

Constants are frontend-only infrastructure. However, several constant categories are motivated by backend contracts:

| Backend service | Frontend constant relevance |
|---|---|
| **Authentication Service** (8081) | `apiEndpoints.ts`: `AUTH_LOGIN`, `AUTH_LOGOUT`, `AUTH_REFRESH`, `AUTH_ME`. `timeouts.ts`: session expiry warning threshold. `storageKeys.ts`: token storage keys. |
| **API Platform / Gateway** (8080) | `timeouts.ts`: `API_TIMEOUT`, retry schedule. `routes.ts`: all route paths. `httpStatus.ts`: status code constants matching gateway responses. |
| **Analytics Service** (8086) | `apiEndpoints.ts`: analytics endpoints. `timeouts.ts`: query stale times for analytics data. |
| **Polling Service** (8082) | `apiEndpoints.ts`: session lifecycle endpoints. `timeouts.ts`: poll intervals. |
| **Notification Service** (8087) | `apiEndpoints.ts`: notification endpoints. `timeouts.ts`: notification stale time. |
| **Realtime Communication Service** (8090) | `timeouts.ts`: WS heartbeat, reconnect schedule. `apiEndpoints.ts`: WS topic documentation. |
| **Question Review Service** (8084) | `apiEndpoints.ts`: review queue endpoints. |
| **Response Service** (8085) | `apiEndpoints.ts`: response endpoints. `timeouts.ts`: submission timeouts. |
| **Reporting Service** (8088) | `file.ts` (constants): export MIME types, max file sizes. `timeouts.ts`: download timeout. |
| **Recording Service** (8091) | `file.ts` (constants): allowed audio/video MIME types, upload size limits. |

**Key insight:** Constants mirror backend contracts (route paths, API URL structures, validation limits) but never call backend APIs. They are pure value declarations. When the backend contract changes, the corresponding constant must be updated in lockstep.

---

## 4. Gap Analysis

### Current vs Required

| Dimension | Current | Required |
|---|---|---|
| Route constants | ✅ `routes.ts` (35+ constants, 4 helper functions) + `WORKSPACE_LANDING` map | ✅ Add `ROUTE_HOME = '/'` |
| API endpoint constants | ✅ `apiEndpoints.ts` (20+ constants/functions) | + 8 missing endpoints (admin analytics, notification unread-count, session current-question, etc.) |
| Storage key constants | ✅ `storageKeys.ts` (6 keys + helper) | Consolidate with `core/state/persistence/namespace.ts`; add scroll key |
| Timeout constants | ✅ `timeouts.ts` (20+ constants) | Add `UPLOAD_TIMEOUT`, `DOWNLOAD_TIMEOUT`, `PROFILE_STALE_TIME`, `LEADERBOARD_STALE_TIME`, `CURRENT_QUESTION_POLL_INTERVAL` |
| Breakpoint constants | ✅ `breakpoints.ts` (type, object, media, utility) | ✅ Consolidate with `tokens.ts` breakpoints |
| HTTP status codes | ❌ Inline numeric literals across 3+ files | ✅ `httpStatus.ts` with named codes |
| Environment config | ❌ Scattered `import.meta.env` reads | ✅ `env.ts` with typed accessor + missing vars |
| Application metadata | ❌ Inline in `appConfigProvider.tsx` | ✅ `app.ts` with name, version, build metadata |
| Theme constants | ❌ Duplicated in `tokens.ts` + `UserMenu.tsx` | ✅ `theme.ts` re-exporting `tokens.ts` values |
| UI/design constants | ❌ In `tokens.ts` (z-index, spacing, radii, duration, ease) | ✅ `ui.ts` re-exporting token categories |
| Validation constants | ❌ In `validation/schemas/file.ts` | ✅ `validation.ts` for shared limits |
| File constants | ❌ Scattered (MIME types in mimeTypeFromExtension.ts, limits in file.ts) | ✅ `file.ts` for MIME types, size limits, allowed extensions |
| Error constants | ❌ Inline in `errors.ts` + auth validation | ✅ `errors.ts` for default messages, fallbacks |
| Accessibility constants | ❌ Inline media queries in 5+ files | ✅ `accessibility.ts` for media query strings |
| Animation constants | ❌ Raw ms values in `motion.ts` | ✅ `animation.ts` re-exporting duration/ease tokens |
| DOM element IDs | ❌ `'spandan-main-content'` in 10 files | ✅ `dom.ts` for element IDs |
| MIME type constants | ❌ Scattered across client, upload, download, mime utils | ✅ `mime.ts` centralized |
| HTTP header constants | ❌ `'Authorization'`, `'Content-Type'` inline | ✅ `headers.ts` |
| Barrel exports | ✅ `index.ts` re-exports 5 categories | + 15+ new categories |

### Architecture Gaps
- **No unified `env.ts`.** Environment variables are read inline via `import.meta.env.VITE_*` across multiple files. The `vite-env.d.ts` declaration is incomplete. A typed `env.ts` that reads, validates, and exports all env vars would centralize access.
- **No `httpStatus.ts`.** HTTP status codes (400, 401, 403, 404, 408, 409, 422, 423, 429, 502, 503, 504) are raw numbers scattered across `core/api/errors.ts`, `interceptors/response.ts`, and `modules/authentication/api.ts`.
- **No `theme.ts`.** `ThemeMode = 'light' | 'dark' | 'system'` is defined in both `tokens.ts` and `themeStore.ts`. The tokens' `ThemeMode` includes `'hc'` which the store's version doesn't. A single source would prevent this.
- **No `accessibility.ts`.** Media query strings (`'(prefers-reduced-motion: reduce)'`, `'(prefers-color-scheme: dark)'`, `'(prefers-contrast: more)'`, `'(forced-colors: active)'`) are duplicated across 5+ files each.
- **No `dom.ts` (for element IDs).** `'spanden-main-content'` in 10 files, `'spandan-modal-title'` / `'spandan-modal-desc'` in `Modal.tsx`, `'spandan:scroll:'` prefix in 2 files.
- **No `validation.ts`.** `DEFAULT_MAX_SIZE_MB = 10`, `DEFAULT_IMAGE_MAX_SIZE_MB` (an inline `5 * MB`), `ALLOWED_UPLOAD_EXTENSIONS`, `DEFAULT_ALLOWED_TYPES`, `DEFAULT_IMAGE_TYPES` are in `validation/schemas/file.ts` — these are constant values, not validation logic.

### Maintainability Gaps
- **4-way synchronization needed for breakpoints.** The comment in `breakpoints.ts` explicitly warns: `tokens.ts`, `tokens.css`, `useResponsiveBreakpoint.ts`, and `breakpoints.ts` must all match. A single source would eliminate this.
- **2-way synchronization for storage keys.** `core/state/persistence/namespace.ts` and `constants/storageKeys.ts` define the same `namespacedKey()` utility. Changes must be mirrored.
- **Inline numbers drift silently.** `timeout: 15_000` in `client.ts` duplicates `API_TIMEOUT = 15_000` in `timeouts.ts`. If someone changes the constant, the client ignores it.

### Developer Experience Gaps
- **Discoverability.** Constants are split across `constants/` (5 files), `tokens.ts` (~20 categories), `validation/schemas/file.ts` (limits), and inline in multiple files. A developer searching for "max upload size" must check 3 places.
- **Import verbosity.** Importing a z-index value requires `import { zIndex } from '@/core/design-system/foundation/tokens'` instead of `import { Z_INDEX } from '@/common/constants'`.
- **No cross-category references.** `apiEndpoints.ts` can't reference `timeouts.ts` values (e.g., endpoint-specific timeout overrides).

### Performance Gaps
- **Constants are zero-cost.** All are `as const` primitives or frozen objects. They tree-shake completely. No lazy-loading needed.
- **Every barrel import in constants adds no runtime cost** — Vite tree-shakes unused named exports.

### Scalability Gaps
- **No category expansion pattern.** As new constant categories are needed, there's no documented pattern for adding them.
- **No versioning.** If a route path or API endpoint changes, consumers update in lockstep.

---

## 5. Engineering Decisions

### D-1 — Organization: flat file structure per category

**Decision:** Constants are organized as flat `.ts` files in `src/common/constants/`, one file per category (e.g. `routes.ts`, `timeouts.ts`, `httpStatus.ts`). Each file exports multiple named constants. The barrel `index.ts` re-exports everything.

**Reason:** Flat structure is easy to navigate. With ~20 files total, nesting adds indirection without benefit. Developers scan one directory and see all available categories.

**Rejected:** Nested subdirectories per category (over-engineering for 20 files), single monolithic `constants.ts` (unmaintainable, merge conflicts).

**Impact:** Simple; one import path per category; barrel hides file boundaries.

---

### D-2 — Naming convention: `SCREAMING_SNAKE_CASE` for values, PascalCase for types

**Decision:** 
- Value constants: `SCREAMING_SNAKE_CASE` (e.g. `ROUTE_LOGIN`, `API_TIMEOUT`, `HTTP_STATUS_UNAUTHORIZED`)
- Type aliases: PascalCase (e.g. `type Breakpoint`, `type ThemeMode`)
- Object-as-constant-group: PascalCase (e.g. `const BREAKPOINTS`, `const Z_INDEX`)

Files use `camelCase.ts` naming (e.g. `httpStatus.ts`, `storageKeys.ts`).

**Reason:** SCREAMING_SNAKE_CASE visually distinguishes constants from variables and React components. Object groups are treated as constants (all caps). Types follow PascalCase. This matches existing codebase patterns.

**Rejected:** camelCase constants (ambiguous with variables), kebab-case files (inconsistent with existing `camelCase.ts` files).

**Impact:** Instantly recognizable constants; matches existing patterns in `timeouts.ts`, `routes.ts`, etc.

---

### D-3 — Export strategy: named exports + barrel

**Decision:** Every constant is a named export with `as const`. Each category file exports its own constants. The `index.ts` barrel re-exports all named exports from all category files. Object-as-constant groups use `as const` on the entire object.

**Reason:** Named exports enable tree shaking. The barrel provides a single `import { ROUTE_LOGIN, API_TIMEOUT } from '@/common/constants'`. Auto-complete surfaces all available constants.

**Rejected:** Default exports (poor IDE auto-complete, inconsistent with codebase), per-function files (too many files), object groups without `as const` (mutable, no literal types).

**Impact:** One import; tree-shakable; discoverable.

---

### D-4 — Immutability: `as const` on every constant

**Decision:** Every exported scalar constant uses `as const`. Every exported object uses `as const` on the object literal. Runtime mutation is structurally prevented by TypeScript's `readonly` inference.

**Reason:** `as const` infers the narrowest literal type (`'/login'` instead of `string`, `15_000` instead of `number`). This enables type-safe comparisons, autocomplete in IDEs, and prevents accidental mutation. The codebase already uses this pattern universally.

**Rejected:** Bare `const` declarations (type widening loses literal types), `Object.freeze()` at runtime (`as const` is compile-time; `Object.freeze` is runtime — both used for safety).

**Impact:** Zero runtime overhead for types; compile-time safety; frozen at runtime via `as const` + optional `Object.freeze()`.

---

### D-5 — No TypeScript `enum`

**Decision:** Constant groups use `as const` objects with `keyof typeof` derived types. TypeScript `enum` is not used.

**Reason:** `as const` objects are erased at compile time (zero runtime), tree-shakable, and directly usable in type positions. Enums produce runtime objects (IIFE pattern) that cannot be tree-shaken and have inconsistent `typeof` behavior.

```ts
// Good — zero runtime cost, inferred types
export const BREAKPOINTS = { xs: 0, sm: 640 } as const;
export type Breakpoint = keyof typeof BREAKPOINTS;

// Avoid — runtime IIFE, not tree-shakable
// enum Breakpoint { XS = 0, SM = 640 }
```

**Rejected:** TypeScript `enum` (runtime overhead, inconsistent bundler behavior), `union` types without runtime values (no runtime access), string literal unions only (no value mapping).

**Impact:** Consistent with the existing codebase (zero enums found); tree-shakable; type-safe.

---

### D-6 — Dependency rules: constants → nothing

**Decision:** Constants files import from NOTHING — no `@/core/`, no `@/common/`, no third-party packages. Constants are leaf nodes in the dependency graph.

**Exception:** Some constants files may need to import types from `@/core/types/` (e.g., `routes.ts` imports `SpandanRole` from `@/common/permissions/models` for `WORKSPACE_LANDING`). This is acceptable because types are erased at compile time.

**Reason:** Constants must be importable from anywhere in the application — `core/`, `common/`, `modules/`, tests, config files. Any dependency would create a circular risk or force a specific import order.

**Rejected:** Allowing imports from `core/utils/` (creates dependency chain), allowing imports from modules (circular risk).

**Impact:** Constants are the bottom of the dependency graph; importable everywhere.

---

### D-7 — Re-export vs re-implement (design tokens)

**Decision:** Design token constants already defined in `src/core/design-system/foundation/tokens.ts` (z-index, spacing, radii, durations, easings, focus, opacity, density, stroke, containers) are re-exported from `src/common/constants/ui.ts` with a `TOKEN_` prefix. They are NOT re-implemented.

Similarly, `tokens.ts`'s `breakpoints` object is replaced by importing from `constants/breakpoints.ts` (single source). The design token file would re-export from constants instead of defining its own.

**Reason:** Avoids duplication. Design tokens are the source of truth for their categories; constants is a convenience layer. The direction is: `tokens.ts` may import from `constants/` for shared values (breakpoints), and `constants/` re-exports from `tokens.ts` for design-only values (z-index, spacing).

**Rejected:** Duplicate all design token values in constants (drift risk), don't expose design tokens from constants (forces deep import).

**Impact:** Single source of truth for breakpoints; re-export for design tokens; no drift.

---

### D-8 — Re-export vs re-implement (persistence namespace)

**Decision:** The `namespacedKey()` function in `core/state/persistence/namespace.ts` is the canonical implementation. The `namespacedKey()` in `constants/storageKeys.ts` is removed. `constants/storageKeys.ts` imports `namespacedKey` from the persistence module and uses it to compute storage key constants.

**Reason:** The persistence module owns the namespace logic — it's a runtime function with business meaning (namespacing, versioning). Constants owns the key names (which keys exist). Separation: constants says "we have an auth key and a layout key"; persistence says "here's how to format them."

**Rejected:** Duplicate `namespacedKey()` in both files (drift), move `namespacedKey()` into constants only (persistence module loses its identity function).

**Impact:** One `namespacedKey()`; constants consume it; storage keys are a single source.

---

### D-9 — Re-export vs re-implement (env vars)

**Decision:** A new `constants/env.ts` file provides typed constant accessors for all `import.meta.env.VITE_*` variables. It reads env vars once at module load, validates required vars, and exports typed constants. The `vite-env.d.ts` file is updated to declare all used env vars.

`AppConfigProvider` in `core/providers/` continues to exist as a React context wrapper, but its default values come from `constants/env.ts` instead of inline `import.meta.env` reads.

**Reason:** Centralizes env var reads in one place for validation and typed access. The React provider is kept for runtime injection (test overrides, SSR hydration), but the default values are driven by constants.

**Rejected:** Remove `AppConfigProvider` entirely (loses test injection capability), keep env reads scattered (no single source).

**Impact:** One typed access point for env vars; `AppConfigProvider` becomes a thin wrapper.

---

### D-10 — HTTP status codes as named constants

**Decision:** A new `constants/httpStatus.ts` file exports named constants for every HTTP status code used in the application:

```ts
export const HTTP_STATUS_OK = 200 as const;
export const HTTP_STATUS_BAD_REQUEST = 400 as const;
export const HTTP_STATUS_UNAUTHORIZED = 401 as const;
// etc.
```

Additionally, an object `RETRYABLE_5XX` is exported as `ReadonlySet<number>` for the retry logic in `interceptors/response.ts`.

**Reason:** Status codes are currently raw numbers in 3+ files. A named constant eliminates the "what does 401 mean?" cognitive load and prevents typos.

**Rejected:** Only inline numbers (no readability benefit), a single `HTTP_STATUS` object with numeric values (requires `typeof HTTP_STATUS[keyof typeof HTTP_STATUS]` for error mapping).

**Impact:** Readable, self-documenting status codes; no more inline magic numbers.

---

### D-11 — Validation constants as a single source

**Decision:** A new `constants/validation.ts` file centralizes all shared validation limits currently scattered across `validation/schemas/file.ts` and component code:

```ts
export const DEFAULT_MAX_SIZE_MB = 10 as const;
export const IMAGE_MAX_SIZE_MB = 5 as const;
export const DEFAULT_ALLOWED_TYPES = [...] as const;
export const ALLOWED_UPLOAD_EXTENSIONS = [...] as const;
export const DEFAULT_IMAGE_TYPES = [...] as const;
export const SEARCH_RECENTS_LIMIT = 10 as const;  // moved from storageKeys.ts
export const OTP_CODE_LENGTH = 6 as const;
export const PASSWORD_MIN_LENGTH = 8 as const;
export const PASSWORD_MAX_LENGTH = 100 as const;
```

The validation layer (`common/validation/schemas/file.ts`) imports from `constants/validation.ts` instead of defining these inline.

**Reason:** Validation limits are constant values, not validation logic. They belong in the constants layer. The validation layer composes them into Zod schemas.

**Rejected:** Keep limits in validation schemas (mixes constant values with logic), duplicate limits in both constants and validation (drift).

**Impact:** Single source of truth for validation limits; validation logic stays in validation layer.

---

### D-12 — Error message constants

**Decision:** A new `constants/errors.ts` file exports user-facing error message templates and fallback messages:

```ts
export const ERROR_NETWORK = "Can't reach the server. Check your connection and try again." as const;
export const ERROR_UNAUTHORIZED = 'Email or password is incorrect.' as const;
export const ERROR_FORBIDDEN = "You don't have access to this resource." as const;
export const ERROR_NOT_FOUND = "We couldn't find what you were looking for." as const;
export const ERROR_GENERIC = 'Something went wrong. Please try again.' as const;
```

These replace the inline strings in `core/api/errors.ts`'s `apiErrorMessage()` function.

**Reason:** Error message strings are duplicated across `errors.ts`, `validation/messages.ts`, and component-level fallbacks. Centralizing them enables consistent messaging and future i18n.

**Rejected:** Keep inline in `errors.ts` (duplication risk), only extract validation messages (only half the problem).

**Impact:** Consistent error messages; i18n-ready.

---

### D-13 — Accessibility constants

**Decision:** A new `constants/accessibility.ts` file exports all accessibility-related constants:

```ts
export const MEDIA_QUERY_REDUCED_MOTION = '(prefers-reduced-motion: reduce)' as const;
export const MEDIA_QUERY_DARK_MODE = '(prefers-color-scheme: dark)' as const;
export const MEDIA_QUERY_HIGH_CONTRAST = '(forced-colors: active)' as const;
export const MEDIA_QUERY_CONTRAST_MORE = '(prefers-contrast: more)' as const;
export const MEDIA_QUERY_CONTRAST_LESS = '(prefers-contrast: less)' as const;
export const FOCUS_VISIBLE_TIMEOUT = 100 as const;
export const SCREEN_READER_ANNOUNCE_DELAY = 500 as const;
```

These replace inline strings currently in `core/utils/accessibility/`, `core/state/stores/a11yStore.ts`, `common/helpers/ui.ts`, `core/design-system/foundation/useReducedMotion.ts`, `core/design-system/data-display/hooks/useRealtimeNumber.ts`, and `useCountUp.ts`.

**Reason:** Media query strings are the most-duplicated constant pattern (5+ occurrences each). A single constant eliminates drift risk.

**Rejected:** Keep inline (duplication accepted — not acceptable for 5+ copies).

**Impact:** One source for media query strings; update once if spec changes.

---

### D-14 — DOM element ID constants

**Decision:** A new `constants/dom.ts` file exports constants for every DOM element ID used across the application:

```ts
export const MAIN_CONTENT_ID = 'spandan-main-content' as const;
export const MODAL_TITLE_ID = 'spandan-modal-title' as const;
export const MODAL_DESC_ID = 'spandan-modal-desc' as const;
export const SKIP_LINK_ID = 'spandan-skip-link' as const;
export const SCROLL_KEY_PREFIX = 'spandan:scroll:' as const;
```

These replace the inline `'spandan-main-content'` in 10 files and `'spandan:scroll:'` in 2 files.

**Reason:** DOM element IDs are cross-cutting identifiers. A typo in one file breaks hard navigation for screen reader users. Centralization prevents typos and enables renaming.

**Rejected:** Keep inline (risk of typo in 1 of 10 files).

**Impact:** One source for every DOM ID; renaming is a single edit.

---

### D-15 — MIME type and HTTP header constants

**Decision:** New files `constants/mime.ts` and `constants/headers.ts` centralize HTTP-related string constants:

```ts
// mime.ts
export const MIME_JSON = 'application/json' as const;
export const MIME_MULTIPART = 'multipart/form-data' as const;
export const MIME_OCTET_STREAM = 'application/octet-stream' as const;
export const MIME_CSV = 'text/csv' as const;
export const MIME_PDF = 'application/pdf' as const;

// headers.ts
export const HEADER_AUTHORIZATION = 'Authorization' as const;
export const HEADER_CONTENT_TYPE = 'Content-Type' as const;
export const HEADER_RETRY_AFTER = 'retry-after' as const;
export const AUTH_SCHEME_BEARER = 'Bearer' as const;
```

These replace inline strings in `client.ts`, `upload.ts`, `download.ts`, `mimeTypeFromExtension.ts`, and `interceptors/request.ts`.

**Reason:** Header names and MIME types are cross-cutting constants. The `Authorization: Bearer` pattern is duplicated in request and WebSocket code (2+ occurrences each).

**Rejected:** Keep inline (minor duplication, but security-critical — a typo in `Authorization` breaks auth).

**Impact:** One source; typo-proof.

---

### D-16 — Animation/transition constants

**Decision:** A new `constants/animation.ts` file re-exports animation-related constants from design tokens and adds named presets:

```ts
export const DURATION_INSTANT = 0 as const;
export const DURATION_FAST = 100 as const;
export const DURATION_BASE = 150 as const;
export const DURATION_SLOW = 250 as const;
export const DURATION_SLOWER = 400 as const;

export const EASE_STANDARD = 'cubic-bezier(0.4, 0, 0.2, 1)' as const;
export const EASE_EMPHASIZED = 'cubic-bezier(0.16, 1, 0.3, 1)' as const;
```

These duplicate the values in `tokens.ts`'s `duration` and `ease` objects. The design token file will be updated to import these constants instead of defining its own.

**Reason:** Animation durations are cross-cutting — they appear in design tokens, component motion presets, and route transition config. A single source prevents the 5-value lists from drifting.

**Rejected:** Only in design tokens (forces deep import from `core/design-system/foundation/`).

**Impact:** One source; design tokens and component code both use it.

---

### D-17 — Application metadata constants

**Decision:** A new `constants/app.ts` file exports application-level metadata:

```ts
export const APP_NAME = 'Spandan' as const;
export const APP_VERSION = '__APP_VERSION__' as const; // replaced by Vite define
export const APP_ENV = '__APP_ENV__' as const;
export const APP_BUILD_HASH: string | undefined = '__BUILD_HASH__' as const;
export const APP_DEFAULT_LOCALE = 'en' as const;
```

These values come from `import.meta.env` via Vite's `define` replacement at build time. The `env.ts` file provides the runtime accessor; `app.ts` provides the fallback constants.

**Reason:** Application name, version, and environment are single-value constants used in display (title, footer) and logic (dev-only features).

**Rejected:** Only in `AppConfigProvider` context (forces React dependency for non-component code), only in `import.meta.env` (not mockable in tests).

**Impact:** Accessible from anywhere; no React dependency.

---

### D-18 — Theme constants

**Decision:** A new `constants/theme.ts` file exports theme-mode types and constants:

```ts
export const THEME_LIGHT = 'light' as const;
export const THEME_DARK = 'dark' as const;
export const THEME_SYSTEM = 'system' as const;
export const THEME_HIGH_CONTRAST = 'hc' as const;
export type ThemeMode = typeof THEME_LIGHT | typeof THEME_DARK | typeof THEME_SYSTEM | typeof THEME_HIGH_CONTRAST;
export const THEME_MODES = [THEME_LIGHT, THEME_DARK, THEME_SYSTEM, THEME_HIGH_CONTRAST] as const;
```

Also re-exports `colors`, `opacity`, `focus`, `density` from `tokens.ts` as convenience aliases.

**Reason:** `ThemeMode` is currently defined in two places (`tokens.ts` includes `'hc'`, `themeStore.ts` excludes it). A single constant source eliminates this drift.

**Rejected:** Keep dual definitions (already causing drift), merge all theme values into constants (design tokens already own them).

**Impact:** One `ThemeMode` type; design tokens still own color/spacing values; constants re-export them.

---

### D-19 — Barrel organization: category groups in comments

**Decision:** The `index.ts` barrel is organized by category groups with clear section comments. Each group has its own `export { ... } from './file'` block. New categories append a new block.

**Reason:** Readable barrel. Each category is self-contained. Adding a new category is a 4-line addition (comment + export block).

**Rejected:** Single giant re-export (hard to parse), wildcard re-exports (exports everything including internal helpers).

**Impact:** Self-documenting barrel; easy to add categories.

---

### D-20 — Testing strategy: smoke tests for value correctness

**Decision:** Every constant file gets a smoke test verifying:
1. All exported values are `as const` / frozen (runtime immutability)
2. Known values match expected defaults (e.g., `API_TIMEOUT === 15_000`)
3. Derived types compile correctly (e.g., `type Breakpoint = keyof typeof BREAKPOINTS`)
4. No accidental `undefined` values
5. Route helpers return correct URL patterns

**Reason:** Constants have no logic but are the foundation of the application. An accidental value change breaks every consumer. Smoke tests catch regressions at commit time.

**Rejected:** No tests (risk of undetected value changes), full coverage tests (overkill for simple values).

**Impact:** Value integrity; low test maintenance.

---

### D-21 — Cross-reference between constants and design tokens

**Decision:** The single source for breakpoint values is `constants/breakpoints.ts`. The design token file `tokens.ts` imports from constants for its `breakpoints` export. Similarly, `constants/animation.ts` is the single source for duration/ease values, and `tokens.ts` imports from it.

**Reason:** Breakpoints are currently defined in 4 places with a synchronization warning comment. A single source eliminates the drift risk.

**Rejected:** Keep breakpoints in design tokens (constants layer re-exports) — still two sources, one must import from the other. The direction is: `tokens.ts` (design infra) imports from `constants/` (shared infra) for shared values. Design-only values (z-index, spacing) stay in tokens and are re-exported by constants.

**Impact:** One import chain: `constants/breakpoints.ts ← tokens.ts ← tokens.css` (compile-time). Design tokens reference shared values from constants.

---

### D-22 — Migration strategy: additive first, then consume

**Decision:** Phase 2 creates all missing constant files (additive, no existing file modified). A separate migration step (Phase 3 or follow-up) updates consumers to import from constants instead of using inline values.

**Reason:** Additive changes have zero risk. Modifying consumers is mechanical but touches many files. Separating creation from migration enables modular rollout.

**Rejected:** Create + migrate in one phase (too many file changes, risk of breakage), never migrate existing inline values (perpetuates duplication).

**Impact:** Safe creation; mechanical migration; git history is clean.

---

### D-23 — File-specific constants embedded with API endpoints

**Decision:** File-related constants (MIME types, max file sizes, upload limits) that are specific to a single API endpoint or upload context live in the corresponding constants file (e.g., `UPLOAD_MAX_SIZE_MB` in `file.ts` alongside `UPLOAD` endpoint). General MIME types (not endpoint-specific) live in `mime.ts`.

**Reason:** A developer working on file upload should find related constants (endpoint, max size, allowed types) in one place. Scattering across `apiEndpoints.ts`, `validation.ts`, and `file.ts` creates context-switching.

**Rejected:** All file constants in `validation.ts` (mixes endpoint context with validation), all in `apiEndpoints.ts` (mixes value limits with URL paths).

**Impact:** Co-located file constants; easier to audit upload-related values.

---

## 6. Proposed Constants Architecture

### 6.1 Folder Organization

```
src/common/constants/
├── context.md               this file
├── index.ts                 barrel — re-exports all constants (EXISTS, will be extended)
├── routes.ts                route paths + dynamic helpers (EXISTS)
├── apiEndpoints.ts          REST API paths + STOMP topic docs (EXISTS)
├── storageKeys.ts           localStorage keys + namespacedKey helper (EXISTS, needs consolidation)
├── timeouts.ts              timing/retry/heartbeat constants (EXISTS)
├── breakpoints.ts           responsive breakpoints + media queries (EXISTS)
├── app.ts                   application metadata (name, version, env, build)
├── env.ts                   typed environment variable accessor
├── httpStatus.ts            HTTP status code named constants
├── theme.ts                 theme modes + design token re-exports
├── ui.ts                    design token re-exports (z-index, spacing, radii, etc.)
├── validation.ts            shared validation limits
├── file.ts                  MIME types, file size limits, upload extensions
├── errors.ts                user-facing error message templates
├── accessibility.ts         media query strings, focus/announce timings
├── dom.ts                   DOM element IDs
├── mime.ts                  MIME type constants (non-file-specific)
├── headers.ts               HTTP header name constants
├── animation.ts             duration/ease constants + presets
└── __tests__/
    ├── routes.test.ts
    ├── apiEndpoints.test.ts
    ├── storageKeys.test.ts
    ├── timeouts.test.ts
    ├── breakpoints.test.ts
    ├── app.test.ts
    ├── env.test.ts
    ├── httpStatus.test.ts
    ├── theme.test.ts
    ├── ui.test.ts
    ├── validation.test.ts
    ├── file.test.ts
    ├── errors.test.ts
    ├── accessibility.test.ts
    ├── dom.test.ts
    ├── mime.test.ts
    ├── headers.test.ts
    └── animation.test.ts
```

### 6.2 File Responsibilities

| File | Type | Key Exports |
|---|---|---|
| `routes.ts` | Re-export + constants | 35+ `ROUTE_*` strings, 4 dynamic helpers, `WORKSPACE_LANDING` map |
| `apiEndpoints.ts` | Constants | 20+ endpoint strings/functions grouped by service |
| `storageKeys.ts` | Constants | `PERSIST_NAMESPACE`, `STORAGE_KEY_*` keys, `namespacedKey()` (imports from persistence) |
| `timeouts.ts` | Constants | 20+ timing constants (API, Query, WS, session, UI) |
| `breakpoints.ts` | Constants + type | `Breakpoint` type, `BREAKPOINTS` object, `BREAKPOINT_MEDIA`, `getBreakpoint()` |
| `app.ts` | Constants | `APP_NAME`, `APP_VERSION`, `APP_ENV`, `APP_BUILD_HASH`, `APP_DEFAULT_LOCALE` |
| `env.ts` | Constants + accessor | Typed `getEnv()` accessor for `VITE_API_BASE`, `VITE_VERSION`, etc. |
| `httpStatus.ts` | Constants | `HTTP_STATUS_OK`, `HTTP_STATUS_UNAUTHORIZED`, `RETRYABLE_5XX` set |
| `theme.ts` | Constants + re-export | `THEME_LIGHT/DARK/SYSTEM/HC`, `ThemeMode` type, re-export `colors`, `opacity` etc. |
| `ui.ts` | Re-export | Re-export `zIndex`, `space`, `radius`, `containers`, `focus`, `opacity`, `density`, `stroke` from tokens |
| `validation.ts` | Constants | `DEFAULT_MAX_SIZE_MB`, `PASSWORD_MIN_LENGTH`, `OTP_CODE_LENGTH`, etc. |
| `file.ts` | Constants | `UPLOAD`, `downloadFile` (from apiEndpoints), `UPLOAD_MAX_SIZE_MB`, file limits |
| `errors.ts` | Constants | `ERROR_NETWORK`, `ERROR_UNAUTHORIZED`, `ERROR_GENERIC`, etc. |
| `accessibility.ts` | Constants | `MEDIA_QUERY_REDUCED_MOTION`, `FOCUS_VISIBLE_TIMEOUT`, etc. |
| `dom.ts` | Constants | `MAIN_CONTENT_ID`, `MODAL_TITLE_ID`, `SCROLL_KEY_PREFIX`, etc. |
| `mime.ts` | Constants | `MIME_JSON`, `MIME_MULTIPART`, `MIME_OCTET_STREAM`, etc. |
| `headers.ts` | Constants | `HEADER_AUTHORIZATION`, `HEADER_CONTENT_TYPE`, `AUTH_SCHEME_BEARER` |
| `animation.ts` | Constants | `DURATION_FAST`, `DURATION_SLOW`, `EASE_STANDARD`, `EASE_EMPHASIZED` |

### 6.3 Dependency Graph

```
src/modules/*/             (import from @/common/constants)
src/core/*/                (import from @/common/constants)
src/common/helpers/        (import from @/common/constants)
src/common/validation/     (import from @/common/constants)
      │
      ▼
src/common/constants/      (import from nothing except @/core/types/* for type-only)
      │
      ▼
src/core/types/            (type-only — erased at compile time)
      │
      ▼
(nothing — leaf nodes)
```

### 6.4 Responsibility Boundaries

| Concern | Owner | Source of Truth |
|---|---|---|
| Route paths | `constants/routes.ts` | Route registry paths |
| API endpoints | `constants/apiEndpoints.ts` | Backend service contracts |
| Storage keys | `constants/storageKeys.ts` + `persistence/namespace.ts` | Zustand persist config |
| Timeouts / timing | `constants/timeouts.ts` | Backend SLA, UX decisions |
| Breakpoints | `constants/breakpoints.ts` | Tailwind v4 tokens |
| HTTP status codes | `constants/httpStatus.ts` | HTTP spec |
| Environment vars | `constants/env.ts` + `vite-env.d.ts` | Build config |
| Application metadata | `constants/app.ts` | Build config |
| Theme modes | `constants/theme.ts` | Design tokens |
| Design token JS mirrors | `tokens.ts` (implementation); `constants/ui.ts` + `constants/theme.ts` (re-export) | CSS custom properties |
| Validation limits | `constants/validation.ts` | Backend validation annotations |
| File upload limits | `constants/file.ts` | Recording Service constraints |
| Error messages | `constants/errors.ts` | UX copy |
| Accessibility strings | `constants/accessibility.ts` | WCAG spec / user testing |
| DOM element IDs | `constants/dom.ts` | Component structure |
| MIME types | `constants/mime.ts` | HTTP spec / browser APIs |
| HTTP headers | `constants/headers.ts` | HTTP spec |
| Animation durations | `constants/animation.ts` | Design tokens |
| Z-index layers | `tokens.ts` (implementation); `constants/ui.ts` (re-export) | CSS custom properties |

---

## 7. Implementation Plan

### Order of implementation

1. **Phase 2.1 — Consolidate existing files:** Update `storageKeys.ts` to import `namespacedKey` from `core/state/persistence/namespace.ts` instead of redefining it. Add missing routes and API endpoints to existing files.
2. **Phase 2.2 — `httpStatus.ts`:** Create with all HTTP status code named constants + `RETRYABLE_5XX` set.
3. **Phase 2.3 — `validation.ts`:** Create with shared validation limits; update `validation/schemas/file.ts` to import from constants.
4. **Phase 2.4 — `errors.ts`:** Create with error message templates.
5. **Phase 2.5 — `accessibility.ts`:** Create with media query strings and accessibility timings.
6. **Phase 2.6 — `dom.ts`:** Create with DOM element ID constants.
7. **Phase 2.7 — `mime.ts` + `headers.ts`:** Create with MIME type and HTTP header constants.
8. **Phase 2.8 — `animation.ts`:** Create with duration/ease constants; update `tokens.ts` to import from constants.
9. **Phase 2.9 — `theme.ts`:** Create with theme mode constants; re-export design token categories.
10. **Phase 2.10 — `ui.ts`:** Create as re-export barrel for design token categories (z-index, spacing, radii, etc.).
11. **Phase 2.11 — `app.ts`:** Create with application metadata constants.
12. **Phase 2.12 — `env.ts`:** Create with typed environment variable accessor; update `vite-env.d.ts`.
13. **Phase 2.13 — `file.ts`:** Add file-specific constants (upload size, download limits) to existing or new file.
14. **Phase 2.14 — Update barrel `index.ts`:** Add all new export blocks.
15. **Phase 2.15 — Design token cross-reference:** Update `tokens.ts` to import `breakpoints` from `constants/breakpoints.ts` and durations from `constants/animation.ts`.
16. **Phase 2.16 — Smoke tests:** Write tests for all new constant files.
17. **Phase 2.17 — Typecheck + lint:** Verify zero errors.

### Files to create (12 new)

```
src/common/constants/httpStatus.ts
src/common/constants/validation.ts
src/common/constants/errors.ts
src/common/constants/accessibility.ts
src/common/constants/dom.ts
src/common/constants/mime.ts
src/common/constants/headers.ts
src/common/constants/animation.ts
src/common/constants/theme.ts
src/common/constants/ui.ts
src/common/constants/app.ts
src/common/constants/env.ts
```

### Files to modify (7 existing)

| File | Change |
|---|---|
| `src/common/constants/storageKeys.ts` | Import `namespacedKey` from `core/state/persistence/namespace.ts`; remove redefined helper |
| `src/common/constants/routes.ts` | Add `ROUTE_HOME = '/'` |
| `src/common/constants/apiEndpoints.ts` | Add missing endpoints (admin analytics, notification unread-count, etc.) |
| `src/common/constants/index.ts` | Add export blocks for all 12 new files |
| `src/core/design-system/foundation/tokens.ts` | Import breakpoints from `constants/breakpoints.ts`; import durations from `constants/animation.ts` |
| `src/core/state/persistence/namespace.ts` | Ensure `namespacedKey` is the canonical implementation; export for constants to use |
| `src/vite-env.d.ts` | Add `VITE_VERSION`, `VITE_BUILD_HASH`, `VITE_MAINTENANCE_MODE` to `ImportMetaEnv` |

### Files to remove

None. This is an additive architecture with refactoring of existing files.

### Dependencies

None. All constants use only:
- Native JavaScript types (string, number, boolean, ReadonlySet)
- `as const` for literal inference
- Cross-imports from `core/state/persistence/namespace.ts` (already exists)
- Cross-imports from `core/design-system/foundation/tokens.ts` (already exists)
- Type-only imports from `@/common/permissions/models` (for `SpandanRole` — already established)

No new npm packages.

### Integration Points

1. **`src/core/api/errors.ts`** — `/common/constants/errors.ts` provides message strings; `/common/constants/httpStatus.ts` provides status codes.
2. **`src/core/api/client.ts`** — imports `API_TIMEOUT` from `constants/timeouts.ts`, `MIME_JSON` from `constants/mime.ts`.
3. **`src/core/api/upload.ts`** — imports upload timeout from `constants/timeouts.ts`, MIME types from `constants/mime.ts`.
4. **`src/core/api/download.ts`** — imports download timeout from `constants/timeouts.ts`.
5. **`src/core/api/interceptors/request.ts`** — imports `HEADER_AUTHORIZATION`, `AUTH_SCHEME_BEARER` from `constants/headers.ts`.
6. **`src/core/api/interceptors/response.ts`** — imports `RETRYABLE_5XX` from `constants/httpStatus.ts`.
7. **`src/core/state/queryClient.ts`** — imports `QUERY_STALE_TIME`, `QUERY_GC_TIME`, `REST_MAX_RETRIES`, `QUERY_RETRY_MAX_DELAY` from `constants/timeouts.ts`.
8. **`src/core/state/stores/authStore.ts`** — imports `STORAGE_KEY_AUTH` from `constants/storageKeys.ts`.
9. **`src/core/state/stores/layoutStore.ts`** — imports `STORAGE_KEY_LAYOUT` from `constants/storageKeys.ts`.
10. **`src/core/state/stores/themeStore.ts`** — imports `STORAGE_KEY_THEME` from `constants/storageKeys.ts`, `THEME_*` from `constants/theme.ts`.
11. **`src/core/providers/appConfigProvider.tsx`** — imports default config from `constants/app.ts` and `constants/env.ts`.
12. **`src/core/design-system/foundation/tokens.ts`** — imports `BREAKPOINTS` from `constants/breakpoints.ts`.
13. **`src/core/navigation/search/recentSearches.ts`** — imports `STORAGE_KEY_SEARCH_RECENTS` from `constants/storageKeys.ts`.
14. **`src/common/validation/schemas/file.ts`** — imports validation limits from `constants/validation.ts`.
15. **`src/modules/authentication/endpoints.ts`** — imports from `constants/apiEndpoints.ts` instead of redefining.
16. **`src/core/layout/utils/workspaces.ts`** — imports `WORKSPACE_LANDING` from `constants/routes.ts`.
17. **`src/core/routing/guards/workspaceDetermination.ts`** — imports `WORKSPACE_LANDING` from `constants/routes.ts`.
18. **`src/core/utils/file/mimeTypeFromExtension.ts`** — imports MIME types from `constants/mime.ts`.
19. **`src/core/utils/accessibility/`** — imports media query strings from `constants/accessibility.ts`.
20. **`src/core/state/stores/a11yStore.ts`** — imports media query strings from `constants/accessibility.ts`.
21. **`src/common/helpers/ui.ts`** — imports media query strings from `constants/accessibility.ts`.

---

## 8. Backend Compatibility Strategy

Constants are frontend-only value declarations. No backend contracts are modified or affected.

| Backend service | Constants impact |
|---|---|
| **Authentication Service** | `apiEndpoints.ts` mirrors `/api/v1/auth/*` paths. `validation.ts` mirrors password length constraints. `timeouts.ts` mirrors session timeout. |
| **API Platform / Gateway** | `apiEndpoints.ts` mirrors all `/api/v1/**` paths. `httpStatus.ts` mirrors gateway status codes. `timeouts.ts` mirrors gateway retry/429 headers. |
| **Analytics Service** | `apiEndpoints.ts` mirrors `/v1/analytics/*` paths. `timeouts.ts` defines stale times for analytics data. |
| **Polling Service** | `apiEndpoints.ts` mirrors `/v1/sessions/*` paths. `timeouts.ts` defines poll intervals. |
| **Notification Service** | `apiEndpoints.ts` mirrors `/v1/notifications/*` paths. |
| **Realtime Communication Service** | `timeouts.ts` defines WS heartbeat and reconnect schedule. |
| **Question Review Service** | `apiEndpoints.ts` mirrors `/v1/questions/*`, `/v1/reviews/*` paths. |
| **Response Service** | `apiEndpoints.ts` mirrors response submission paths. |
| **Reporting Service** | `timeouts.ts` defines download timeout. `file.ts` defines export MIME types. |
| **Recording Service** | `file.ts` defines upload MIME types and size limits. |
| **Transcript Service** | No constant impact (READ-only). |

**No backend contract is modified.** If a backend endpoint path changes, the corresponding constant in `apiEndpoints.ts` must be updated in lockstep.

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| **Existing constants drift from consumers** — constants file and consumers go out of sync | Migration is explicit (Phase 3); consumers updated one by one; no automated bulk rename |
| **`namespacedKey` dual source** — two definitions continue to exist | Phase 2.1 explicitly consolidates; `constants/storageKeys.ts` imports from persistence namespace |
| **Design token synchronization** — 4-way breakpoint duplication remains if migration skipped | Phase 2.15 changes `tokens.ts` to import from `constants/breakpoints.ts` |
| **Empty env var at runtime** — `VITE_*` missing in production build | `env.ts` provides typed accessor with fallback + optional validation at boot |
| **TypeScript literal widening** — `as const` omitted on one constant | ESLint rule `@typescript-eslint/prefer-as-const` catches omissions; code review |
| **Circular import** — constants importing from a module that imports from constants | Constants import from nothing (except type-only from `core/types/`); impossible by design |
| **Bundle bloat** — 12 new files increases bundle | All constants are primitives / frozen objects; total estimated < 2KB gzipped; tree-shaken |
| **Developer ignores constants barrel** — continues using inline values | Documented convention; ESLint `no-restricted-imports` rule in future iteration |

---

## 10. Future Improvements

- **ESLint rule `no-restricted-imports`** — enforce `module/*` code imports from `@/common/constants` for known categories (route paths, API endpoints, storage keys, timeouts).
- **Auto-generated constants from OpenAPI spec** — generate `apiEndpoints.ts` and DTO types from backend OpenAPI spec at build time.
- **Build-time env validation** — `env.ts` validates that required `VITE_*` vars are present at build time (CI step).
- **Feature flag constants** — once feature flags are implemented, flag keys live in `constants/featureFlags.ts`.
- **Shared package** — if a monorepo is introduced, `constants/` becomes a shared package used by both frontend and documentation generators.

---

## 11. Recommended Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

| ID | Title | Problem | Recommendation | Benefits | Trade-offs | Impact |
|---|---|---|---|---|---|---|
| **RE-CONST-1** | ESLint restricted imports rule | Module code imports route strings and API paths directly instead of from constants | Add `no-restricted-imports` rule blocking `'/login'`, `'/api/v1/'` string literals in module code | Enforces convention; no drift | ESLint config change; migration needed for existing code | High |
| **RE-CONST-2** | Build-time configuration generation | `env.ts` reads `import.meta.env` which is runtime — hidden errors if var is missing | Vite `define` block replaces `__APP_VERSION__` at build time; CI validates presence for `VITE_*` vars | Catch missing env vars at build time | Build config change | Medium |
| **RE-CONST-3** | Runtime configuration loading | Some config values (API base URL, feature flags) are dynamic per deployment | `env.ts` reads a `/config.json` at app boot for deploy-time overrides | Runtime config without rebuild | Async boot; cache strategy | Medium |
| **RE-CONST-4** | Feature flag constants | Feature flag keys are scattered | Centralize flag keys in `constants/featureFlags.ts`; `AppConfig.featureFlags` uses typed keys | Type-safe flag access | Requires feature flag runtime first | Medium |
| **RE-CONST-5** | Auto-generated `apiEndpoints.ts` from OpenAPI | Manual endpoint definitions drift from backend | `openapi-typescript` codegen at build time generates `apiEndpoints.ts` | Zero drift | Build-time dep; backend must serve accurate spec | High |
| **RE-CONST-6** | i18n-ready error messages | Error messages in `errors.ts` are hardcoded English | Wrap messages in `t()` call (i18next / `useTranslate`) | Localization-ready | Dependency on i18n lib | Low |
| **RE-CONST-7** | Constants visualizer dashboard | No overview of all constants and their consumers | Dev-only React page that lists all constants with file locations and consumer count | Discoverability | Build tooling | Low |
| **RE-CONST-8** | Constant deprecation lifecycle | Renaming a constant breaks consumers silently | `@deprecated` JSDoc tag + `console.warn` for deprecated constants accessed via barrel | Safe renaming | Runtime check | Low |

---

## 12. Validation Checklist

- ✓ Frontend architecture respected (`common/constants/` under `src/common/`)
- ✓ Folder structure respected (flat file structure, no reorganization of existing directories)
- ✓ Constants remain feature agnostic (no business rules in shared constants)
- ✓ No business logic introduced (quiz scoring, evaluation profiles, etc. not in this layer)
- ✓ Backend compatibility preserved (constants mirror backend contracts but never call backend)
- ✓ Immutable constant architecture maintained (`as const` on every value)
- ✓ Security considered (no tokens, no secrets, `Authorization` header name is a constant but token value is from store)
- ✓ Performance considered (tree-shaking, pure value declarations, no runtime overhead)
- ✓ Accessibility considered (media query strings, DOM element IDs, focus timings centralized)
- ✓ No duplicate constants (namespacedKey consolidated, WORKSPACE_LANDING consolidated, breakpoints consolidated)
- ✓ No architectural violations (constants import nothing; module code imports from constants)
- ✓ Barrel exports established (`@/common/constants` for all cross-cutting constants)
- ✓ Zero new dependencies (all values use native JS + `as const`)
- ✓ Design token cross-reference established (constants re-export tokens; tokens import shared values from constants)

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
