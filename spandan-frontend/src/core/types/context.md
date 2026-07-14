# Spandan Core Types Architecture — Context

> Phase 1 deliverable — Architecture analysis, engineering decisions, and implementation plan.
> Phase 2 will produce the production-ready code based on this document.

---

## 1. Overview

### Purpose
Produce the engineering implementation plan for the **Frontend Types Architecture** of the Spandan platform. The Types Architecture is the **centralized contract layer** — every DTO, shared model, request/response shape, event payload, and configuration schema lives in `core/types/`. Unlike utilities (which hold pure functions) and hooks (which compose React lifecycle), types are **pure contracts** — zero runtime, zero logic, zero dependencies.

This architecture must describe how the frontend:

- Organizes types by domain category (api, auth, ws, analytics, notification, ui, forms, config, routing, utility, error, common).
- Establishes a single naming convention and export strategy.
- Enforces the "no logic, no runtime, no duplication" rule.
- Provides a single barrel for every consumer.
- Surfaces strictly-typed, reusable contracts.

### Objectives
1. **One canonical location** — `core/types/` for every shared contract in the application.
2. **Strictly-typed** — no `any`, no `unknown` shortcuts, no loosely-typed objects.
3. **Reusable** — modules compose shared types; they never redefine them.
4. **Backend-faithful** — types mirror backend DTOs faithfully; never alter contracts.
5. **Tree-shakable** — per-domain barrel exports for minimal import footprint.
6. **Platform-independent** — types import nothing from React, routing, or state.

### Scope
- Core types (application, environment, configuration, shared primitives)
- Authentication types (user, role, session, JWT, auth responses)
- API types (request/response DTOs, pagination, sort, filter, errors)
- Analytics types (charts, statistics, metrics, time series, trend, comparison)
- WebSocket types (connection, events, subscriptions, messages, topics, payloads)
- Notification types (notification, preferences, state, toast, alert, badge)
- Routing types (route metadata, navigation, breadcrumb, params, permissions)
- UI types (theme, breakpoint, dialog, modal, drawer, table, selection)
- Utility types (Result, Optional, Nullable, Dictionary, DeepPartial, ValueObject)
- Form types (form state, validation, submission, field errors)
- Error types (app errors, API errors, network errors, validation errors, auth errors)
- Configuration types (environment, app config, feature flags, runtime config)

**Out of scope (this prompt):**
- Business DTOs (modules own feature-specific shapes)
- Runtime validation (Zod, Valibot — future recommendation)
- Runtime logic of any kind

---

## 2. Existing Architecture Analysis

### Current Types State

| Location | What's there | Notes |
|---|---|---|
| `src/core/api/types.ts` | `Iso8601Date`, `OffsetPage<T>`, `CursorPage<T>`, `Id<TBrand>`, `asId` | Already partially migrated |
| `src/core/types/api/` | 7 files: pagination, response, error, sort, filter, paginationRequest, index | Partially implemented |
| `src/core/types/common/` | 5 files: branded, roles, entity, async, index | Partially implemented |
| `src/core/types/errors/` | 2 files: appError, index | Partially implemented |
| `src/core/types/auth/` | 4 files: user, tokens, auth, index | Partially implemented |
| `src/core/types/index.ts` | Barrel re-exporting api, common, errors, auth | Partially implemented |
| `src/core/websocket/` | Event types, connection state (inline in store) | Needs migration to `core/types/ws/` |
| `src/core/api/types.ts` | Old location — needs to become back-compat shim | Pending |
| `src/modules/authentication/types.ts` | Auth DTOs (user, login, register) | Should migrate to `core/types/auth/` |

### Strengths
- Existing types at `core/types/` follow the correct `core/ + modules/ + common/` folder structure.
- Existing API types (`OffsetPage`, `CursorPage`, `Iso8601Date`, `Id<TBrand>`) are correct and type-safe.
- Branded ID pattern (`Id<TBrand>`) is used throughout.
- No business logic lives in any type file.

### Weaknesses
1. **No context.md** — missing Phase 1 plan document; architecture decisions are not recorded.
2. **Missing domains** — `ws/`, `analytics/`, `notifications/`, `ui/`, `forms/`, `config/`, `routing/`, `utility/` directories do not exist.
3. **No WebSocket event types** — `core/websocket/store.ts` has inline connection state types; no centralized event contracts.
4. **No analytics types** — chart, statistics, metrics, time series, trend, comparison types are absent.
5. **No notification types** — notification, preferences, toast, alert, badge types are absent.
6. **No UI types** — theme, breakpoint, dialog, modal, drawer, table, selection types are absent.
7. **No form types** — form state, validation, submission, field error types are absent.
8. **No config types** — environment, feature flags, runtime config types are absent.
9. **No routing types** — route metadata, breadcrumb, navigation, permission types are absent.
10. **No utility types** — Result, Optional, Nullable, Dictionary, DeepPartial, ValueObject are absent.
11. **No barrel for missing domains** — the top-level `index.ts` only re-exports 4 of 12+ domains.
12. **No tests** — no type-level tests or compile-time assertions.

### Compatibility Analysis
| Concern | Status |
|---|---|
| TypeScript strict mode (no `any`, no `strictNullChecks` off) | ✅ |
| `core/types/` under `src/core/` | ✅ |
| No runtime code in type files | ✅ |
| No React imports in type files | ✅ |
| Per-domain barrel pattern | ⚠️ Only 4 of 12+ domains implemented |
| Branded ID pattern | ✅ |
| Backend DTO fidelity | ⚠️ Missing domains cannot be verified |

---

## 3. Relevant Backend Analysis

| Backend service | Frontend type touchpoint | Concern |
|---|---|---|
| **Authentication Service** (8081) | User, role, session, JWT, login/register/refresh DTOs | `core/types/auth/` |
| **API Platform / Gateway** (8080) | Request/response shapes, pagination, sort, filter, errors | `core/types/api/` |
| **Analytics Service** (8086) | Statistics, charts, metrics, time series, leaderboard, trends | `core/types/analytics/` |
| **Polling Service** (8082) | Quiz lifecycle, poll state, question submission | `core/types/api/` + module types |
| **Notification Service** (8087) | In-app notifications, preferences, badge counts | `core/types/notifications/` |
| **Realtime Communication Service** (8090) | STOMP connection state, event envelopes, topic payloads | `core/types/ws/` |
| **Question Review Service** (8084) | Review queue, question state, bulk operations | `core/types/api/` + module types |
| **Response Service** (8085) | Answer submission, interaction models | `core/types/api/` + module types |
| **Reporting Service** (8088) | Reports, exports, CSV/PDF metadata | `core/types/api/` + module types |
| **Recording Service** (8091) | Stream metadata, session recordings | Module types (recording-specific) |
| **Transcript Service** | Live transcript, recognized text | Module types + `core/types/ws/` |

**Integration points:**
- 11 services exist; only 6 have frontend types at the `core/` level. The remaining 5 are module-specific and should remain there.
- Every HTTP response uses one of two pagination shapes (`OffsetPage<T>`, `CursorPage<T>`).
- STOMP event payloads share a common `EventEnvelope` shape.
- Auth service JWT shape is consumed by every protected request.

---

## 4. Gap Analysis

### Current vs Required

| Dimension | Current | Required |
|---|---|---|
| `core/types/` directory | ✅ Exists with 4 subdirectories | ✅ Expand to 12+ |
| `core/types/context.md` | ❌ Missing | ✅ This document |
| `core/types/api/` | ✅ OffsetPage, CursorPage, pagination, sort, filter, error, response | ✅ Add metadata, validation errors |
| `core/types/common/` | ✅ branded, roles, entity, async | ✅ Complete |
| `core/types/errors/` | ✅ appError | ✅ Complete |
| `core/types/auth/` | ✅ user, tokens, auth | ✅ Complete |
| `core/types/ws/` | ❌ Missing | ✅ ConnectionState, EventEnvelope, topics, payloads |
| `core/types/analytics/` | ❌ Missing | ✅ Stat, TimeSeries, Trend, Comparison, Metric |
| `core/types/notifications/` | ❌ Missing | ✅ Notification, Preferences, Toast, Alert, Badge |
| `core/types/ui/` | ❌ Missing | ✅ Theme, Breakpoint, Dialog, Modal, Drawer, Table, Selection |
| `core/types/forms/` | ❌ Missing | ✅ FormState, FieldError, SubmissionState |
| `core/types/config/` | ❌ Missing | ✅ AppConfig, FeatureFlags, Environment |
| `core/types/routing/` | ❌ Missing | ✅ RouteMetadata, Breadcrumb, RouteParams |
| `core/types/utility/` | ❌ Missing | ✅ Result, Optional, Nullable, Dictionary, DeepPartial, ValueObject |
| Top-level barrel | ⚠️ Partial (4 of 12 domains) | ✅ Re-export all 12+ domains |
| Unit tests / type tests | ❌ None | ✅ Compile-time assertions |

### Architecture Gaps
- No "where does this DTO go?" convention beyond the broad category.
- No explicit policy on when a type goes in `core/types/` vs a module's local types.
- No explicit strategy for generic/shared type utilities.

### Maintainability Gaps
- No documented naming convention for types.
- No documented barrel export strategy.
- No decision record for interface vs type alias, enum vs const.

### Developer Experience Gaps
- Missing domains force consumers to inline types, causing drift.
- No auto-complete for import paths (missing barrel entries).

---

## 5. Engineering Decisions

> 24 decisions. Each: Decision → Reason → Alternatives → Rejected → Impact.

### D-1 — `core/types/` is the canonical home for all shared contracts
**Decision:** Every shared type lives under `src/core/types/`. Modules never redefine a type that exists here.
**Reason:** One source of truth; no duplication.
**Rejected:** Per-domain types scattered across `core/api/`, `core/ws/`, etc.
**Impact:** Discoverable; no drift.

### D-2 — Types are organized by domain category
**Decision:**
```
core/types/
├── context.md
├── index.ts             barrel
├── common/              branded, roles, entity, async
├── api/                 pagination, sort, filter, error, response, metadata
├── auth/                user, tokens, session, auth
├── ws/                  connection, events, topics, subscriptions, payloads
├── analytics/           stat, timeSeries, trend, comparison, metric
├── notifications/       notification, preferences, toast, alert, badge
├── ui/                  theme, breakpoint, dialog, modal, drawer, table, selection
├── forms/               formState, fieldError, submission
├── config/              appConfig, featureFlags, environment
├── routing/             routeMetadata, breadcrumb, routeParams
├── utility/             result, optional, nullable, dictionary, deepPartial
└── __tests__/           compile-time type tests
```
**Reason:** Predictable; consumers know which directory to open.
**Rejected:** Flat file list (unorganizable at scale).
**Impact:** Predictable.

### D-3 — Type aliases (`type`) preferred over interfaces
**Decision:** Use `type` for all DTOs, models, and contracts. Use `interface` only for function/constructor signatures and class-based contracts.
**Reason:** `type` provides union, intersection, mapped types, and conditional types without ambiguity. `interface` has declaration merging which can hide naming collisions.
**Rejected:** Interface-only (merging is a footgun), ad-hoc mix.
**Impact:** Consistent; no surprise merges.

### D-4 — String literal unions over enums
**Decision:** Use `type X = 'a' | 'b' | 'c'` instead of `enum X { A = 'a', B = 'b' }`.
**Reason:** Literal unions are erased at compile time (zero runtime), tree-shakable, and directly usable in type positions. Enums produce runtime objects.
**Rejected:** Enums (runtime objects, non-tree-shakable), const enums (isolatedModules incompatibility).
**Impact:** Zero runtime cost; strict.

### D-5 — Branded types for entity IDs
**Decision:** `type Id<TBrand extends string> = string & { readonly __brand: TBrand }` — the existing pattern.
**Reason:** Prevents passing a `studentId` where a `sessionId` is expected. Zero runtime cost.
**Rejected:** `number` IDs (backend uses UUIDs), plain `string` (type-unsafe).
**Impact:** Type-safe ID passing.

### D-6 — DTOs are `readonly` where appropriate
**Decision:** Response DTOs use `readonly` properties. Request DTOs are mutable (built by the form layer).
**Reason:** Responses should not be mutated after receipt (immutable contracts). Requests are constructed incrementally.
**Rejected:** All-readonly (cumbersome for form builders), all-mutable (accidental mutation risks).
**Impact:** Safe response consumption; ergonomic request construction.

### D-7 — Generics for paginated responses
**Decision:** `OffsetPage<T>` and `CursorPage<T>` are generic over the item type. Every paginated endpoint returns one of these two shapes.
**Reason:** One pagination contract for all list endpoints.
**Rejected:** Per-endpoint pagination types (drift).
**Impact:** Consistent; reusable.

### D-8 — `Iso8601Date` is a branded string
**Decision:** `type Iso8601Date = string` — a type alias (not branded). Backend sends ISO 8601 strings.
**Reason:** Branding `Iso8601Date` would require `asId`-style coercion on every API response. Not worth the ergonomic cost.
**Rejected:** Branded string (too much friction), `Date` type (runtime parsing).
**Impact:** Pragmatic.

### D-9 — Event envelopes are shared across WS topics
**Decision:** All STOMP events follow `EventEnvelope<T>` with `type`, `payload`, `timestamp`, `correlationId`.
**Reason:** Single event contract; consumers switch on `type`.
**Rejected:** Per-topic raw payloads (no consistency).
**Impact:** Predictable event handling.

### D-10 — Form types are generic
**Decision:** `FormState<T>` is generic over the form values. `FieldError` is a standalone type: `{ field: string; message: string; code?: string }`.
**Reason:** One form pattern for all features.
**Rejected:** Per-form field error types.
**Impact:** Reusable.

### D-11 — UI types are standalone (no framework coupling)
**Decision:** `Theme`, `Breakpoint`, `DialogState`, `ModalState`, `DrawerState`, `TableState`, `SelectionState` are plain types with no React coupling.
**Reason:** Usable from stores, hooks, components without framework dependency.
**Rejected:** Types inside React context (couples type to framework).
**Impact:** Framework-independent.

### D-12 — Barrel per domain + top-level barrel
**Decision:** Every domain directory has an `index.ts` re-exporting all types. The top-level `core/types/index.ts` re-exports all domains.
**Reason:** Consumers import `from '@/core/types'` (broad) or `from '@/core/types/api'` (narrow). Tree-shaking drops unused types.
**Rejected:** Only top-level barrel (no tree-shaking granularity), only per-domain (no convenience import).
**Impact:** Both broad and narrow import paths.

### D-13 — Naming convention
**Decision:** Types are PascalCase nouns or noun phrases. Suffixes indicate role: `XxxDTO`, `XxxParams`, `XxxState`, `XxxEvent`, `XxxPayload`, `XxxConfig`, `XxxPreferences`.
**Reason:** Consumers can infer intent from the suffix. `LoginRequest` is clearly a request DTO.
**Rejected:** Hungarian notation (`ILoginRequest`), bare nouns without suffix.
**Impact:** Self-documenting.

| Suffix | Example | Usage |
|---|---|---|
| `DTO` | `UserDTO` | Backend response shape |
| `Request` | `LoginRequest` | API request body |
| `Response` | `LoginResponse` | API response body |
| `Params` | `ListParams` | URL query parameters |
| `State` | `FormState<T>` | State machine |
| `Event` | `NotificationEvent` | WebSocket event |
| `Payload` | `PollUpdatePayload` | Event payload |
| `Config` | `AppConfig` | Configuration |
| `Preferences` | `NotificationPreferences` | User preferences |

### D-14 — Named exports only
**Decision:** Every type is a named export. No `export default`.
**Reason:** Named exports are refactor-safe, discoverable, and consistent with the rest of the codebase.
**Rejected:** Default exports (rename collisions, poor IDE support).
**Impact:** Consistent.

### D-15 — No type duplication between `core/api/types.ts` and `core/types/api/`
**Decision:** `core/api/types.ts` is the only exception — it holds API client-specific types (not shared contracts). It re-exports from `core/types/api/` for back-compat.
**Reason:** API client types (`AxiosInstance` config, interceptor types) belong in `core/api/`. Shared contracts belong in `core/types/api/`.
**Rejected:** Merge both (cross-concern coupling).
**Impact:** Clean separation.

### D-16 — Module types extend, never duplicate
**Decision:** If a module needs a type that extends a shared contract, it extends via `interface` or `type` intersection. It never copies the shared type.
**Reason:** Prevents drift; shared type changes propagate.
**Rejected:** Copy-paste (drift), type inheritance via class (runtime).
**Impact:** Consistent.

### D-17 — No circular dependencies between type directories
**Decision:** Types never import across sibling directories. If two domains share a primitive, it lives in `core/types/common/`.
**Reason:** Circular dependencies cause compile order issues.
**Rejected:** Cross-domain imports (cycles).
**Impact:** Predictable compile order.

### D-18 — Type tests are compile-time assertions
**Decision:** Use `expectTypeOf` (vitest) or type-level assertions (`// @ts-expect-error` patterns) in `__tests__/type.test.ts` files.
**Reason:** Zero runtime; catches type regressions.
**Rejected:** Runtime property checks (duplicate work).
**Impact:** Fast feedback.

### D-19 — Validation types are contract-only
**Decision:** `core/types/forms/` defines `FormState`, `FieldError`, `SubmissionState` — the shape of validation state. Validation *logic* lives in `core/utils/validation/`.
**Reason:** Separation of contract from implementation.
**Rejected:** Validation logic inside type files.
**Impact:** Clean separation.

### D-20 — Configuration types are compile-time safe
**Decision:** `AppConfig`, `FeatureFlags`, `Environment` are fully typed enums (string literals) and records. No string-indexed access without a key.
**Reason:** Compile-time safety for config access; invalid keys are caught at build time.
**Rejected:** `Record<string, unknown>` (no safety).
**Impact:** Safe config access.

### D-21 — Notification types distinguish in-app from push
**Decision:** `InAppNotification` and `PushNotification` share `BaseNotification` but diverge for in-app-only fields (actionUrl, dismissable).
**Reason:** Accurate modeling; push and in-app have different capabilities.
**Rejected:** Union type with discriminant (leaky abstraction).
**Impact:** Accurate.

### D-22 — Analytics types are display-oriented, not calculation-oriented
**Decision:** `Stat`, `TimeSeries`, `Trend`, `Comparison`, `Metric` describe *display shapes* — what the UI renders. Calculation logic lives in modules.
**Reason:** Analytics service returns pre-aggregated data. Frontend only formats and displays.
**Rejected:** Calculation-oriented types (would imply frontend does math).
**Impact:** Faithful to backend.

### D-23 — Routing types derive from the route registry shape
**Decision:** `RouteMetadata`, `Breadcrumb`, `RouteParams` match the registry's `RouteNode` shape in `core/routing/registry/types.ts`. `core/types/routing/` re-exports for consumers that don't want to depend on the registry internals.
**Reason:** Single source of route shape truth; convenient import path.
**Rejected:** Duplicate type definitions (drift).
**Impact:** Consistent.

### D-24 — Utility types are generic helpers, not domain models
**Decision:** `Result<T, E>`, `Optional<T>`, `Nullable<T>`, `Dictionary<K, V>`, `DeepPartial<T>`, `ValueObject<T>` are fully generic. They exist to reduce boilerplate across all domains.
**Reason:** Every domain needs `Optional`, `Nullable`, etc. Centralizing prevents redefinition.
**Rejected:** Per-domain redefinition.
**Impact:** Reduced boilerplate.

---

## 6. Proposed Types Architecture

### 6.1 Folder Organization

```
src/core/types/
├── context.md                       this file
├── index.ts                         barrel (broad surface)
├── api/                             API request/response contracts
│   ├── index.ts
│   ├── pagination.ts                OffsetPage<T>, CursorPage<T>, OffsetParams, CursorParams
│   ├── response.ts                  ApiResponse<T>, ApiListResponse<T>, CreatedResponse, EmptyBody, ApiStatus
│   ├── error.ts                     ApiErrorShape, ErrorCode, ApiErrorResponse
│   ├── sort.ts                      SortDirection, SortParams, SortOption, SortState
│   ├── filter.ts                    FilterParams, FilterOption, FilterState, DateRangeFilter, NumericRangeFilter
│   ├── paginationRequest.ts         ListRequest, InfiniteListRequest, PaginationRequest
│   └── metadata.ts                  ResponseMeta, ListMeta, ApiMetadata
├── common/                          Shared primitives used across all domains
│   ├── index.ts
│   ├── branded.ts                   Iso8601Date, Id<TBrand>, BrandedId<TBrand>, asId
│   ├── roles.ts                     SpandanRole, RoleUnion, RoleInfo
│   ├── entity.ts                    Timestamps, SoftDeletable, Auditable
│   └── async.ts                     AsyncState, LoadingState, ErrorState
├── auth/                            Authentication contracts
│   ├── index.ts
│   ├── user.ts                      AuthUser, UserProfile, UserPreferences
│   ├── tokens.ts                    AuthTokens, TokenPayload
│   └── auth.ts                      LoginRequest, LoginResponse, RegisterRequest, AuthState
├── ws/                              WebSocket event contracts
│   ├── index.ts
│   ├── connection.ts                ConnectionState, ConnectionStatus, ReconnectStrategy
│   ├── events.ts                    EventEnvelope<T>, WsEvent, NotificationEvent, PollEvent
│   ├── topics.ts                    Topic, TopicSubscription, TopicMap
│   └── payloads.ts                  NotificationPayload, PollUpdatePayload, SessionPayload
├── analytics/                       Analytics display contracts
│   ├── index.ts
│   ├── stat.ts                      Stat, StatValue, StatTrend
│   ├── timeSeries.ts               TimeSeriesPoint, TimeSeries, TimeRange, Granularity
│   ├── trend.ts                     Trend, TrendDirection, TrendComparison
│   ├── comparison.ts               Comparison, ComparisonGroup, Benchmark
│   └── metric.ts                    Metric, MetricCard, MetricCategory, MetricThreshold
├── notifications/                   Notification contracts
│   ├── index.ts
│   ├── notification.ts              BaseNotification, InAppNotification, PushNotification, NotificationType
│   ├── preferences.ts              NotificationPreferences, ChannelPreferences, DigestPreferences
│   ├── toast.ts                     Toast, ToastType, ToastPosition, ToastAction
│   ├── alert.ts                     Alert, AlertSeverity, AlertCategory
│   └── badge.ts                     BadgeCount, BadgeType, BadgeUpdate
├── ui/                              UI component contracts
│   ├── index.ts
│   ├── theme.ts                     Theme, ThemeMode, ThemeColorScheme, ThemeToken
│   ├── breakpoint.ts               Breakpoint, BreakpointMap, ViewportInfo
│   ├── dialog.ts                    DialogState, DialogConfig, DialogSize
│   ├── modal.ts                     ModalState, ModalConfig, ModalSize
│   ├── drawer.ts                    DrawerState, DrawerConfig, DrawerPlacement
│   ├── table.ts                     TableState, TableColumn, TableSort, TableFilter, TableSelection
│   └── selection.ts                 SelectionState, SelectionMode, SelectionRange
├── forms/                           Form infrastructure contracts
│   ├── index.ts
│   ├── formState.ts                FormState<T>, FormField<T>, FormSection
│   ├── fieldError.ts               FieldError, FieldErrors<T>, ValidationResult
│   └── submission.ts               SubmissionState, SubmissionStatus, SubmissionResult<T>
├── config/                          Configuration contracts
│   ├── index.ts
│   ├── appConfig.ts                AppConfig, AppConfigKey, RuntimeConfig
│   ├── featureFlags.ts             FeatureFlags, FeatureFlag, FlagState
│   └── environment.ts              Environment, EnvironmentType, BuildInfo
├── routing/                         Routing contracts
│   ├── index.ts
│   ├── routeMetadata.ts            RouteMetadata, RouteNode, RouteGuard
│   ├── breadcrumb.ts               Breadcrumb, BreadcrumbItem, BreadcrumbSource
│   └── routeParams.ts              RouteParams, QueryParams, ParamSchema
├── utility/                         Generic helper types
│   ├── index.ts
│   ├── result.ts                    Result<T, E>, Ok<T>, Err<E>
│   ├── optional.ts                  Optional<T>, Some<T>, None
│   ├── nullable.ts                  Nullable<T>, Nullish<T>
│   ├── dictionary.ts               Dictionary<K, V>, ReadonlyDictionary<K, V>
│   ├── deepPartial.ts              DeepPartial<T>, DeepReadonly<T>
│   └── valueObject.ts              ValueObject<T>, Entity<T>, Aggregate<T>
└── __tests__/                       Compile-time type tests
    ├── api.test.ts
    ├── ws.test.ts
    ├── utility.test.ts
    └── common.test.ts
```

### 6.2 Dependency Rules

```
core/types/common        →  (nothing)
core/types/api           →  common
core/types/auth          →  common
core/types/ws            →  common
core/types/analytics     →  common
core/types/notifications →  common
core/types/ui            →  common
core/types/forms         →  common, utility
core/types/config        →  common
core/types/routing       →  common
core/types/utility       →  (nothing)

src/core/api/types.ts    →  core/types/api  (back-compat re-export)
src/core/websocket/store →  core/types/ws
src/modules/authentication →  core/types/auth
```

### 6.3 Naming Convention

| Pattern | Example | Usage |
|---|---|---|
| PascalCase noun | `AuthUser`, `LoginRequest` | DTOs, models, contracts |
| `XxxDTO` | `UserDTO`, `SessionDTO` | Backend response shapes |
| `XxxRequest` | `LoginRequest`, `RegisterRequest` | API request bodies |
| `XxxResponse` | `LoginResponse`, `ApiResponse<T>` | API response bodies |
| `XxxParams` | `OffsetParams`, `ListParams` | URL query parameters |
| `XxxState` | `FormState<T>`, `AuthState` | State machine contracts |
| `XxxEvent` | `NotificationEvent` | WebSocket event types |
| `XxxPayload` | `PollUpdatePayload` | Event payload types |
| `XxxConfig` | `AppConfig` | Configuration types |
| `XxxPreferences` | `NotificationPreferences` | User preferences |
| `XxxStatus` | `SubmissionStatus` | Status unions |
| `XxxType` | `ToastType`, `NotificationType` | Discriminated union tags |

### 6.4 Interface vs Type Alias Strategy

| Use case | Construct |
|---|---|
| DTOs / models | `type` |
| Function signatures | `type` |
| Component props | `type` (or `interface` if extending) |
| Class contracts | `interface` |
| Union / intersection | `type` (required) |
| Mapped / conditional types | `type` (required) |
| Declaration merging | `interface` (rare; avoid) |

### 6.5 Responsibility Boundaries

| Concern | Owner |
|---|---|
| Shared primitives (IDs, dates, roles) | `core/types/common/` |
| API request/response contracts | `core/types/api/` |
| Auth user, session, token contracts | `core/types/auth/` |
| WebSocket event contracts | `core/types/ws/` |
| Analytics display shapes | `core/types/analytics/` |
| Notification contracts | `core/types/notifications/` |
| UI component contracts | `core/types/ui/` |
| Form infrastructure contracts | `core/types/forms/` |
| App configuration contracts | `core/types/config/` |
| Route metadata contracts | `core/types/routing/` |
| Generic utility types | `core/types/utility/` |
| Back-compat shim for api/types.ts | `core/api/types.ts` re-exports from `core/types/api/` |
| Business-specific DTOs | `modules/<role>/<feature>/types.ts` |

### 6.6 Ownership Rules

```
Core type belongs in core/types/    =  used by 2+ features or by infrastructure
Module type belongs in module       =  used by exactly 1 feature / domain
Common type belongs in common/      =  used by 2+ core domains
```

---

## 7. Implementation Plan

### Order of implementation

1. **Phase 2.1 — Complete existing domains**: verify `api/`, `common/`, `errors/`, `auth/` are fully implemented and typecheck.
2. **Phase 2.2 — `ws/`**: ConnectionState, EventEnvelope, topics, subscriptions, payloads.
3. **Phase 2.3 — `analytics/`**: Stat, TimeSeries, Trend, Comparison, Metric.
4. **Phase 2.4 — `notifications/`**: BaseNotification, InAppNotification, PushNotification, preferences, toast, alert, badge.
5. **Phase 2.5 — `ui/`**: Theme, Breakpoint, Dialog, Modal, Drawer, Table, Selection.
6. **Phase 2.6 — `forms/`**: FormState, FieldError, SubmissionState.
7. **Phase 2.7 — `config/`**: AppConfig, FeatureFlags, Environment.
8. **Phase 2.8 — `routing/`**: RouteMetadata, Breadcrumb, RouteParams.
9. **Phase 2.9 — `utility/`**: Result, Optional, Nullable, Dictionary, DeepPartial, ValueObject.
10. **Phase 2.10 — `api/metadata.ts`**: ResponseMeta, ListMeta, ApiMetadata.
11. **Phase 2.11 — Update top-level barrel**: re-export all 12+ domains.
12. **Phase 2.12 — Back-compat shim**: `core/api/types.ts` re-exports from `core/types/api/`.
13. **Phase 2.13 — Type tests**: compile-time assertions for key contracts.
14. **Phase 2.14 — Validation**: typecheck + lint.

### Files to create

```
src/core/types/ws/index.ts
src/core/types/ws/connection.ts
src/core/types/ws/events.ts
src/core/types/ws/topics.ts
src/core/types/ws/payloads.ts

src/core/types/analytics/index.ts
src/core/types/analytics/stat.ts
src/core/types/analytics/timeSeries.ts
src/core/types/analytics/trend.ts
src/core/types/analytics/comparison.ts
src/core/types/analytics/metric.ts

src/core/types/notifications/index.ts
src/core/types/notifications/notification.ts
src/core/types/notifications/preferences.ts
src/core/types/notifications/toast.ts
src/core/types/notifications/alert.ts
src/core/types/notifications/badge.ts

src/core/types/ui/index.ts
src/core/types/ui/theme.ts
src/core/types/ui/breakpoint.ts
src/core/types/ui/dialog.ts
src/core/types/ui/modal.ts
src/core/types/ui/drawer.ts
src/core/types/ui/table.ts
src/core/types/ui/selection.ts

src/core/types/forms/index.ts
src/core/types/forms/formState.ts
src/core/types/forms/fieldError.ts
src/core/types/forms/submission.ts

src/core/types/config/index.ts
src/core/types/config/appConfig.ts
src/core/types/config/featureFlags.ts
src/core/types/config/environment.ts

src/core/types/routing/index.ts
src/core/types/routing/routeMetadata.ts
src/core/types/routing/breadcrumb.ts
src/core/types/routing/routeParams.ts

src/core/types/utility/index.ts
src/core/types/utility/result.ts
src/core/types/utility/optional.ts
src/core/types/utility/nullable.ts
src/core/types/utility/dictionary.ts
src/core/types/utility/deepPartial.ts
src/core/types/utility/valueObject.ts

src/core/types/api/metadata.ts

src/core/types/__tests__/api.test.ts
src/core/types/__tests__/ws.test.ts
src/core/types/__tests__/utility.test.ts
src/core/types/__tests__/common.test.ts
```

### Files to modify

| File | Change |
|---|---|
| `src/core/types/index.ts` | Add re-exports for ws, analytics, notifications, ui, forms, config, routing, utility |
| `src/core/api/types.ts` | Make it a back-compat shim re-exporting from `core/types/api/` + keep api-client-specific types |
| `src/core/websocket/store.ts` | After type migration, import from `core/types/ws/` |

### Files to remove

None. Old paths become back-compat shims.

### Dependencies (no new third-party packages)
- TypeScript 5.x — already installed
- vitest (for type tests) — already installed
- No new deps required

### Integration Points

1. **`src/core/api/types.ts`** — re-exports from `core/types/api/` for back-compat.
2. **`src/core/websocket/store.ts`** — imports `ConnectionState` from `core/types/ws/`.
3. **`src/core/websocket/eventDispatcher.ts`** — imports `EventEnvelope<T>` from `core/types/ws/`.
4. **`src/modules/authentication/store.ts`** — uses `core/types/auth/AuthState`.
5. **`src/core/routing/registry/types.ts`** — cross-references `core/types/routing/RouteMetadata`.
6. **`src/core/state/stores/authStore.ts`** — uses `core/types/auth/AuthUser`, `AuthTokens`.
7. **`src/core/state/queryKeys.ts`** — uses `core/types/api/OffsetPage`, `CursorPage`.

---

## 8. Backend Compatibility Strategy

| Backend service | Frontend type | Action |
|---|---|---|
| **Authentication Service** (8081) | `AuthUser`, `AuthTokens`, `TokenPayload`, `LoginRequest`, `LoginResponse`, `RegisterRequest` | `core/types/auth/` mirrors existing DTOs |
| **API Platform / Gateway** (8080) | `OffsetPage<T>`, `CursorPage<T>`, `ApiResponse<T>`, `ApiErrorShape`, `SortParams`, `FilterParams` | `core/types/api/` mirrors existing contracts |
| **Analytics Service** (8086) | `Stat`, `TimeSeries`, `Trend`, `Comparison`, `Metric` | `core/types/analytics/` for display only |
| **Polling Service** (8082) | Poll DTOs are module-specific; pagination uses `core/types/api/` | Shared contracts only |
| **Notification Service** (8087) | `BaseNotification`, `NotificationPreferences`, `BadgeCount` | `core/types/notifications/` for REST + WS |
| **Realtime Communication Service** (8090) | `ConnectionState`, `EventEnvelope<T>`, `Topic` | `core/types/ws/` for STOMP contracts |
| **Question Review Service** (8084) | DTOs are module-specific; pagination uses `core/types/api/` | Shared contracts only |
| **Response Service** (8085) | Answer submission DTOs are module-specific | Shared contracts only |
| **Reporting Service** (8088) | Report metadata DTOs are module-specific; download uses `core/types/api/` | Shared contracts only |
| **Recording Service** (8091) | Recording DTOs are module-specific | Shared contracts only |
| **Transcript Service** | Transcript DTOs are module-specific; WS uses `core/types/ws/` | Shared contracts only |

**No backend contract is modified.** All types faithfully represent existing backend shapes.

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| **Type sprawl** — too many small directories | Per-domain folders; barrel re-exports; one canonical home |
| **Naming drift** — inconsistent suffixes | Convention (D-13); code review enforces |
| **Circular imports** — sibling type directories cross-import | D-17: no cross-domain imports; shared primitives in `common/` |
| **Backend DTO drift** — API changes without frontend update | Type-only layer reduces surface; Phase 3 validation catches |
| **Over-engineering** — too many generic abstractions | Utility types are opt-in; not every endpoint needs `Result<T,E>` |
| **Bundle size** — types are compile-time only | Types are erased; zero runtime cost |
| **Module copies type instead of importing** | Code review; lint rule for banned module-level type copies |
| **Enum vs literal union confusion** | D-4: literal unions preferred; enum only when backend enum is mirrored |

---

## 10. Future Improvements

- **Zod/Valibot schemas** for runtime validation — schemas co-located with types in a future `core/schemas/` directory.
- **OpenAPI codegen** via `openapi-typescript` to auto-generate DTOs from backend OpenAPI spec.
- **Type-safe search params** generated from `RouteParams` schemas.
- **Type test automation** — CI step that runs `vitest typecheck` on type-level tests.

---

## 11. Recommended Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

| ID | Title | Problem | Recommendation | Benefits | Trade-offs | Impact |
|---|---|---|---|---|---|---|
| **RE-TP-1** | OpenAPI codegen | DTOs drift from backend | `openapi-typescript` at build time generates `core/types/api/` | Zero drift; always current | Build complexity; backend must serve OpenAPI spec | High |
| **RE-TP-2** | Zod schema integration | No runtime validation | Co-locate `z.object(...)` schemas with types in `core/schemas/` | Parse + type from one source | Bundle size (~4KB gzipped) | Medium |
| **RE-TP-3** | Type-safe search params | URL params are `string` maps | Generate `ParamSchema` types from route definitions | Fully typed URL state | Route registry coupling | Medium |
| **RE-TP-4** | Branded `Iso8601Date` | Date strings are indistinguishable from plain strings | Brand `Iso8601Date` with `__brand` like `Id` | Catch date/string errors at compile time | Every API response needs `asIsoDate()` coercion | Low |
| **RE-TP-5** | `satisfies`-based type guards | No type narrowing for API responses | `satisfies ApiResponse<T>` patterns in tests | Narrow without assertion functions | Unfamiliar pattern | Low |
| **RE-TP-6** | Template literal param types | Route params are manually typed | `Route<'/teacher/sessions/:id'>` extracts params | Compile-time route param safety | Complex template literal types; compile-time cost | Low |

---

## 12. Validation Checklist (criteria for Phase 3)

- ✓ Frontend architecture respected (`core/types/` under `src/core/`)
- ✓ Folder structure respected
- ✓ Types remain platform infrastructure (no runtime, no logic, no React)
- ✓ No business logic introduced
- ✓ Backend compatibility preserved (types mirror backend, never alter)
- ✓ Strict TypeScript maintained (no `any`, no `unknown` shortcuts)
- ✓ Shared contracts centralized in `core/types/`
- ✓ No duplicate types (one source per contract)
- ✓ Security considered (auth contract types, permission models)
- ✓ Performance considered (type-only, erased at compile time)
- ✓ Accessibility considered (theme, breakpoint, reduced-motion types exist)
- ✓ No architectural violations (no cross-domain imports, no module dependencies)

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
