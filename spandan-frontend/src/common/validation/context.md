# Spandan Frontend — Validation Architecture (Context)

> Phase 1 deliverable — Architecture analysis, engineering decisions, and implementation plan.
> Phase 2 will produce the production-ready code based on this document.

---

## 1. Overview

### Purpose
Produce the engineering implementation plan for the **Frontend Validation Architecture** of the Spandan platform. The Validation Architecture is the shared platform infrastructure that provides reusable, composable, type-safe validation across the entire application. It must remain completely feature agnostic — business validation belongs inside Modules.

### Objectives
1. **Reusable** — one schema defined once, used everywhere.
2. **Composable** — schemas compose via intersection, union, refinement; never duplicated.
3. **Type-safe** — inferred TypeScript types from Zod schemas; zero type drift.
4. **Accessible** — validation errors map to ARIA attributes, focus management, screen reader announcements.
5. **Consistent** — every form, every API call, every input follows the same validation pattern.
6. **Integration-ready** — plugs into React Hook Form, API layer, file uploads, WebSocket payload validation.

### Scope
- Validation architecture strategy
- Schema organization (Zod schemas)
- Shared validators (email, password, phone, URL, numbers, date, time, UUID, slug, search, text)
- Authentication validation (email, password, OTP, username, session)
- Form validation (React Hook Form integration)
- API validation (request/response/DTO validation)
- File validation (size, type, extension, upload)
- Error mapping (field errors, global errors, API errors, validation errors, user-friendly messages)
- Localization integration (validation messages, future language support)
- Accessibility integration (screen readers, ARIA, focus handling, accessible errors, keyboard navigation)
- Module integration (authentication, student, teacher, admin)
- Async validation patterns
- Cross-field validation patterns

**Out of scope (this prompt):**
- Business validation rules (correct streak, evaluation profiles, teacher sessions, student analytics, quiz scoring, discussion recommendations — these live in Modules)
- Backend service changes
- WebSocket payload validation (same patterns apply; implementation deferred)
- OpenAPI codegen (recommended enhancement)
- Validation analytics (recommended enhancement)

---

## 2. Existing Architecture Analysis

### Current Validation State

| Location | What's there | Notes |
|---|---|---|
| `src/common/validators/` | Empty directory | Designated home; nothing implemented |
| `src/common/localization/` | Empty directory | Designated home for i18n; empty |
| `src/common/constants/` | Empty directory | Designated home for constants; empty |
| `src/common/helpers/` | Empty directory | Designated home for helpers; empty |
| `src/modules/authentication/validation.ts` | Hand-written `validateLogin()` with regex email check | 96 lines; manual field error mapping |
| `src/core/types/forms/` | `FormState<T>`, `FieldError`, `SubmissionState` types | Well-defined contracts; no runtime validation |
| `src/core/api/errors.ts` | `ApiError` class, `normalizeApiError`, `apiErrorMessage` | Production-ready error normalization |
| `src/modules/authentication/api.ts` | `toAuthError()` — maps auth errors client-side | Duplicates `core/api/errors.ts` functionality |
| `src/modules/authentication/types.ts` | `LoginRequest`, `AuthResponse`, `AuthErrorResponse` | Module-owned DTOs |
| `package.json` | No `zod`, no `react-hook-form` | Must be added |

### Strengths
- **`src/common/validators/` exists** — the designated directory is already scaffolded; no structural re-org needed.
- **`core/types/forms/` is mature** — `FormState<T>`, `FieldError`, `SubmissionState`, `ValidationResult` are well-typed and generic.
- **`core/api/errors.ts` is production-ready** — `ApiError` class, `normalizeApiError`, `apiErrorMessage` handle normalization, user-friendly messages, rate-limit surface.
- **Auth validation exists as a pattern** — `modules/authentication/validation.ts` demonstrates field-level error mapping that the validation architecture must generalize.
- **TypeScript strict mode** — `strict: true`, `noUnusedLocals`, `noUnusedParameters`. Any validation library must be compatible.
- **Vite 5 + TypeScript 5.6** — modern toolchain; Zod works out of the box.
- **No conflicting validation library** — greenfield; clean slate for Zod adoption.

### Weaknesses
1. **No runtime validation library.** `zod` and `react-hook-form` are not installed. Every validation check today is hand-written.
2. **Auth validation is duplicated.** `modules/authentication/authentication.ts`'s `toAuthError()` manually maps status codes — `core/api/errors.ts` already does this.
3. **No shared validators.** Email validation is defined inline in `authentication/validation.ts`. Password rules are inline. Every future form would re-invent these.
4. **No integration with the form types.** `core/types/forms/FieldError` is a type-only contract — no runtime validation produces `FieldError` instances.
5. **No localization.** Validation messages are hardcoded English strings in `validation.ts` and `errors.ts`.
6. **No accessibility integration.** Form errors exist as data structures but no ARIA wiring (`aria-invalid`, `aria-describedby`, `aria-live` announcements).
7. **No async validation pattern.** No existing pattern for "check if email is already registered" type async validation.
8. **No cross-field validation pattern.** No existing pattern for "password and confirm password match" type validation.
9. **No file validation.** No file type/size validation utilities.
10. **No barrel for validators.** `src/common/validators/` has no `index.ts`.

### Compatibility Analysis

| Concern | Status |
|---|---|
| TypeScript strict + Zod | ✅ Zod fully supports strict mode |
| Vite 5 + ESM | ✅ Zod ships ESM; `@hookform/resolvers` compatible |
| React 18 + RHF | ✅ `react-hook-form` v7 works with React 18 |
| TanStack Query v5 | ✅ RHF form submit can call mutations; no conflict |
| Zustand v4 | ✅ Form state is local (RHF), not global. Zustand untouched |
| Existing auth validation | ⚠️ `validation.ts` will be refactored to use Zod schemas in Phase 2 |
| Existing error layer | ✅ `core/api/errors.ts` is preserved; validation errors are a new path |
| `core/types/forms/` types | ✅ Will be extended with Zod-inferred types in Phase 2 |
| Tailwind v4 | ✅ Zod is CSS-framework agnostic; RHF inputs use standard Tailwind classes |
| happy-dom (test) | ✅ RHF + Zod work in happy-dom; no JSDOM needed |

---

## 3. Relevant Backend Analysis

| Backend service | Validation contracts | Frontend relevance |
|---|---|---|
| **Authentication Service** (8081) | `@NotBlank @Email String email`; `@NotBlank @Size(min=8, max=100) String password` | Login form must match: email format, password 8-100 chars |
| **API Platform / Gateway** (8080) | Standard HTTP validation (400, 422, 409); field-level error responses | `ApiError` normalizes; validation layer maps to field-level errors |
| **Polling Service** (8082) | Quiz state machine enforces transitions; question required fields | Quiz creation forms need schema per question type |
| **Response Service** (8085) | Answer body validation; required `questionId`, `sessionId` | Answer submission must validate required fields before POST |
| **Question Review Service** (8084) | Bulk ops validate ID lists; required `reviewerId`, `status` | Review form needs schema for status transitions |
| **Notification Service** (8087) | PATCH body validation (mark-read IDs); preferences shape | Preferences form validates channel settings |
| **Reporting Service** (8088) | Report params (date range, format type) | Date range validation; format enum validation |
| **Recording Service** (8091) | Stream metadata (title, description length) | Upload metadata forms |
| **Analytics Service** (8086) | Query params (date range, granularity, filters) | Filter bar components validate query params |
| **Transcript Service** | READ-only; no write validation | No frontend validation needed |
| **Realtime Communication Service** (8090) | WebSocket payloads (STOMP); topic validation | WS payload validation (deferred) |

### Validation contract patterns observed:

1. **Field-level validation errors** — Backend returns `{ field: string; message: string; code?: string }` per field (standard Spring Boot `FieldError` shape). The validation architecture must produce compatible error shapes.
2. **Global validation errors** — Backend returns `{ code: string; message: string }` for workflow-level errors (e.g. "Quiz is already closed"). These are `ApiError` territory, not field validation.
3. **`@NotBlank` / `@Email` / `@Size` / `@Pattern`** — Standard Jakarta Validation annotations. Frontend Zod schemas should mirror these constraints.
4. **`409 Conflict`** — Business rule violation (e.g. duplicate email). Frontend should surface as a field-level error on the conflicting field when possible.
5. **`400 Bad Request`** — Malformed input. Frontend validation should catch these before the request is sent.

**Key insight:** Backend validation is the source of truth. Frontend validation is a UX optimization — it provides immediate feedback and reduces unnecessary network calls. The frontend must never trust its own validation for security.

---

## 4. Gap Analysis

### Current vs Required

| Dimension | Current | Required |
|---|---|---|
| Validation library | ❌ Hand-written regex | ✅ Zod v4 |
| Form library | ❌ Hand-written state | ✅ React Hook Form v7 |
| Shared validators | ❌ None | ✅ Email, password, phone, URL, numbers, date, time, UUID, slug, search, text |
| Auth validation | ⚠️ Inline in module | ✅ Zod schema reusable across login, register, profile |
| Form validation | ❌ None | ✅ Zod schema → RHF resolver → type-safe form |
| API request validation | ❌ Raw payloads | ✅ Zod schema validates before POST |
| API response validation | ❌ Unchecked | ✅ Zod schema validates backend response shape |
| File validation | ❌ None | ✅ Size, type, extension, upload validators |
| Error mapping | ⚠️ Two systems exist | ✅ Unified: `ApiError` for server, `FieldError[]` for client |
| Localization | ❌ Hardcoded English | ✅ Key-based messages with future i18n support |
| Accessibility | ❌ No ARIA integration | ✅ `aria-invalid`, `aria-describedby`, `aria-live` in form helpers |
| Async validation | ❌ None | ✅ Debounced uniqueness checks, remote validation |
| Cross-field validation | ❌ None | ✅ Zod `.refine()` patterns for password match, date ranges |
| Schema composition | ❌ None | ✅ Zod intersection, union, `.extend()`, `.pick()`, `.omit()` |
| Type inference | ⚠️ Manual DTO types | ✅ `z.infer<typeof schema>` auto-generates types |
| Test patterns | ❌ None | ✅ Zod schema unit tests + RHF integration tests |

### Architecture Gaps
- **No runtime validation.** Types exist (`FieldError`, `FormState<T>`) but no runtime produces them.
- **No form library.** React Hook Form is not installed; forms would be manually managed.
- **No schema library.** Zod is not installed.
- **No validator composition.** Email validator is inline in `validation.ts`; other modules would duplicate.
- **No error bridge** between Zod errors and `FieldError[]` — a mapping function is needed.
- **No localization strategy for validation messages.** Currently hardcoded.

### Security Gaps
- **No input sanitization.** Zod's `.strip()` / `.passthrough()` strategy is undecided — must strip unexpected fields.
- **No injection prevention.** With Zod + RHF + React, React handles XSS via JSX escaping, but URL params sent to the server are unvalidated.
- **No validation bypass protection.** No existing guard against browser-disable-JS scenarios (backend is the source of truth, but no pattern exists).

### Accessibility Gaps
- **No ARIA error wiring.** `aria-invalid`, `aria-describedby`, `aria-errormessage` are not used.
- **No focus management on validation errors.** After submit, focus does not move to the first field with an error.
- **No screen reader announcements.** Validation errors are not announced via `aria-live`.
- **No keyboard navigation patterns** for complex validation (multi-select, date picker).

### Scalability Gaps
- **No schema registry.** Consumers don't know what validators exist.
- **No lazy schema loading.** All schemas ship in the initial bundle.
- **No versioning strategy.** Backend API changes could silently invalidate Zod schemas.

### Performance Gaps
- **No debounced async validation.** Async checks (email uniqueness) would fire on every keystroke.
- **No conditional validation skipping.** Unchanged fields re-validate on every submit.

---

## 5. Engineering Decisions

> 28 decisions. Each: Decision → Reason → Alternatives → Rejected → Impact.

### D-1 — Validation library: Zod v4
**Decision:** Use `zod` (v4) as the runtime validation library.
**Reason:** Zod is the de facto standard for TypeScript-first schema validation. It provides type inference (`z.infer<>`), composition (`.extend()`, `.pick()`, `.omit()`, intersection, union), refinement (`.refine()`, `.superRefine()`), transformation (`.transform()`), and is fully tree-shakable.
**Rejected:** `yup` (inferior TypeScript inference), `joi` (not TypeScript-native), `valibot` (newer, smaller API surface), hand-written (no type inference).
**Impact:** Shared schema language; TypeScript types are inferred, never manually duplicated.

### D-2 — Form library: React Hook Form v7
**Decision:** Use `react-hook-form` v7 with `@hookform/resolvers/zod` for form state management.
**Reason:** RHF is the most popular React form library. It integrates natively with Zod via `zodResolver`. It provides uncontrolled form state (minimal re-renders), dirty/touched tracking, submit handling, and error state. No class components, no heavy abstraction.
**Rejected:** Formik (more re-renders, larger bundle), final-form (less ecosystem), controlled state (performance cost).
**Impact:** Predictable form pattern; every form follows the same `useForm({ resolver: zodResolver(schema) })` pattern.

### D-3 — Schema location: `src/common/validators/schemas/`
**Decision:** Shared Zod schemas live in `src/common/validators/schemas/`, organized by domain category.
**Reason:** Co-located with the validation infrastructure; one directory to find any reusable schema. Easy to barrel-export.
**Rejected:** Co-located with types in `core/types/` (mixing contract and runtime), per-module schemas (no reuse).
**Impact:** One place for shared schemas; modules import from `@/common/validators/schemas`.

### D-4 — Schema organization: per-domain files, central barrel
**Decision:**
```
src/common/validators/schemas/
├── index.ts           barrel — re-exports all schemas
├── common.ts          email, password, phone, URL, numbers, date, time, UUID, slug, search, text
├── auth.ts            loginSchema, registerSchema, otpSchema, forgotPasswordSchema
├── file.ts            fileSchema, imageSchema, uploadSchema
└── api.ts             requestSchema, responseSchema, dtoSchema helpers
```
**Reason:** Predictable structure. Common validators are shared across all domains; auth schemas are specific to authentication; file schemas are specific to uploads; API schemas are for request/response validation. Consumers import what they need.
**Rejected:** One giant `schemas.ts` (unmaintainable), per-module schemas in module folders (no reuse).
**Impact:** Easy to navigate; tree-shakable.

### D-5 — Schema naming convention: PascalCase suffixed with `Schema`
**Decision:** Every exported schema follows `XxxSchema` naming: `emailSchema`, `passwordSchema`, `loginSchema`, `registerSchema`.
**Reason:** Distinct from type names (`EmailSchema` vs `Email` type). Suffix makes intent clear.
**Rejected:** No suffix (ambiguity with types), `XxxValidator` (inconsistent with Zod terminology).
**Impact:** Self-documenting; consumers know it's a schema.

### D-6 — Type inference strategy: `z.infer` replaces manual DTOs
**Decision:** For schemas defined in `src/common/validators/schemas/`, TypeScript types are inferred via `z.infer<typeof schema>`. Manual DTOs for validated payloads are not written.
**Reason:** Zero drift between schema and type. Single source of truth.
**Rejected:** Manual DTOs + separate schema (drift risk), Zod-to-type codegen (unnecessary complexity for v1).
**Impact:** One source of truth; schema change automatically updates types.

### D-7 — Input sanitization: `z.string().trim()` + strip unknown
**Decision:** All string schemas use `.trim()`. API request schemas use `.strip()` (default) to discard unknown fields. `.passthrough()` is never used for request validation.
**Reason:** Trim whitespace prevents "looks valid but has trailing space" errors. Strip prevents injection of unexpected fields into API payloads.
**Rejected:** `.passthrough()` (accepts any field — security risk), `.strict()` (rejects unknown fields — too aggressive for evolving APIs).
**Impact:** Safe defaults; trimmed strings; no extra fields in API payloads.

### D-8 — Error mapping: Zod issues → `FieldError[]`
**Decision:** A `zodToFieldErrors(zodError: ZodError): FieldError[]` helper maps Zod validation errors to the existing `FieldError` type from `core/types/forms/fieldError.ts`. A second helper `fieldErrorsToMap(errors: FieldError[]): Record<string, string>` produces the flat error map that RHF expects.
**Reason:** Bridges Zod's `ZodIssue[]` format to the application's `FieldError[]` contract and RHF's `FieldErrors` record.
**Rejected:** Using raw `ZodIssue` in components (tight coupling), custom error format (incompatible with RHF).
**Impact:** Zod errors are usable in RHF forms, API error mapping, and accessibility helpers.

### D-9 — Async validation: debounced + AbortController
**Decision:** Async validation (e.g. "email already registered") uses a debounced (300ms) wrapper that accepts an `AbortSignal`. The signal is wired to RHF's `validate` function. Previous in-flight requests are aborted on new input.
**Reason:** Prevents stale responses and unnecessary network calls.
**Rejected:** No debounce (fires on every keystroke), manual debounce without abort (stale responses).
**Impact:** Efficient async validation; no stale state.

### D-10 — Cross-field validation: Zod `.refine()` / `.superRefine()`
**Decision:** Cross-field rules (password match, date range ordering) use Zod's `.refine()` at the object schema level, not at the field level.
**Reason:** `.refine()` receives the full object, enabling any cross-field comparison. The error is attached to one field (usually the second) via `path` in `.superRefine()`.
**Rejected:** Field-level `.refine()` (no access to sibling values), RHF `validate` option (duplicated logic per form).
**Impact:** One definition of cross-field rules; reusable if extracted as a helper.

### D-11 — Validation message localization: key-based, with default messages
**Decision:** Each Zod schema defines default messages in English. A `messages.ts` file exports a `Record<string, string>` lookup. Future i18n replaces the record with translated messages.
**Reason:** Default messages work out of the box. Key-based lookup enables i18n without changing schema definitions.
**Rejected:** Messages in JSX (couples validation to render), ICU messages in schema (heavy for v1).
**Impact:** Zero-config English; i18n-ready architecture.

### D-12 — Accessibility integration: `useAccessibleForm()` hook
**Decision:** A `useAccessibleForm(form: UseFormReturn<T>)` hook returns ARIA props per field: `aria-invalid`, `aria-describedby` (pointing to the error `id`), `id` for error containers. The hook manages focus-on-error (moves focus to the first invalid field on submit).
**Reason:** Encapsulates accessibility wiring so every form gets it for free.
**Rejected:** Per-form manual ARIA (drift-prone), RHF's built-in `register` (doesn't set ARIA).
**Impact:** Zero-effort accessibility for every form; consistent error announcement.

### D-13 — React Hook Form resolver: `@hookform/resolvers/zod`
**Decision:** All RHF forms use `zodResolver(schema)` as the `resolver` option in `useForm()`.
**Reason:** `@hookform/resolvers` provides a first-party Zod adapter. It integrates Zod errors into RHF's `FieldErrors` automatically.
**Rejected:** Custom resolver (duplicates `@hookform/resolvers`), manual validation in `onSubmit` (loses RHF's real-time validation).
**Impact:** One integration point; Zod and RHF speak the same error language.

### D-14 — Form state types: extend `core/types/forms/` with Zod-inferred variants
**Decision:** Add `z.infer<typeof schema>`-based helper types to `core/types/forms/` — a `FormValues<S extends ZodSchema>` utility type that extracts the output type of a schema. The existing `FormState<T>`, `FieldError`, `SubmissionState` types remain unchanged.
**Reason:** `FormState<T>` remains generic. The new helper just makes the `T` = `z.infer` connection explicit.
**Rejected:** Replace `FormState<T>` with a Zod-coupled type (creates dependency from types layer to runtime).
**Impact:** Optional Zod coupling; existing types stay framework-free.

### D-15 — API request validation: schema before send
**Decision:** Service functions accept an optional Zod schema parameter. If provided, the payload is validated before `apiClient.post()`. On validation failure, throw a `ValidationError` (not `ApiError`). The calling hook catches both.
**Reason:** Prevents sending malformed data to the server. Catches frontend-only validation gaps before the network round-trip.
**Rejected:** Always-validate (cannot opt out for performance), never-validate (relies solely on TypeScript types).
**Impact:** Optional pre-flight validation; opt-in per service function.

### D-16 — API response validation: schema after receive
**Decision:** Service responses are validated against a response schema in development/testing. In production, response validation is skipped (type assertion only). A separate `validateResponse(schema, data)` utility exists for tests and debug mode.
**Reason:** Response validation in production adds runtime cost (~1-2ms per response for typical DTOs). The backend is trusted for response shape. Development validation catches backend contract drift early.
**Rejected:** Always-validate (runtime cost), never-validate (misses backend contract drift).
**Impact:** Zero production overhead; dev-time contract checking.

### D-17 — File validation: Zod effect + custom validator
**Decision:** File validation (`fileSize`, `fileType`, `fileExtension`) is implemented as a Zod `.superRefine()` effect on a `File | File[]` field, plus a standalone `validateFile(file, options): FieldError[]` helper for non-form use.
**Reason:** File validation is stateful (needs file metadata). Zod effects handle this with `.superRefine()`. The standalone helper covers upload utilities that don't use RHF.
**Rejected:** Pure string pattern validation on file name (insufficient), no validation (security risk).
**Impact:** File validation works in forms and in the upload service.

### D-18 — Localization strategy: flat key-value pairs
**Decision:** Validation messages are stored as `Record<string, string>` keyed by `validator_name.param` (e.g. `email.invalid`, `password.min`). Default English values are hardcoded. A future i18n system replaces the record.
**Reason:** Flat keys are simple to translate, easy to merge, and format-agnostic.
**Rejected:** ICU messages (heavy), nested objects (harder to merge), gettext `.po` files (tooling overhead).
**Impact:** Simple; translation-ready.

### D-19 — Error prioritization: field-level before global
**Decision:** When both field-level errors (Zod) and global errors (API 409, 422) are present, field-level errors render inline near the input and the first field error receives focus. Global errors render as a banner above the form.
**Reason:** Users fix specific field errors first. A global banner for non-field errors provides context without distracting from inline fixes.
**Rejected:** All errors as banners (user must scan), all errors as inline (global errors have no field).
**Impact:** Clear error hierarchy.

### D-20 — Schema composition across modules
**Decision:** Module schemas are created by extending shared schemas:
```ts
// modules/teacher/api/createQuizSchema.ts
import { titleSchema, descriptionSchema } from '@/common/validators/schemas/common';
export const createQuizSchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
  questions: z.array(questionSchema).min(1),
});
```
**Reason:** Shared validators enforce consistency (title length rules are the same everywhere). Modules compose, never duplicate.
**Rejected:** Modules redefine title validation (drift), modules import `core/types/` schema definitions (mixed concerns).
**Impact:** Consistent validation; modules only add business-specific rules.

### D-21 — Validation error persistence across navigation
**Decision:** Validation errors are local to the form (RHF state). On unmount, errors are discarded. Session-persistent validation data (e.g. "email already taken" flag) lives in the TanStack Query cache or Zustand.
**Reason:** Form state is ephemeral. Persisting validation errors across navigation creates stale-state bugs.
**Rejected:** Persistent error store (stale errors), localStorage (complexity without benefit).
**Impact:** Clean; errors disappear when the form unmounts.

### D-22 — Conditional validation: discriminated union schemas
**Decision:** Forms with conditional fields use Zod discriminated unions:
```ts
const questionSchema = z.discriminatedUnion('type', [
  mcqSchema,     // type: 'mcq' → requires options
  shortAnswerSchema, // type: 'short_answer' → requires maxLength
  trueFalseSchema,   // type: 'true_false' → requires correctAnswer
]);
```
**Reason:** TypeScript narrows the schema based on the discriminant. RHF's `watch('type')` drives which fields are validated.
**Rejected:** Optional fields for all question types (messy), separate forms per type (no shared context).
**Impact:** Type-safe conditional validation; compile-time narrowing.

### D-23 — Bundle strategy: lazy schema loading for module schemas
**Decision:** Shared schemas (common.ts, auth.ts, file.ts) are eagerly loaded (they're small ~2KB gzipped total). Module-specific schemas (e.g. `teacher/schemas/createQuizSchema.ts`) are co-located with the module and lazy-imported with the feature chunk.
**Reason:** Shared validators are always needed. Module schemas are only needed when the feature is used.
**Rejected:** All schemas eager (unnecessary bundle size), all schemas lazy (shared schemas would be fetched multiple times).
**Impact:** Small initial bundle; module scheams load on demand.

### D-24 — Testing strategy: schema unit tests + RHF integration tests
**Decision:**
- Unit: each schema is tested with `safeParse()` for valid + invalid inputs. Expect success shape, failure error messages.
- Integration: RHF form + Zod resolver is tested with `renderHook(() => useForm({ resolver: zodResolver(schema) }))`. Submit triggers validation; `formState.errors` is asserted.
**Reason:** Schema tests catch constraint drift. Integration tests catch resolver issues.
**Rejected:** E2E-only (slow), unit-only (misses RHF integration).
**Impact:** Fast feedback; safe refactoring.

### D-25 — Error code strategy: Zod issue codes + application codes
**Decision:** Zod's built-in `issue.code` (e.g. `too_small`, `invalid_string`) is the primary error code. Application-level error codes (e.g. `EMAIL_TAKEN`, `PASSWORD_WEAK`) are attached via custom error maps or `.refine()`.
**Reason:** Zod codes are granular enough for most field validation. Application codes are needed for business-level validation (email taken, password in breach list).
**Rejected:** All custom codes (re-implement Zod's built-in), all Zod codes (misses business codes).
**Impact:** Layered error codes; Zod for format, application for business.

### D-26 — Validation vs transformation separation
**Decision:** Validation (checking that data conforms) is separated from transformation (modifying data). `.transform()` is used only in API response schemas to convert server shapes (ISO strings → Date objects, string numbers → numbers). Form schemas never use `.transform()`.
**Reason:** Mixing validation and transformation makes debugging harder. Response transforms are documented separately.
**Rejected:** Inline transforms in form schemas (unexpected side effects), no transforms (caller must manually parse).
**Impact:** Clear separation; predictable schema behavior.

### D-27 — Accessibility: error announcement via `aria-live` region
**Decision:** Every form renders a hidden `aria-live="polite"` region that updates with a summary of validation errors after submit. The region is populated by `useAccessibleForm()`. Individual field errors use `aria-describedby` pointing to the error element.
**Reason:** Screen readers announce the number of errors and the first error field. Individual fields announce their specific error on blur/change. This is the WCAG 2.1 AA pattern.
**Rejected:** Only inline errors (screen reader may not announce without `aria-live`), only `aria-live` (misses field-level context).
**Impact:** WCAG 2.1 AA compliant form validation.

### D-28 — Module integration pattern: composition, not inheritance
**Decision:** Module validation schemas compose shared schemas via standard Zod operations:
```ts
// modules/teacher/api/createSessionSchema.ts
import { titleSchema, dateSchema } from '@/common/validators/schemas/common';
export const createSessionSchema = z.object({
  title: titleSchema,
  scheduledAt: dateSchema,
});
```
Modules never extend a shared "base form schema". They compose from the smallest validators.
**Reason:** Composition is flexible. Inheritance (extending a base schema) couples modules to a shared base that changes unpredictably.
**Rejected:** Base `FormSchema` class with inheritance (rigid), copy-paste shared validators (drift).
**Impact:** Flexible; each module uses only what it needs.

---

## 6. Proposed Validation Architecture

### 6.1 Folder Organization

```
src/common/validation/
├── context.md                       this file
├── index.ts                         barrel — public API
├── schemas/
│   ├── index.ts                     barrel — all schemas
│   ├── common.ts                    shared validators (email, password, phone, URL, numbers, date, time, UUID, slug, search, text)
│   ├── auth.ts                      loginSchema, registerSchema, otpSchema, forgotPasswordSchema
│   ├── file.ts                      fileSchema, imageSchema, uploadSchema
│   └── api.ts                       requestSchema, responseSchema, dtoSchema helpers
├── helpers/
│   ├── index.ts                     barrel
│   ├── errors.ts                    zodToFieldErrors, fieldErrorsToMap, fieldErrorsToRHF
│   ├── async.ts                     debouncedAsyncValidator, withAbort
│   ├── messages.ts                  default validation messages key-value lookup
│   └── composition.ts               composeSchemas, mergeErrors (advanced composition helpers)
├── integration/
│   ├── index.ts                     barrel
│   ├── rhf.ts                       useValidatedForm — convenience wrapper around useForm + zodResolver + accessibility
│   └── api.ts                       validateRequest, validateResponse — opt-in API validation helpers
├── hooks/
│   ├── index.ts                     barrel
│   ├── useAccessibleForm.ts         ARIA props per field, focus-on-error, aria-live summary
│   └── useAsyncValidation.ts        debounced async validator with AbortController
└── __tests__/
    ├── schemas/common.test.ts
    ├── schemas/auth.test.ts
    ├── schemas/file.test.ts
    ├── helpers/errors.test.ts
    ├── helpers/async.test.ts
    ├── hooks/useAccessibleForm.test.tsx
    └── hooks/useAsyncValidation.test.tsx
```

### 6.2 Schema Organization

```
schemas/common.ts
├── emailSchema          z.string().trim().email() + refinement (max 254)
├── passwordSchema       z.string().min(8).max(100) + refinement (at least one letter, one number)
├── phoneSchema          z.string().regex(/^\+?[\d\s\-()]{7,15}$/)
├── urlSchema            z.string().url()
├── numberSchema         z.coerce.number() or z.number() variants
├── dateSchema           z.string().datetime() or z.coerce.date()
├── timeSchema           z.string().regex(/^\d{2}:\d{2}$/)
├── uuidSchema           z.string().uuid()
├── slugSchema           z.string().regex(/^[a-z0-9-]+$/)
├── searchSchema         z.string().max(200) — safe search string
├── textSchema           z.string().trim().min(1).max(?) — generic text field
├── idSchema             z.string().min(1) — non-empty ID
├── paginationParamsSchema  page, pageSize, sort, filter — for list queries
└── dateRangeSchema      z.object({ start: dateSchema, end: dateSchema }).refine(start <= end)

schemas/auth.ts
├── loginSchema          z.object({ email: emailSchema, password: passwordSchema })
├── registerSchema       z.object({ fullName: textSchema.min(2), email: emailSchema, password: passwordSchema, confirmPassword: passwordSchema }).refine(pw match)
├── otpSchema            z.object({ code: z.string().length(6).regex(/^\d{6}$/) })
├── forgotPasswordSchema z.object({ email: emailSchema })
└── changePasswordSchema z.object({ currentPassword: passwordSchema, newPassword: passwordSchema }).refine(not same)

schemas/file.ts
├── fileSchema           z.instanceof(File) + superRefine (size, type, extension)
├── imageSchema          fileSchema + superRefine (type in ['image/jpeg', 'image/png', 'image/webp'], maxWidth?, maxHeight?)
├── uploadSchema         z.object({ file: fileSchema, metadata: z.record(z.string()).optional() })
└── allowedExtensions    constant list of acceptable extensions per upload context

schemas/api.ts
├── requestValidator     factory: createRequestValidator(schema) → (data) => validated data or throws
├── responseValidator    factory: createResponseValidator(schema) → (data) => validated data or throws
├── paginatedResponseSchema  z.object({ items: z.array(T), total: z.number(), page: z.number(), pageSize: z.number() })
└── errorResponseSchema  z.object({ code: z.string(), message: z.string(), fieldErrors: z.array(fieldErrorSchema).optional() })
```

### 6.3 Validation Lifecycle

```
User Input → RHF onChange/blur → zodResolver → Zod safeParse
                                         │
                                    ┌─────┴─────┐
                                    │ success    │ failure
                                    │            │
                              RHF sets      RHF sets
                              value, no     field error
                              field error   (FieldErrors)
                                    │            │
                                    │            └──→ useAccessibleForm
                                    │                 sets aria-invalid,
                                    │                 aria-describedby,
                                    │                 updates aria-live
                                    │
                              ┌─────┘
                              │
                         onSubmit (user clicks Submit or presses Enter)
                              │
                    ┌─────────┴─────────┐
                    │ sync validation   │ (schema safeParse — fast)
                    │ passes?           │
                    └─────────┬─────────┘
                              │ yes
                    ┌─────────┴─────────┐
                    │ async validation  │ (optional — debounced, abortable)
                    │ passes?           │
                    └─────────┬─────────┘
                              │ yes
                    ┌─────────┴─────────┐
                    │ pre-request       │ (zodSchema.parse(payload) — strip unknown, trim strings)
                    │ schema check      │
                    └─────────┬─────────┘
                              │ passes
                    ┌─────────┴─────────┐
                    │ apiClient.post()  │ ← with AbortSignal from RHF
                    └─────────┬─────────┘
                              │
                    ┌─────────┴─────────┐
                    │ success           │ error
                    │                   │
              RHF reset()        normalizeApiError()
              set success         → if fieldErrors: map to RHF fieldErrors
              state               → if global error: show banner
                                  → focus first invalid field
```

### 6.4 Error Mapping

```
Zod safeParse failure
        │
        ▼
    ZodIssue[]                          ApiError (server response)
        │                                      │
        ▼                                      ▼
zodToFieldErrors()                     extractFieldErrors()
        │                                      │
        ▼                                      ▼
    FieldError[]                         FieldError[] + globalError
        │                                      │
        ├── ► fieldErrorsToRHF() ──────────────┤
        │       ▼                               │
        │   RHF FieldErrors                     │
        │       │                               │
        │       ▼                               │
        │   useAccessibleForm()                 │
        │       │                               │
        │       ▼                               │
        │   aria-invalid / aria-describedby     │
        │                                      │
        └── ► fieldErrorsToMap() ──────────────┘
                ▼
            Record<string, string>
            (for non-RHF error display)
```

### 6.5 Dependency Rules

```
src/common/validation/schemas/  →  zod
                                →  (nothing else)

src/common/validation/helpers/  →  schemas/
                                →  core/types/forms/  (FieldError, FieldErrors)
                                →  zod

src/common/validation/integration/  →  helpers/
                                    →  react-hook-form
                                    →  @hookform/resolvers/zod
                                    →  core/api/  (ApiError, normalizeApiError)
                                    →  zod

src/common/validation/hooks/  →  helpers/
                             →  react-hook-form
                             →  react
                             →  zod

src/common/validation/        →  (nothing in modules/)

src/modules/*/schemas/        →  src/common/validation/schemas/

src/modules/*/api/            →  src/common/validation/  (for request/response validation)
```

### 6.6 Responsibility Boundaries

| Concern | Owner |
|---|---|
| Shared Zod schemas (email, password, etc.) | `src/common/validation/schemas/common.ts` |
| Auth-specific schemas | `src/common/validation/schemas/auth.ts` |
| File validation schemas | `src/common/validation/schemas/file.ts` |
| API validation helpers | `src/common/validation/schemas/api.ts` |
| Zod-to-FieldError mapping | `src/common/validation/helpers/errors.ts` |
| Async validation helpers | `src/common/validation/helpers/async.ts` |
| Default validation messages | `src/common/validation/helpers/messages.ts` |
| React Hook Form integration | `src/common/validation/integration/rhf.ts` |
| API request/response validation | `src/common/validation/integration/api.ts` |
| ARIA + focus management | `src/common/validation/hooks/useAccessibleForm.ts` |
| Debounced async validator hook | `src/common/validation/hooks/useAsyncValidation.ts` |
| Module business schemas | `src/modules/*/schemas/*.ts` |
| Form types (FieldError, FormState) | `src/core/types/forms/` (unchanged) |
| API error normalization | `src/core/api/errors.ts` (unchanged) |

### 6.7 Form Pattern (conceptual)

```tsx
// Component (Phase 2)
import { useValidatedForm } from '@/common/validation/integration/rhf';
import { loginSchema } from '@/common/validation/schemas/auth';

const form = useValidatedForm({
  schema: loginSchema,
  defaultValues: { email: '', password: '' },
});

<form onSubmit={form.handleSubmit(handleLogin)} noValidate>
  <input {...form.register('email')}
         aria-invalid={!!form.formState.errors.email}
         aria-describedby={form.formState.errors.email ? 'email-error' : undefined} />
  {form.formState.errors.email && (
    <p id="email-error" role="alert">{form.formState.errors.email.message}</p>
  )}
  <button type="submit" disabled={form.formState.isSubmitting}>
    {form.formState.isSubmitting ? 'Signing in...' : 'Sign in'}
  </button>
</form>
```

---

## 7. Implementation Plan

### Order of implementation

1. **Phase 2.1 — Dependencies**: add `zod`, `react-hook-form`, `@hookform/resolvers` to `package.json`. Install.
2. **Phase 2.2 — Directory structure**: create all directories under `src/common/validation/` as listed in §6.1.
3. **Phase 2.3 — Validation messages**: `helpers/messages.ts` with default English key-value pairs.
4. **Phase 2.4 — Error mapping helpers**: `helpers/errors.ts` — `zodToFieldErrors`, `fieldErrorsToMap`, `fieldErrorsToRHF`.
5. **Phase 2.5 — Async validation helpers**: `helpers/async.ts` — `debouncedAsyncValidator`, `withAbort`.
6. **Phase 2.6 — Shared common schemas**: `schemas/common.ts` — email, password, phone, URL, numbers, date, time, UUID, slug, search, text, id, paginationParams, dateRange.
7. **Phase 2.7 — Auth schemas**: `schemas/auth.ts` — login, register, otp, forgotPassword, changePassword.
8. **Phase 2.8 — File schemas**: `schemas/file.ts` — file, image, upload, allowedExtensions.
9. **Phase 2.9 — API schemas**: `schemas/api.ts` — requestValidator, responseValidator, paginatedResponseSchema, errorResponseSchema.
10. **Phase 2.10 — Schema barrel**: `schemas/index.ts` re-exporting all schemas.
11. **Phase 2.11 — RHF integration**: `integration/rhf.ts` — `useValidatedForm` convenience wrapper.
12. **Phase 2.12 — API validation integration**: `integration/api.ts` — `validateRequest`, `validateResponse` helpers.
13. **Phase 2.13 — Accessibility hook**: `hooks/useAccessibleForm.ts` — ARIA props, focus-on-error, `aria-live` summary.
14. **Phase 2.14 — Async validation hook**: `hooks/useAsyncValidation.ts` — debounced async validator with AbortController.
15. **Phase 2.15 — Barrel**: `src/common/validation/index.ts` re-exporting public API.
16. **Phase 2.16 — Module integration**: update `modules/authentication/validation.ts` to use Zod schemas (or create a migration plan).
17. **Phase 2.17 — Testing**: unit tests for all schemas, helpers, and hooks.
18. **Phase 2.18 — Typecheck + lint**: verify zero errors.

### Files to create

```
src/common/validation/
├── index.ts
├── schemas/
│   ├── index.ts
│   ├── common.ts
│   ├── auth.ts
│   ├── file.ts
│   └── api.ts
├── helpers/
│   ├── index.ts
│   ├── errors.ts
│   ├── async.ts
│   ├── messages.ts
│   └── composition.ts
├── integration/
│   ├── index.ts
│   ├── rhf.ts
│   └── api.ts
├── hooks/
│   ├── index.ts
│   ├── useAccessibleForm.ts
│   └── useAsyncValidation.ts
└── __tests__/
    ├── schemas/
    │   ├── common.test.ts
    │   ├── auth.test.ts
    │   └── file.test.ts
    ├── helpers/
    │   ├── errors.test.ts
    │   └── async.test.ts
    └── hooks/
        ├── useAccessibleForm.test.tsx
        └── useAsyncValidation.test.tsx
```

### Files to modify

| File | Change |
|---|---|
| `package.json` | Add `zod`, `react-hook-form`, `@hookform/resolvers` |
| `src/modules/authentication/validation.ts` | Refactor to use Zod schemas from `schemas/auth.ts`; keep `mapAuthError` unchanged |
| `src/modules/authentication/hooks/useLogin.ts` | Use `useValidatedForm` pattern |

### Files to remove

None. The existing `validation.ts` in auth module is refactored, not removed (its `mapAuthError` is still needed).

### Dependencies

| Package | Version | Purpose |
|---|---|---|
| `zod` | `^4.0.0` | Schema validation, type inference |
| `react-hook-form` | `^7.54.0` | Form state management |
| `@hookform/resolvers` | `^3.9.0` | Zod resolver for RHF |

### Integration Points

1. **`src/core/types/forms/FieldError`** — `zodToFieldErrors` produces `FieldError[]`.
2. **`src/core/api/errors.ts`** — API error normalization remains unchanged; validation errors are separate.
3. **`src/modules/authentication/validation.ts`** — refactored to use Zod schemas; `mapAuthError` preserved.
4. **`src/modules/authentication/hooks/useLogin.ts`** — uses `useValidatedForm` with `loginSchema`.
5. **`src/modules/authentication/components/`** — components use `useAccessibleForm` for ARIA.
6. **`src/common/validation/`** — new directory, independent of existing code until integration points are wired.

---

## 8. Backend Compatibility Strategy

| Backend service | Frontend validation | Action |
|---|---|---|
| **Authentication Service** | `loginSchema` mirrors `@NotBlank @Email` + `@NotBlank @Size(min=8, max=100)` | `passwordSchema` already matches 8-100 length; `emailSchema` uses Zod's `.email()` |
| **API Platform / Gateway** | Standard field-error response shape | `zodToFieldErrors` produces same shape as Spring Boot `FieldError` |
| **Polling Service** | Quiz creation validation | Module schemas compose shared validators; quiz-specific rules in module |
| **Response Service** | Answer submission validation | Module schemas validate required fields before POST |
| **Question Review Service** | Bulk operation ID validation | `idSchema` + array schema |
| **Notification Service** | PATCH body, preferences shape | `dateSchema`, `uuidSchema` for request bodies |
| **Reporting Service** | Date range validation | `dateRangeSchema` with `start <= end` refinement |
| **Recording Service** | Upload metadata | `fileSchema` + `uploadSchema` |
| **Analytics Service** | Query params (date range, granularity) | `paginationParamsSchema`, `dateRangeSchema` |
| **Transcript Service** | READ-only | No validation needed |
| **Realtime Communication Service** | WS payloads | Deferred; same pattern applies |

**No backend contract is modified.** Frontend validation rules match the backend's Jakarta Validation annotations. If the backend changes validation rules (e.g. password min 10 instead of 8), Zod schemas must be updated in lockstep.

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| **Zod v4 compatibility** — v4 may have breaking API changes vs v3 | Pin `zod` version; test before upgrade; v3 API is stable and well-documented |
| **RHF v7 + React 18 concurrent** — RHF may not be fully concurrent-safe | RHF v7 is stable with React 18; avoid RHF's `useFormState` (known issue) |
| **Bundle size increase** — Zod (~4KB gzipped) + RHF (~8KB gzipped) | Lazy-load module schemas; shared schemas are small and eager |
| **Auth validation drift** — backend changes password rules, frontend doesn't update | Single source of truth in `schemas/auth.ts`; document which backend annotations it mirrors |
| **Over-validation** — frontend rejects input that backend would accept | Frontend validation is permissive (e.g. permissive email regex) and lets backend be authoritative |
| **Under-validation** — frontend accepts input that backend rejects | Backend always validates; frontend catches common cases for UX |
| **Accessibility regression** — ARIA wiring is manual and can be missed | `useAccessibleForm` makes ARIA opt-out rather than opt-in; testing enforces |
| **Async validation race** — debounced check returns stale data after input changes | `AbortController` aborts previous in-flight requests |
| **Cross-field validation coupling** — `refine()` on object schema obscures which field failed | `.superRefine()` with `path` set to the specific field |
| **Test maintenance** — schema tests must stay in sync with backend rules | CI checks; Phase 3 validation |

---

## 10. Future Improvements

- **Runtime schema-to-OpenAPI generation** — generate OpenAPI schemas from Zod definitions for backend contract testing.
- **OpenAPI-to-Zod generation** — `openapi-typescript` codegen creates Zod schemas from backend OpenAPI spec.
- **Schema versioning** — versioned schemas for API compatibility (e.g. `loginSchemaV1`, `loginSchemaV2`).
- **Validation debugging tools** — React DevTools plugin showing Zod validation path, field errors, and timing.
- **AI-assisted validation generation** — ML model suggests validation rules from form field metadata.
- **Validation analytics** — track which validation rules fail most often to prioritize UX improvements.
- **Server-component validation** — when React Server Components are introduced, validate on both client and server with the same Zod schema.

---

## 11. Recommended Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

| ID | Title | Problem | Recommendation | Benefits | Trade-offs | Impact |
|---|---|---|---|---|---|---|
| **RE-VAL-1** | Zod + OpenAPI codegen | Manual Zod schemas drift from backend | `openapi-typescript` generates Zod schemas from backend OpenAPI spec at build time | Zero drift; always current; automatic type inference | Build-time dep; backend must serve accurate OpenAPI spec | High |
| **RE-VAL-2** | Validation analytics dashboard | No visibility into which validations fail most | Log validation failures to `/v1/telemetry/validation`; dashboard in admin | Prioritize UX fixes for most common failures | Privacy concerns; data volume | High |
| **RE-VAL-3** | Server-side validation mirror | Backend validation is duplicated in Zod | Shared Zod schemas in a monorepo `packages/validation/` used by both frontend and backend | Single source of truth for ALL validation | Monorepo migration required | High |
| **RE-VAL-4** | Form field-level telemetry | No data on which fields users struggle with | Track field focus/blur/error cycles; aggregate per form | Identify confusing fields | Privacy; data volume | Medium |
| **RE-VAL-5** | Auto-focus on dynamic fields | Dynamically added fields (quiz questions) don't auto-focus | `useAutoFocus` hook for array fields | Better UX for dynamic forms | Complexity | Low |
| **RE-VAL-6** | Validation undo/redo | Users want to revert validation-triggered field clearing | RHF `reset` with previous values; undo stack | Power user feature | Complexity | Low |
| **RE-VAL-7** | Password strength meter | No password strength feedback on register form | `zxcvbn` integration in `passwordSchema` refinement | Better passwords | Bundle size (~700KB) | Low |
| **RE-VAL-8** | Accessibility audit automation | Manual a11y review is slow | `jest-axe` + RHF integration tests check ARIA attributes per form | Automated a11y coverage | Test suite growth | Low |
| **RE-VAL-9** | Schema diffing in CI | Zod schema changes may break existing forms | CI step compares old vs new `safeParse()` results for common inputs | Catch breaking schema changes early | CI complexity | Low |
| **RE-VAL-10** | Voice input validation | Users with motor impairments use voice input | Validate spoken input against same schemas; allow "undo last voice command" | Accessibility | Speech recognition dep | Low |

---

## 12. Validation Checklist (criteria for Phase 3)

- ✓ Frontend architecture respected (`common/validation/` under `src/common/`)
- ✓ Folder structure respected (no reorganization of existing directories)
- ✓ Validation remains feature agnostic (no business rules in shared schemas)
- ✓ No business logic introduced (quiz scoring, evaluation profiles, etc. not in this layer)
- ✓ Backend compatibility preserved (frontend validation matches backend annotations)
- ✓ Type-safe validation architecture (Zod → inferred TypeScript types)
- ✓ Accessibility considered (`useAccessibleForm` for ARIA, focus, screen readers)
- ✓ Performance considered (lazy loading, debounced async, no over-validation)
- ✓ Security considered (input sanitization, strip unknown, backend as source of truth)
- ✓ No duplicate validation logic (one schema per constraint; composition, not duplication)
- ✓ No architectural violations (no module imports from validation layer, validation imports only from core)
- ✓ Localization-ready (key-based messages in `messages.ts`)
- ✓ Async validation pattern defined (debounced + abortable)
- ✓ Cross-field validation pattern defined (`.superRefine()` with field path)
- ✓ Error mapping strategy defined (Zod → `FieldError[]` → RHF / accessibility)
- ✓ Schema composition strategy defined (shared validators composed in module schemas)

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
