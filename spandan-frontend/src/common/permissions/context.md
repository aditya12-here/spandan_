# Spandan Frontend Permissions Architecture — Context

> Phase 1 deliverable — Architecture analysis, engineering decisions, and implementation plan.
> Phase 2 will produce the production-ready code based on this document.

---

## 1. Overview

### Purpose
Produce the engineering implementation plan for the **Frontend Permissions Architecture** of the Spandan platform. The Permissions Architecture is the **shared authorization layer** — every role check, permission guard, conditional render, navigation filter, and route protection flows through `common/permissions/`. Unlike business logic (which lives in modules), permissions are **pure infrastructure** — they define who can see what, where they can navigate, and which features are available.

This architecture must describe how the frontend:

- Models roles (`STUDENT`, `TEACHER`, `ADMIN`) and the permission strings each role possesses.
- Registers every permission string in a central, typed registry.
- Exposes reusable React hooks (`useCan`, `useRole`, `usePermissions`) and components (`Can`, `RoleGate`, `PermissionGate`) for conditional rendering.
- Integrates with the existing route guard system (`permission` guard kind in `RouteGuard`).
- Integrates with the existing navigation filtering system (`permissionFilteredNav`, `filterByRole`).
- Determines the correct workspace after authentication.
- Caches permission checks to minimize re-renders.
- Remains backend-faithful — the backend is the source of truth; frontend permissions improve UX only.

### Objectives
1. **One canonical location** — `common/permissions/` for every shared permission contract, helper, hook, and component.
2. **Strictly-typed** — permission strings are literal unions; no `string`-indexed access without a key.
3. **Reusable** — modules consume permission infrastructure; they never redefine it.
4. **Backend-faithful** — permission strings mirror backend claim names where they exist; frontend never bypasses backend authorization.
5. **Performant** — minimal re-renders; permission maps are cached and memoized.
6. **Accessible** — disabled states are screen-reader-announceable; hidden content is removed from tab order.

### Scope
- Permission models (role definitions, permission definitions, permission groups, permission hierarchy)
- Permission registry (central permission registry with identifiers, descriptions, categories, dependency rules)
- Permission helpers (permission checks, role checks, access helpers, visibility helpers)
- Component permissions (`<Can>`, `<RoleGate>`, `<PermissionGate>` — show, hide, disable, read-only)
- Navigation permissions (sidebar, menus, breadcrumbs, tabs, workspace switching)
- Route permissions (route metadata, route guards, role validation, unauthorized redirects)
- State integration (permission state, session updates, role changes, cache invalidation)
- Workspace determination (auto-route after auth, multi-role workspace selector)

**Out of scope (this prompt):**
- Backend authorization logic — frozen
- Business workflows — those live in modules
- Attribute-Based Access Control (ABAC) — deferred to recommended enhancements
- Dynamic permission generation — deferred
- Permission analytics / audit tooling — deferred
- Multi-tenant permission isolation — deferred

---

## 2. Existing Architecture Analysis

### Current Permissions State

| Location | What's there | Notes |
|---|---|---|
| `src/core/types/common/roles.ts` | `SpandanRole = 'student' \| 'teacher' \| 'admin'` | Lowercase; contract layer only; not consumed by guards |
| `src/core/state/stores/authStore.ts` | `SpandanRole = 'ADMIN' \| 'TEACHER' \| 'STUDENT'` | Uppercase; **runtime source of truth** |
| `src/core/routing/registry/types.ts` | `RouteGuard` with `{ kind: 'role'; allow: SpandanRole[] }` and `{ kind: 'permission'; permission: string }` | Role guard works; permission guard is a no-op fallback to AuthGuard |
| `src/core/routing/guards/RoleGuard.tsx` | Checks `allow.includes(user.role)`; cross-role redirect for ADMIN viewing TEACHER pages | Working |
| `src/core/routing/guards/AuthGuard.tsx` | Checks `user` is non-null; redirects to `/login` | Working |
| `src/core/routing/guards/GuestGuard.tsx` | If logged in, redirects to `WORKSPACE_LANDING[role]` | Working |
| `src/core/routing/guards/GuardComposer.tsx` | Composes guards left-to-right; permission kind falls back to AuthGuard | Partial — permission guard not wired |
| `src/core/navigation/utils/permissionHelpers.ts` | `usePermissionFilteredNav`, `filterByRole`, `isVisibleTo`, `withRoleCheck` | Role-based only; no granular permission support |
| `src/core/navigation/registry/navTypes.ts` | `NavItem` with optional `roles?: SpandanRole[]` | Role arrays for filtering |
| `src/core/layout/workspace-layout/` | Defense-in-depth role check: `user.role !== role` | Working |
| `src/core/layout/sidebar/` | Uses workspace-specific nav lists with role filtering | Working |
| `src/common/permissions/` | **Does not exist** | This is the target directory |
| `WORKSPACE_LANDING` map | `{ STUDENT: '/student/home', TEACHER: '/teacher/dashboard', ADMIN: '/admin/dashboard' }` | Working |

### Strengths
- Role-based access control for workspaces is fully implemented and working (AuthGuard, RoleGuard, SessionGuard, GuestGuard, GuardComposer).
- Navigation filtering by role exists (`filterByRole`, `usePermissionFilteredNav`) and is used by Sidebar, Quick Actions, Command Palette.
- Admin cross-role access to TEACHER workspace is handled explicitly.
- Session management (refresh, expiry detection, cross-tab sync, expiry dialog) is thorough.
- Guard composition is explicit and extensible — the `permission` guard kind already exists in `RouteGuard` as a future slot.
- Backend authorization is acknowledged as the source of truth (RoleAuthorizationFilter on the gateway).
- Workspace determination after login uses `WORKSPACE_LANDING[role]` — clean mapping.
- The `modules/authentication/store.ts` acts as a stable import surface for auth state.

### Weaknesses
1. **No `common/permissions/` directory** — the target folder does not exist; no permission infrastructure is centralized.
2. **No granular permission system** — only role-based checks exist. There is no way to gate a specific feature (e.g., "export reports") within a workspace.
3. **Permission guard is a no-op** — the `permission` kind in `RouteGuard` falls back to `AuthGuard`, meaning per-route permission strings (`quiz.review`, `analytics.export`) are not enforced.
4. **Navigation filtering is role-only** — `filterByRole` checks `item.roles` but has no concept of granular permissions.
5. **No permission registry** — there is no central definition of what permissions exist, their descriptions, or their categories.
6. **No typed permission strings** — the `permission` field in `RouteGuard` is `string`, not a union. Typo risk.
7. **No permission hooks** — no `useCan(permission)`, `usePermissions()`, `useRole()` hooks for components.
8. **No permission components** — no `<Can permission="...">`, `<RoleGate role="...">`, `<PermissionGate>` wrappers for conditional rendering.
9. **No permission caching** — role checks re-evaluate on every render; no memoization.
10. **No test coverage** — no unit tests for permission logic.
11. **Role type discrepancy** — `core/types/common/roles.ts` uses lowercase (`'student'`), auth store uses uppercase (`'STUDENT'`). Guards use the uppercase version, creating confusion for consumers that import from `core/types/common/`.

### Compatibility Analysis
| Concern | Status |
|---|---|
| Role-based auth for workspaces | ✅ Fully implemented |
| Route guard composition | ✅ GuardComposer + 5 guard types |
| Navigation role filtering | ✅ `filterByRole`, `usePermissionFilteredNav` |
| Admin cross-role access | ✅ Explicit in route registry |
| Session management | ✅ Refresh, expiry, cross-tab |
| Granular permission system | ❌ Missing |
| Typed permission registry | ❌ Missing |
| Permission hooks & components | ❌ Missing |
| Permission route guard | ⚠️ Kind exists as no-op |

---

## 3. Relevant Backend Analysis

### Authentication Service (8081)

The Auth Service is the source of truth for all role and permission information.

| Endpoint | Purpose | Role/Permission Data |
|---|---|---|
| `POST /api/v1/auth/login` | Authenticate user | Returns role (`ADMIN`, `TEACHER`, `STUDENT`) in JWT + response body |
| `POST /api/v1/auth/refresh` | Refresh access token | Returns same role claim |
| `GET /api/v1/auth/me` | Fetch profile | Returns user object with role |

**Role model:**
- Three roles: `ADMIN`, `TEACHER`, `STUDENT`
- Each user has exactly one primary role
- Roles are assigned by the backend, never by the frontend
- The frontend must never trust a user-selected role during login

**Frontend integration points:**
- `useAuthStore` holds the authenticated user and role
- Login response includes `LoginResponse.user.role`
- The frontend uses the role for workspace routing, nav filtering, and guard evaluation
- The backend's `RoleAuthorizationFilter` enforces role-based access on every request
- Frontend permissions are UX-only; the backend is always the final authority

**No granular permission model on the backend:**
- Currently, the backend only provides role-level authorization via the gateway's `RoleAuthorizationFilter`
- There is no per-endpoint permission claim (e.g., `analytics:export`) in the JWT
- The frontend will define its own permission strings for UX gating, independent of the backend's authorization model

---

## 4. Gap Analysis

### Current vs Required

| Dimension | Current | Required |
|---|---|---|
| Role-based workspace gating | ✅ AuthGuard + RoleGuard + SessionGuard | ✅ Keep; permission guard augments |
| Granular feature gating | ❌ No permission system | ✅ `<Can permission="analytics:export">` |
| Central permission registry | ❌ None | ✅ `permissions/registry.ts` with typed strings |
| Permission route guard | ⚠️ No-op fallback to AuthGuard | ✅ Wired to check permission string |
| Navigation permission filtering | ❌ Role-only | ✅ + Granular permission filter |
| Permission hooks | ❌ None | ✅ `useCan()`, `useRole()`, `usePermissions()` |
| Permission components | ❌ None | ✅ `<Can>`, `<RoleGate>`, `<PermissionGate>` |
| Permission caching | ❌ Re-evaluates every render | ✅ Memoized selectors |
| Typed permission strings | ❌ `string` type | ✅ Literal union `Permission` |
| Multi-role workspace selector | ❌ Not needed (single role per user) | ⚠️ Keep as recommended enhancement |
| Role type consistency | ⚠️ Lowercase + uppercase | ✅ Bridge in shared layer |
| Tests | ❌ None | ✅ Unit tests for all helpers |

### Architecture Gaps
- No canonical location for permission infrastructure (`common/permissions/` doesn't exist)
- No explicit policy on when to use role check vs permission check
- No permission naming convention documented
- Permission guard kind exists but is not wired to any permission evaluation logic

### Security Gaps
- Permission guard is a no-op — a route with a `permission` guard currently passes unrestricted
- Navigation items with `roles` array are the only UX gating; missing items are a UX risk (not a security risk — backend enforces authorization)

### Performance Gaps
- `filterByRole` runs on every nav render with no memoization
- Guard re-evaluation on every route change is acceptable (route changes are infrequent)
- Workspace layout performs role check on every workspace render

### Scalability Gaps
- Adding a new permission today would require: (1) defining the string, (2) wiring it to a component check, (3) no central registry to validate against
- Adding a new role in the future would require changes across guards, nav, workspace layout, and auth store

### Maintainability Gaps
- No permission documentation — a new team member cannot discover what permissions exist
- No permission naming convention — risk of inconsistent strings like `edit-question` vs `question:edit`

---

## 5. Engineering Decisions

> 28 decisions. Each: Decision → Reason → Alternatives → Rejected → Impact.

### D-1 — `common/permissions/` is the canonical home for all permission infrastructure
**Decision:** Every shared permission contract, helper, hook, and component lives under `src/common/permissions/`. Modules never redefine a permission check that exists here.
**Reason:** One source of truth; no duplication; consistent import path.
**Rejected:** Permission helpers in `core/utils/` (cross-concern coupling), per-module permission files (drift).
**Impact:** Centralized; discoverable.

### D-2 — Folder organization: models, registry, hooks, components, utils, tests
**Decision:**
```
src/common/permissions/
├── context.md                       this file
├── index.ts                         barrel
├── models.ts                        SpandanRole, Permission, PermissionCheck, RoleMap
├── registry.ts                      PermissionRegistry, ALL_PERMISSIONS, permission metadata
├── permissionMap.ts                 Role → Permission[] mapping
├── hooks/
│   ├── useCan.ts                    useCan(permission): boolean
│   ├── useRole.ts                   useRole(): SpandanRole
│   └── usePermissions.ts           usePermissions(): Permission[]
├── components/
│   ├── Can.tsx                      <Can permission="..." fallback={<Disabled />}>
│   ├── RoleGate.tsx                 <RoleGate role="..." fallback={...}>
│   └── PermissionGate.tsx          <PermissionGate permissions={[...]} mode="all|any">
├── utils/
│   ├── can.ts                       can(user, permission): boolean (pure function)
│   ├── filterByPermission.ts       filterByPermission(items, permission): filtered items
│   └── hasRole.ts                  hasRole(user, role): boolean (pure function)
├── navigation/
│   ├── permissionFilteredNav.ts    Enhanced nav filtering with granular permissions
│   └── workspaceDetermination.ts   Auto-route to workspace, multi-role fallback
├── integration/
│   ├── routeGuard.ts               Wire permission guard kind in GuardComposer
│   └── store.ts                    Permissions slice in auth store (derived state)
└── __tests__/
    ├── can.test.ts
    ├── filterByPermission.test.ts
    ├── permissionMap.test.ts
    └── integration.test.ts
```
**Reason:** Predictable; consumers know which file to open for each concern.
**Rejected:** Flat file list (unorganizable at scale).
**Impact:** Predictable.

### D-3 — Permission string format: `domain:action`
**Decision:** All permission strings follow `domain:action` format, e.g. `analytics:view`, `session:create`, `question:edit`, `report:export`.
**Reason:** Domain prefix groups related permissions; action suffix is concise. Matches common authorization schemes (CASL, Amazon IAM).
**Rejected:** `domain.action` (dot can conflict with object paths), camelCase `viewAnalytics` (no grouping), single word `view` (too ambiguous).
**Impact:** Self-documenting; groupable; parseable.

| Domain | Permissions |
|---|---|
| `session` | `session:view`, `session:create`, `session:end`, `session:participate` |
| `analytics` | `analytics:view`, `analytics:export` |
| `question` | `question:view`, `question:create`, `question:edit`, `question:delete`, `question:approve` |
| `report` | `report:view`, `report:export` |
| `notification` | `notification:view`, `notification:manage` |
| `student` | `student:view`, `student:manage` |
| `user` | `user:view`, `user:manage` |
| `workspace` | `workspace:access` |

### D-4 — Permission is a string literal union
**Decision:** `export type Permission = 'session:view' | 'session:create' | ...` — a string literal union. Not an enum. Not a plain string.
**Reason:** Literal unions are compile-time safe, zero runtime cost, tree-shakable, and provide autocomplete.
**Rejected:** `enum` (runtime objects, non-tree-shakable), plain `string` (typo risk).
**Impact:** Strict; zero runtime.

### D-5 — Role is a string literal union matching the runtime format
**Decision:** `export type SpandanRole = 'STUDENT' | 'TEACHER' | 'ADMIN'` — uppercase, matching the auth store's runtime format.
**Reason:** The runtime store (`authStore.ts`) uses uppercase. Guards, navigation, and workspace layout all use uppercase. Matching the runtime avoids transformation overhead and confusion.
**Rejected:** Lowercase (requires transformation everywhere; adds cost and risk), mixed (inconsistent).
**Impact:** Consistent with runtime; no transformation needed.

### D-6 — Role-to-Permission mapping is a hardcoded record
**Decision:** `PermissionMap: Record<SpandanRole, Permission[]>` is a static TypeScript record in `permissionMap.ts`. Each role maps to the permissions it possesses.
**Reason:** The backend currently only returns roles, not permission claims. A hardcoded map is simple, testable, and easy to audit. If the backend adds permission claims in the future, the map can become a derived/computed structure.
**Rejected:** Fetch permissions from backend (backend doesn't support it yet), compute from role name dynamically (magic).
**Impact:** Simple; auditable; easy to change.

### D-7 — Permission registry is a typed const array
**Decision:** `ALL_PERMISSIONS` is a `const` array of permission objects, each with `id`, `label`, `description`, `category`, and `dependencies`.
**Reason:** A central registry enables autocomplete, documentation generation, and validation. A `const` array produces the literal union type for `Permission`.
**Rejected:** Plain string union without metadata (no docs), JSON file (no type safety).
**Impact:** Self-documenting; safe.

### D-8 — `can()` is a pure function
**Decision:** `can(user, permission): boolean` takes a user (or null) and a permission string; returns boolean. No hooks, no state, no side effects.
**Reason:** Pure functions are testable, tree-shakeable, and composable. Hooks wrap pure functions, not the other way around.
**Rejected:** Only hooks (not usable in non-React contexts like route guards).
**Impact:** Testable; usable everywhere.

### D-9 — `useCan()` is a React hook wrapping `can()`
**Decision:** `useCan(permission): boolean` reads the current user from `useAuthStore` and calls `can()`. Returns boolean. Memoized via `useMemo`.
**Reason:** Components use hooks. The hook abstracts the store subscription and memoization.
**Rejected:** Inline `useAuthStore` + `can()` call in every component (duplication).
**Impact:** Ergonomics; DRY.

### D-10 — `useRole()` reads from the auth store
**Decision:** `useRole(): SpandanRole | null` reads `user.role` from `useAuthStore` via a selector. Returns `null` when unauthenticated.
**Reason:** Single source of truth for the current role. Re-renders only when role changes.
**Rejected:** `useAuthStore((s) => s.user?.role)` inline everywhere (duplication).
**Impact:** Consistent; minimal re-renders.

### D-11 — `usePermissions()` returns all permissions for the current role
**Decision:** `usePermissions(): Permission[]` reads the user's role from the store and returns the full permission list from the `PermissionMap`. Memoized.
**Reason:** Useful for permission debugging, bulk checks, and passing permission lists to child components.
**Rejected:** Inline map lookup (duplication).
**Impact:** Convenience.

### D-12 — `<Can>` component with `fallback` render prop
**Decision:** `<Can permission="..." fallback={<DisabledButton />}> <Button /> </Can>`. If `can(user, permission)` is true, renders children. Otherwise, renders `fallback` (or nothing).
**Reason:** Declarative conditional rendering. The `fallback` prop enables accessible disabled states (show disabled button instead of hiding it).
**Rejected:** Only hiding (bad UX for disabled features), only disabling (can't handle hidden items).
**Impact:** Flexible; accessible.

### D-13 — `<RoleGate>` component for role-based rendering
**Decision:** `<RoleGate role="TEACHER" fallback={<p>Access denied</p>}> <TeacherContent /> </RoleGate>`. Checks `hasRole(user, role)`.
**Reason:** Convenient wrapper for role-specific sections. More explicit than `<Can>` for role-only checks.
**Rejected:** Only use `<Can>` (permission checks are more verbose for pure role checks).
**Impact:** Explicit; simple.

### D-14 — `<PermissionGate>` for multi-permission checks
**Decision:** `<PermissionGate permissions={['session:create', 'session:end']} mode="all" fallback={...}>`. `mode` is `'all'` (every permission required) or `'any'` (at least one required).
**Reason:** Complex feature gating often requires multiple permissions. `mode` covers AND/OR semantics.
**Rejected:** Chained `<Can>` components (verbose, nested).
**Impact:** Composable.

### D-15 — Permission route guard integration: wire `permission` kind in GuardComposer
**Decision:** When `guard.kind === 'permission'`, evaluate `can(user, guard.permission)`. If false, redirect to `/unauthorized`.
**Reason:** The `permission` guard kind already exists in `RouteGuard` as a no-op. Wiring it requires minimal changes: add a `PermissionGuard` component to `core/routing/guards/` and reference it in `GuardComposer`.
**Rejected:** New guard system (reuse what exists).
**Impact:** Wires an existing no-op into real enforcement.

### D-16 — Navigation permission filtering extends `filterByRole`
**Decision:** `permissionFilteredNav` extends the existing `filterByRole` by adding a `permissions` field to `NavItem`. Items with `permissions` are filtered using `can()`.
**Reason:** Navigation items often need both role and permission checks. Extending the existing system is cheaper than replacing it.
**Rejected:** Separate permission-only nav filter (fragmentation).
**Impact:** Backward-compatible; consistent.

### D-17 — Permission cache: memoized via `useMemo` + shallow equality
**Decision:** `useCan()` uses `useMemo` to avoid re-computation on every render. The permission map is a module-level constant (no allocation cost). Route guard evaluation is not cached (route changes are infrequent).
**Reason:** Component renders are frequent; guard evaluations are not. Selective memoization optimizes the hot path.
**Rejected:** Global permission cache (staleness risk), no cache (unnecessary re-computation).
**Impact:** Minimal re-renders.

### D-18 — Backward compatibility: re-export existing role types and helpers
**Decision:** `common/permissions/index.ts` re-exports all new types and helpers. The existing `core/types/common/roles.ts` and `core/navigation/utils/permissionHelpers.ts` remain unchanged for backward compatibility. New consumers import from `common/permissions`.
**Reason:** Existing code depends on the old locations. Changing them would create a large, risky refactor.
**Rejected:** Move/rename existing files (breaking changes).
**Impact:** Zero disruption; gradual adoption.

### D-19 — Workspace determination after login is role-based
**Decision:** After successful login, the frontend reads `user.role` from the auth store and navigates to `WORKSPACE_LANDING[role]`. Workspace routing is already implemented in `GuestGuard.tsx` and `useLogin.ts`.
**Reason:** The backend assigns exactly one role per user. No user choice is involved.
**Rejected:** Workspace selector always (adds friction for single-role users).
**Impact:** Simple; matches backend.

### D-20 — Multi-role workspace selector is a recommended enhancement
**Decision:** If the backend ever returns multiple roles, a workspace selector component would be built. For now, the single-role model is correct.
**Reason:** Backend currently assigns exactly one role. Building a multi-role selector now would be speculative.
**Rejected:** Build it anyway (YAGNI violation).
**Impact:** Defers complexity until needed.

### D-21 — Permission synchronization: derived from auth state
**Decision:** Permissions are derived from the user's role via the hardcoded `PermissionMap`. No separate permission state or API call is needed. When the user logs out or the session expires, permissions automatically clear.
**Reason:** Backend does not return permission claims. The role is the sole determinant.
**Rejected:** Separate permission store (unnecessary indirection), permission API endpoint (backend doesn't support).
**Impact:** Automatic; zero overhead.

### D-22 — Admin cross-role access: explicit in registry
**Decision:** Admin users have the full teacher permission set (`session:create`, `session:end`, `question:view`, etc.) in addition to admin-specific permissions (`user:manage`, `question:approve`, `report:export`).
**Reason:** Existing route registry already allows ADMIN into TEACHER workspace. The permission map mirrors this.
**Rejected:** Implicit "admin can do everything" (magic, untestable).
**Impact:** Explicit; auditable.

### D-23 — Permission visibility: show / hide / disable / read-only
**Decision:** The `<Can>` component supports a `mode` prop:
- `'hide'` (default) — children not rendered when denied
- `'disable'` — children rendered but wrapped in a disabled context (aria-disabled)
- `'readonly'` — children rendered but non-interactive
**Reason:** Different UI patterns need different behaviors. A disabled "Export" button is better UX than a hidden one. A read-only form field is better than a hidden one.
**Rejected:** Only `'hide'` (bad UX for primary actions).
**Impact:** Flexible; accessible.

### D-24 — Naming convention: PascalCase for components, camelCase for functions
**Decision:** Components: `Can`, `RoleGate`, `PermissionGate`. Functions: `can`, `hasRole`, `filterByPermission`. Hooks: `useCan`, `useRole`, `usePermissions`.
**Reason:** Standard React conventions. Consistent with the rest of the codebase.
**Rejected:** `CanAccess` (verbose), `usePermission` (ambiguous).
**Impact:** Predictable.

### D-25 — Named exports only
**Decision:** Every type, function, hook, and component is a named export. No `export default`.
**Reason:** Named exports are refactor-safe, discoverable, and consistent with the rest of the codebase.
**Rejected:** Default exports (rename collisions, poor IDE support).
**Impact:** Consistent.

### D-26 — Testing strategy: pure function tests + hook integration tests
**Decision:**
- Unit: `can()`, `hasRole()`, `filterByPermission()`, `PermissionMap` — pure function tests. Cheap; deterministic.
- Integration: `useCan()`, `useRole()` with `renderHook` from `@testing-library/react`. Wrap in a mock auth store provider.
- No component-level tests for `<Can>`, `<RoleGate>` beyond what hook tests cover (they are thin wrappers).
**Reason:** Pure functions are the core logic. Hooks are trivial wrappers. Component tests would test React's conditional rendering, not our logic.
**Rejected:** Only integration tests (slow), only component tests (brittle).
**Impact:** Fast feedback; minimal test maintenance.

### D-27 — Bundle optimization: tree-shakeable imports
**Decision:** Each file exports independently. Barrel re-exports are per-category (`common/permissions/hooks`, `common/permissions/components`). Consumers import only what they need.
**Reason:** Unused permissions code should not ship to student-only bundles.
**Rejected:** Single barrel with everything (unused exports could survive tree-shaking).
**Impact:** Minimal bundle impact.

### D-28 — Accessibility: disabled states use `aria-disabled` not `disabled`
**Decision:** When `mode="disable"`, the wrapper adds `aria-disabled="true"` and `tabIndex={-1}` but does not use the HTML `disabled` attribute (which prevents focus). Screen readers announce `aria-disabled` items as unavailable.
**Reason:** `aria-disabled` allows the item to remain focusable and discoverable. HTML `disabled` removes an element from tab order and may not be announced correctly by all screen readers.
**Rejected:** `disabled` attribute (removes from tab order), hiding entirely (no discovery).
**Impact:** Screen-reader-friendly disabled states.

---

## 6. Proposed Permissions Architecture

### 6.1 Folder Organization

```
src/common/permissions/
├── context.md                       this file
├── index.ts                         barrel (broad surface)
├── models.ts                        SpandanRole, Permission, PermissionCheck, NavPermissionItem
├── registry.ts                      PermissionRegistryEntry, ALL_PERMISSIONS, Permission type
├── permissionMap.ts                 ROLE_PERMISSIONS: Record<SpandanRole, Permission[]>
├── hooks/
│   ├── index.ts                     barrel
│   ├── useCan.ts                    useCan(permission): boolean
│   ├── useRole.ts                   useRole(): SpandanRole | null
│   └── usePermissions.ts           usePermissions(): Permission[]
├── components/
│   ├── index.ts                     barrel
│   ├── Can.tsx                      <Can permission="..." mode="hide|disable|readonly" fallback={...}>
│   ├── RoleGate.tsx                 <RoleGate role="..." fallback={...}>
│   └── PermissionGate.tsx          <PermissionGate permissions={[...]} mode="all|any" fallback={...}>
├── utils/
│   ├── index.ts                     barrel
│   ├── can.ts                       can(user, permission): boolean
│   ├── hasRole.ts                   hasRole(user, role): boolean
│   └── filterByPermission.ts       filterByPermission(items, user): filtered items
├── navigation/
│   ├── index.ts                     barrel
│   └── workspaceDetermination.ts   getWorkspaceLanding(role): string
├── integration/
│   ├── index.ts                     barrel
│   ├── routeGuard.ts               createPermissionGuard(permission): RouteGuard
│   └── wireGuard.ts                Wire permission guard kind in GuardComposer (done in core/routing)
└── __tests__/
    ├── can.test.ts
    ├── hasRole.test.ts
    ├── filterByPermission.test.ts
    ├── permissionMap.test.ts
    └── useCan.test.tsx
```

### 6.2 Permission Registry

```ts
// common/permissions/registry.ts
export interface PermissionRegistryEntry {
  id: Permission;
  label: string;
  description: string;
  category: PermissionCategory;
  dependencies?: Permission[];
}

export type PermissionCategory =
  | 'session'
  | 'analytics'
  | 'question'
  | 'report'
  | 'notification'
  | 'student'
  | 'user'
  | 'workspace';

export const ALL_PERMISSIONS = [
  { id: 'session:view',         label: 'View sessions',       description: 'View session list and details',        category: 'session' },
  { id: 'session:create',       label: 'Start sessions',      description: 'Create and start new sessions',        category: 'session' },
  { id: 'session:end',          label: 'End sessions',        description: 'End active sessions',                  category: 'session' },
  { id: 'session:participate',  label: 'Participate',         description: 'Join and participate in sessions',     category: 'session' },
  { id: 'analytics:view',       label: 'View analytics',      description: 'View analytics dashboards and charts',  category: 'analytics' },
  { id: 'analytics:export',     label: 'Export analytics',    description: 'Export analytics data',                 category: 'analytics' },
  { id: 'question:view',        label: 'View questions',      description: 'View question library',                 category: 'question' },
  { id: 'question:create',      label: 'Create questions',    description: 'Create new questions',                  category: 'question' },
  { id: 'question:edit',        label: 'Edit questions',      description: 'Edit existing questions',               category: 'question' },
  { id: 'question:delete',      label: 'Delete questions',    description: 'Delete questions',                      category: 'question' },
  { id: 'question:approve',     label: 'Approve questions',   description: 'Approve or reject pending questions',     category: 'question' },
  { id: 'report:view',          label: 'View reports',        description: 'View reports and exports',              category: 'report' },
  { id: 'report:export',        label: 'Export reports',      description: 'Export reports as CSV/PDF',             category: 'report' },
  { id: 'notification:view',    label: 'View notifications',  description: 'View notification history',              category: 'notification' },
  { id: 'notification:manage',  label: 'Manage notifications',description: 'Configure notification preferences',     category: 'notification' },
  { id: 'student:view',         label: 'View students',       description: 'View student list and profiles',        category: 'student' },
  { id: 'student:manage',       label: 'Manage students',     description: 'Manage student accounts',               category: 'student' },
  { id: 'user:view',            label: 'View users',          description: 'View user list and profiles',           category: 'user' },
  { id: 'user:manage',          label: 'Manage users',        description: 'Manage user accounts and roles',        category: 'user' },
  { id: 'workspace:access',     label: 'Access workspace',    description: 'Access the platform workspace',         category: 'workspace' },
] as const satisfies readonly PermissionRegistryEntry[];

export type Permission = (typeof ALL_PERMISSIONS)[number]['id'];
```

### 6.3 Role-to-Permission Map

```ts
// common/permissions/permissionMap.ts
export const ROLE_PERMISSIONS: Record<SpandanRole, readonly Permission[]> = {
  STUDENT: [
    'session:participate',
    'analytics:view',
    'question:view',
    'report:view',
    'notification:view',
    'workspace:access',
  ],
  TEACHER: [
    'session:view',
    'session:create',
    'session:end',
    'session:participate',
    'analytics:view',
    'analytics:export',
    'question:view',
    'question:create',
    'question:edit',
    'question:delete',
    'report:view',
    'report:export',
    'notification:view',
    'notification:manage',
    'student:view',
    'workspace:access',
  ],
  ADMIN: [
    'session:view',
    'session:create',
    'session:end',
    'analytics:view',
    'analytics:export',
    'question:view',
    'question:create',
    'question:edit',
    'question:delete',
    'question:approve',
    'report:view',
    'report:export',
    'notification:view',
    'notification:manage',
    'student:view',
    'student:manage',
    'user:view',
    'user:manage',
    'workspace:access',
  ],
} as const;
```

### 6.4 Pure Function — `can()`

```ts
// common/permissions/utils/can.ts
export function can(
  user: { role: SpandanRole } | null | undefined,
  permission: Permission,
): boolean {
  if (!user) return false;
  const permissions = ROLE_PERMISSIONS[user.role];
  return permissions.includes(permission);
}
```

### 6.5 Hook — `useCan()`

```ts
// common/permissions/hooks/useCan.ts
export function useCan(permission: Permission): boolean {
  const user = useAuthStore((s) => s.user);
  return useMemo(() => can(user, permission), [user, permission]);
}
```

### 6.6 Component — `<Can>`

```tsx
// common/permissions/components/Can.tsx
export function Can({
  permission,
  mode = 'hide',
  fallback,
  children,
}: CanProps): ReactNode {
  const allowed = useCan(permission);

  if (allowed) return children;

  if (mode === 'hide') return fallback ?? null;
  if (mode === 'disable') return <span aria-disabled="true" tabIndex={-1} className="pointer-events-none opacity-50">{children}</span>;
  if (mode === 'readonly') return <span aria-readonly="true">{children}</span>;

  return fallback ?? null;
}
```

### 6.7 Route Guard Integration

The existing `GuardComposer` in `core/routing/guards/GuardComposer.tsx` needs one addition: when `guard.kind === 'permission'`, render a `PermissionGuard` that calls `can(user, guard.permission)`.

The integration module `integration/routeGuard.ts` provides the PermissionGuard component that `core/routing/guards/GuardComposer.tsx` imports.

### 6.8 Evaluation Flow

```
User authenticates
  ↓
Auth store receives { role: 'TEACHER' }
  ↓
Permission map derives permissions for 'TEACHER'
  ↓
  ├── Route guards evaluate on navigation
  │     GuardComposer → RoleGuard → (new) PermissionGuard
  │     If denied → redirect to /unauthorized
  │
  ├── Navigation filters evaluate on sidebar/menu render
  │     filterByRole + filterByPermission → visible items only
  │
  ├── Component gates evaluate on render
  │     <Can permission="analytics:export"> → visible or disabled
  │
  └── Hooks evaluate on demand
        useCan('session:create') → boolean
```

### 6.9 Dependency Rules

```
common/permissions  →  core/state/stores  (useAuthStore — for user + role)
                   →  react
                   ✗  modules/*  ✗  core/*  (beyond stores)
                   ✗  core/types/common/roles  (use our own SpandanRole)

modules/*           →  common/permissions  (useCan, Can, RoleGate, etc.)
                       ✗  common/permissions internals beyond the public barrel

core/routing/guards  →  common/permissions  (PermissionGuard, can)
core/navigation      →  common/permissions  (filterByPermission)
```

### 6.10 Responsibility Boundaries

| Concern | Owner |
|---|---|
| Role model (`SpandanRole`) | `common/permissions/models.ts` |
| Permission model (`Permission`) | `common/permissions/registry.ts` |
| Permission registry & metadata | `common/permissions/registry.ts` |
| Role-to-permission map | `common/permissions/permissionMap.ts` |
| Permission evaluation (`can()`) | `common/permissions/utils/can.ts` |
| Role check (`hasRole()`) | `common/permissions/utils/hasRole.ts` |
| Navigation filtering | `common/permissions/utils/filterByPermission.ts` |
| React hooks (`useCan`, `useRole`, `usePermissions`) | `common/permissions/hooks/*` |
| React components (`Can`, `RoleGate`, `PermissionGate`) | `common/permissions/components/*` |
| Route guard integration | `common/permissions/integration/routeGuard.ts` |
| Workspace determination | `common/permissions/navigation/workspaceDetermination.ts` |
| Guard composition (wiring permission kind) | `core/routing/guards/GuardComposer.tsx` (modify) |
| Auth state (role storage) | `core/state/stores/authStore.ts` (no change) |
| Role type (uppercase) | `common/permissions/models.ts` (source); `core/state/stores/authStore.ts` (runtime) |

---

## 7. Implementation Plan

### Order of implementation

1. **Phase 2.1 — Models + Registry**: `models.ts`, `registry.ts`, `permissionMap.ts`. Define `SpandanRole` (uppercase), `Permission` (literal union from `ALL_PERMISSIONS`), `ROLE_PERMISSIONS` map.
2. **Phase 2.2 — Pure utilities**: `utils/can.ts`, `utils/hasRole.ts`, `utils/filterByPermission.ts`. Pure functions with no React dependency.
3. **Phase 2.3 — Hooks**: `hooks/useCan.ts`, `hooks/useRole.ts`, `hooks/usePermissions.ts`. Wrap pure functions with `useAuthStore` subscription + memoization.
4. **Phase 2.4 — Components**: `components/Can.tsx`, `components/RoleGate.tsx`, `components/PermissionGate.tsx`. Thin wrappers around hooks with rendering logic.
5. **Phase 2.5 — Navigation integration**: `navigation/workspaceDetermination.ts`. Provide workspace landing resolution.
6. **Phase 2.6 — Route guard integration**: `integration/routeGuard.ts`. Provide `PermissionGuard` component for `GuardComposer`.
7. **Phase 2.7 — Wire `GuardComposer`**: Modify `core/routing/guards/GuardComposer.tsx` to handle `permission` guard kind using `PermissionGuard` from integration.
8. **Phase 2.8 — Barrel exports**: `common/permissions/index.ts` + per-category barrels.
9. **Phase 2.9 — Typecheck**: ensure zero errors.
10. **Phase 2.10 — Tests**: `__tests__/can.test.ts`, `__tests__/hasRole.test.ts`, `__tests__/filterByPermission.test.ts`, `__tests__/permissionMap.test.ts`, `__tests__/useCan.test.tsx`.
11. **Phase 2.11 — Validation**: lint + typecheck + test run.

### Files to create

```
src/common/permissions/index.ts
src/common/permissions/models.ts
src/common/permissions/registry.ts
src/common/permissions/permissionMap.ts
src/common/permissions/hooks/index.ts
src/common/permissions/hooks/useCan.ts
src/common/permissions/hooks/useRole.ts
src/common/permissions/hooks/usePermissions.ts
src/common/permissions/components/index.ts
src/common/permissions/components/Can.tsx
src/common/permissions/components/RoleGate.tsx
src/common/permissions/components/PermissionGate.tsx
src/common/permissions/utils/index.ts
src/common/permissions/utils/can.ts
src/common/permissions/utils/hasRole.ts
src/common/permissions/utils/filterByPermission.ts
src/common/permissions/navigation/index.ts
src/common/permissions/navigation/workspaceDetermination.ts
src/common/permissions/integration/index.ts
src/common/permissions/integration/routeGuard.ts
src/common/permissions/__tests__/can.test.ts
src/common/permissions/__tests__/hasRole.test.ts
src/common/permissions/__tests__/filterByPermission.test.ts
src/common/permissions/__tests__/permissionMap.test.ts
src/common/permissions/__tests__/useCan.test.tsx
```

### Files to modify

| File | Change |
|---|---|
| `src/core/routing/guards/GuardComposer.tsx` | Add case for `guard.kind === 'permission'` → render `PermissionGuard` from `common/permissions/integration/routeGuard` |
| `src/core/routing/guards/index.ts` | No change unless GuardComposer imports from new location |
| `src/core/navigation/utils/permissionHelpers.ts` | No change (backward compat); new consumers use `common/permissions/utils/filterByPermission` |

### Files to remove

None.

### Dependencies (no new third-party packages)
- `react@18.x` — already installed
- `@testing-library/react` — for hook tests (already installed)
- `vitest` — for unit tests (already installed)
- `zustand` — for auth store (already installed)
- No new deps required

### Integration Points

1. **`core/state/stores/authStore.ts`** — `useAuthStore` is consumed by `useCan` and `useRole` hooks (no change needed).
2. **`core/routing/guards/GuardComposer.tsx`** — modified to handle `permission` guard kind.
3. **`core/navigation/utils/permissionHelpers.ts`** — remains unchanged; new `filterByPermission` lives in `common/permissions/utils/`.
4. **`modules/*`** — gradually adopt `useCan`, `Can`, `RoleGate` from `common/permissions`.
5. **`core/types/common/roles.ts`** — remains for backward compat; new `SpandanRole` in `common/permissions/models.ts` is the canonical forward-looking type.

---

## 8. Backend Compatibility Strategy

| Backend service | Frontend type | Action |
|---|---|---|
| **Authentication Service** (8081) | `SpandanRole` (uppercase), `AuthUser.role` | Match backend's role strings (`ADMIN`, `TEACHER`, `STUDENT`); derive permissions from role |
| **API Platform** (8080) | Route guards, role-based authorization | No change; backend's `RoleAuthorizationFilter` remains the authority |
| **All services** | Permission claims | Backend does not return permission claims in v1; frontend hardcodes `ROLE_PERMISSIONS` map |

**No backend contract is modified.** The `ROLE_PERMISSIONS` map is a frontend-only concern. If the backend adds permission claims in the future, the map can become a runtime fetch instead of a compile-time constant.

### Role Synchronization

1. User authenticates → backend returns `{ role: 'TEACHER' }` in login response body and JWT.
2. Frontend stores role in `useAuthStore.user.role`.
3. Permission system derives permissions from the stored role via `ROLE_PERMISSIONS[role]`.
4. On logout or session expiry → `useAuthStore.clear()` → `user` becomes `null` → all `useCan()` calls return `false`.
5. No separate permission fetch API call is needed.

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| **Permission map drift** — backend adds new permissions that frontend doesn't know about | Hardcoded map is easy to update; code review catches drift; backend is the authority anyway |
| **Permission string typo** — `session:create` vs `session:creat` | Literal union type (`Permission`) catches typos at compile time |
| **Over-gating** — too many permission checks make code hard to read | Permission checks are for cross-cutting concerns only; module-specific checks stay in modules |
| **Under-gating** — missing permission check shows unauthorized UI | Route guards catch navigation-level violations; backend catches API-level violations |
| **Re-render storms** — permission checks on every render | `useMemo` in hooks; shallow comparison in components |
| **Role type confusion** — lowercase vs uppercase | `common/permissions/models.ts` defines the canonical uppercase `SpandanRole`; bridge type for backward compat with `core/types/common/roles.ts` |
| **Bundle size** — all permissions ship to every role | Tree-shakeable imports; student bundle doesn't include admin permissions at the module level (though the map is tiny — ~20 strings) |
| **Cross-role access (ADMIN → TEACHER)** — permission set overlap | Explicit `ADMIN` permission set includes teacher permissions; no magic inheritance |

---

## 10. Future Improvements

- **Backend permission claims** — if the Authentication Service adds permission claims to the JWT, the `ROLE_PERMISSIONS` map can be replaced with a runtime fetch.
- **Permission inheritance** — define permission groups (e.g., `session:*` grants all session permissions).
- **Permission dependencies** — `analytics:export` depends on `analytics:view`; the registry declares this; `<Can>` can automatically grant dependencies.
- **Permission test utilities** — `createMockUser(role)` helper for tests.
- **Dynamic permission overrides** — temporary permission grants for specific operations.

---

## 11. Recommended Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

| ID | Title | Problem | Recommendation | Benefits | Trade-offs | Impact |
|---|---|---|---|---|---|---|
| **RE-PM-1** | Attribute-Based Access Control (ABAC) | RBAC is too coarse for some scenarios | Evaluate ABAC with resource attributes (e.g., "own question", "department session") | Fine-grained control | Complexity; backend must provide attributes | High |
| **RE-PM-2** | Backend permission claims | Hardcoded permission map drifts from backend | Request `permissions` claim in JWT; derive from backend | Zero drift | Backend change; requires Auth Service update | High |
| **RE-PM-3** | Permission audit tooling | No visibility into who can access what | DevTools panel showing current user's permissions; route-by-route permission matrix | Debugging; onboarding | Development time | Medium |
| **RE-PM-4** | Multi-role workspace selector | Future multi-role users need to switch workspaces | `<WorkspaceSelector>` component shown after login when user has multiple roles | Multi-role UX | Not needed yet (YAGNI) | Medium |
| **RE-PM-5** | Feature flags integration | Permissions and feature flags are separate concerns | Integrate with `core/types/config/featureFlags.ts` for A/B testing gating | Unified gating | Permission + flag confusion | Medium |
| **RE-PM-6** | Permission migration from `filterByRole` | Legacy nav items use `roles` array only | Codemod to replace `roles` with `permissions` on nav items | Consistency across codebase | Large refactor | Low |
| **RE-PM-7** | Permission analytics | No data on which permissions are checked most | Instrument `useCan` with telemetry | Usage data; dead permission detection | Privacy concerns | Low |

---

## 12. Validation Checklist (criteria for Phase 3)

- ✓ Frontend architecture respected (`common/permissions/` under `src/common/`)
- ✓ Folder structure respected
- ✓ Permissions remain feature agnostic (no business logic in permission infrastructure)
- ✓ No business logic introduced (correct streak, evaluation profiles, etc. are not in this layer)
- ✓ Backend compatibility preserved (role strings match backend; backend remains authority)
- ✓ RBAC architecture defined (`SpandanRole`, `Permission`, `ROLE_PERMISSIONS` map)
- ✓ Security considered (backend is source of truth; frontend permissions improve UX only)
- ✓ Performance considered (memoized hooks; tree-shakeable imports)
- ✓ Accessibility considered (`aria-disabled` for disabled states; `aria-readonly` for readonly)
- ✓ No duplicate permission logic (one permission map; one `can()` function)
- ✓ No architectural violations (no module imports in permission layer; no business logic in permissions)
- ✓ Route guard integration planned (wire `permission` kind in `GuardComposer`)
- ✓ Navigation integration planned (`filterByPermission` extended from `filterByRole`)

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
