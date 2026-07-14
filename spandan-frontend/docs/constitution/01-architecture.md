# 01 — Frontend Architecture Specification

> **Question this answers:** *How should the frontend be architected?*

---

## 1. Vision & Purpose

The Spandan frontend is a **role-first SPA** that visualizes backend-computed analytics and orchestrates real-time classroom interactions. It is **not** an LMS, **not** a CMS, and **not** an authoring tool. It is a presentation layer over a microservices backend.

Three principles define it:

1. **Backend-driven UI** — every numeric value, trend, comparison, and grade letter is pre-computed by the backend. The frontend never derives analytics.
2. **Role-first architecture** — `Student`, `Teacher`, `Admin` are the navigation axes. Screens belong to a role; roles don't share screens.
3. **Feature-first modules** — every business capability lives in `modules/<role>/<feature>/`. Core never bleeds into a feature; a feature never bleeds into another feature.

---

## 2. Product Overview

Spandan is an **AI-powered classroom engagement platform** that captures live responses, scores them, surfaces analytics, and recommends teacher interventions. It serves three distinct users:

- **Student** — answers polls, sees own performance, requests learning support.
- **Teacher** — runs sessions, watches live participation, reviews recommendations.
- **Admin** — authors questions, reviews AI output, publishes quizzes.

The frontend is the **single touchpoint** for all three. It must remain coherent across them without conflating them.

---

## 3. Frontend Goals

| Goal | Metric |
|---|---|
| **Consistent visualization** | Every "accuracy" card looks identical wherever it appears. |
| **Real-time without leaks** | WebSocket concerns stay in `core/websocket/`; components never subscribe directly. |
| **Role isolation** | Teacher and Admin modules never import each other. |
| **Type safety** | `tsc --noEmit` exits clean on every commit. |
| **Performance budget** | Initial route < 100ms FCP, 60fps scroll on leaderboards, no memory leaks. |
| **Accessibility floor** | WCAG 2.1 AA across every component. |
| **Onboarding speed** | New developer finds a feature by following the UI: `modules/teacher/<feature>/`. |

---

## 4. Architecture Principles

### 4.1 Backend-driven UI
Components render what the API gives. If a calculation is shown, the backend computed it. The frontend never derives analytics — no percentages, no "you scored higher than X%", no streak math.

### 4.2 Role-first architecture
`SpandanRole = 'ADMIN' | 'TEACHER' | 'STUDENT'`. Navigation, route guards, sidebar items, and feature visibility are all keyed by role. Workspace pages assemble features; features belong to a role.

### 4.3 Feature-first modules
A new teacher capability lives in `modules/teacher/<feature>/` with its own `pages/`, `components/`, `hooks/`, `api/`, `state/`, `types/`, `utils/`, `tests/`. Self-contained. Movable. Splittable.

### 4.4 Reusable design system
Only **truly generic** UI lives in `core/design-system/`. Everything role-specific belongs to the role.

### 4.5 Modular development
Modules are **bounded contexts**. They expose a public API via `index.ts`. Internal layout is private.

### 4.6 Low coupling / high cohesion
A change in `core/api/` ripples predictably. A change in `modules/teacher/sessions/` ripples only to that feature. Cross-module changes are a code smell.

---

## 5. Layered Architecture

```
┌─────────────────────────────────────────────┐
│            common/ (utilities)               │
│  permissions · validators · constants       │
├─────────────────────────────────────────────┤
│            core/ (platform)                 │
│  design-system · layout · navigation        │
│  api · websocket · state · providers        │
│  routing · hooks · utils · types            │
├─────────────────────────────────────────────┤
│            modules/ (features)              │
│  authentication · student · teacher · admin │
└─────────────────────────────────────────────┘

Dependency direction: modules → core → common. Never reverse.
```

---

## 6. Responsibilities

### `core/`
- **Owns:** design tokens, theme, components, layouts, navigation primitives, API client, WebSocket client, query client, providers, route infrastructure, generic hooks, shared types.
- **Doesn't own:** business data, role-specific screens, validators for business rules, role permissions.

### `modules/`
- **Owns:** the role's features end-to-end — pages, feature components, feature hooks, feature API calls, feature server-state (TanStack Query keys), feature types, feature tests.
- **Doesn't own:** design system primitives, layout chrome, navigation chrome, cross-module types.

### `common/`
- **Owns:** cross-cutting logic shared by all modules but not platform-grade — permissions matrix, validators, enums, helper functions, localization strings, shared assets.
- **Doesn't own:** UI components (those are `core/`), business data (those are `modules/`).

---

## 7. Design Philosophy

- **Composition over inheritance** — cards compose primitives, they don't subclass.
- **Tokens, not hardcodes** — every color, spacing, duration, radius is a CSS variable.
- **One source of truth** — role permissions, nav lists, status mappings live in exactly one place.
- **Zero breaking moves** — folder moves are paired with re-export shims.
- **Presentation-only components** — components never call APIs or own business state.

---

## 8. Scalability Strategy

| Axis | Strategy |
|---|---|
| New feature in existing role | Add to `modules/<role>/<feature>/`. Self-contained. |
| New role | New top-level `modules/<role>/` folder. Add to `SpandanRole` union. |
| New backend service | Add an `api/` module in the consumer feature; new entry in `core/api/`. |
| New platform primitive | Add to `core/`. Promoted only after ≥2 modules need it. |
| New cross-cutting helper | Add to `common/`. |

---

## 9. Maintainability Rules

1. **One responsibility per folder.** A folder's name is its single purpose.
2. **Re-exports are the public API.** External consumers import from `<area>/index.ts`.
3. **No circular dependencies.** Enforced by review; flagged by tooling.
4. **TypeScript strict is on.** No `any` in committed code.
5. **Imports are absolute from `@/...`.** No `../../..` chains.
6. **No duplicate components.** If you need it twice, promote it to `core/`.
7. **No duplicate logic.** If you need it twice, promote it to `common/`.
8. **Tests live with the code** — `*.test.tsx` co-located or `__tests__/` sibling.

---

## 10. Separation of Concerns

| Concern | Lives in |
|---|---|
| Visual language | `core/design-system/foundation/` |
| Generic UI | `core/design-system/components/` |
| Analytics charts | `core/design-system/data-display/` |
| Layout chrome | `core/layout/` |
| Navigation primitives | `core/navigation/` |
| API transport | `core/api/` |
| WebSocket transport | `core/websocket/` |
| Server state | `core/state/` (TanStack Query) + feature `state/` |
| Layout UI state | `core/layout/hooks/` (Zustand) |
| Theme state | `core/design-system/foundation/` (React Context) |
| Auth state | `modules/authentication/store/` |
| Role permissions | `common/permissions/` |
| Feature business logic | `modules/<role>/<feature>/hooks/` |

---

## 11. Role-based Workspace Philosophy

The workspace is **assembly, not feature**. The Teacher Dashboard composes today's session, analytics, notifications, and quick actions. It owns none of them. The dashboard lives in `modules/teacher/pages/`. The features it composes live in their own folders.

Roles:
- `STUDENT` lands at `/student/home`.
- `TEACHER` lands at `/teacher/dashboard`.
- `ADMIN` lands at `/admin/dashboard`.

A single role per user. No multi-role accounts in v1.

---

## 12. UI Philosophy

- Hairline borders, not shadows.
- Color + icon pairing — never color alone.
- 8pt grid, 4px sub-grid.
- 44px minimum touch target.
- Focus ring 2px solid brand.
- Subtle motion only — 100/150/250/400ms.
- Reduced motion is respected globally via tokens.

---

## 13. State Philosophy

| State | Storage | Reason |
|---|---|---|
| Server | TanStack Query | Cache, refetch, optimistic updates, devtools. |
| Layout UI | Zustand | Light, no Provider, persist optional. |
| Theme | React Context | Single read, no persistence needed. |
| Auth tokens | Zustand + localStorage | Persisted across reloads, cross-tab via storage event. |
| Local form | useState | Per-form, ephemeral. |

Mixing these is a code smell. **Components never own business state.**

---

## 14. Realtime Philosophy

One `core/websocket/` layer. Features subscribe through it, never directly to a `WebSocket`. Reconnection is the layer's job. A feature emits a typed message and receives a typed stream.

Topics are owned by the feature that owns the data. Notification topic is `common/notifications/`. Quiz state topic is `modules/<role>/<feature>/state/`.

---

## 15. Analytics Philosophy

The frontend visualizes; the backend computes. The Data Display Component Library (`core/design-system/data-display/`) is the only place analytics render. Every other screen composes those primitives — no ad-hoc charts.

---

## 16. Accessibility Philosophy

WCAG 2.1 AA floor, AAA where feasible. Every interactive element:
- Reachable by keyboard
- Has visible focus
- Has ARIA label or semantic text
- Has 44px target
- Respects `prefers-reduced-motion`

---

## 17. Performance Philosophy

- Code-split by route (lazy `import()`).
- Virtualize lists > 20 rows.
- Memoize on data display.
- Avoid re-renders: TanStack Query result reference is stable.
- Use `transform` + `opacity` only.
- Respect `prefers-reduced-motion`.

---

## 18. Security Philosophy

- JWT in localStorage in v1; httpOnly cookie is a v2 enhancement.
- `Authorization: Bearer <token>` injected by `core/api/client.ts` interceptor.
- 401 → single-flight refresh; failure → clear + redirect to `/login`.
- Roles enforced by the gateway. Frontend guards are **defense in depth**, not primary.
- XSS: Foundation has no `dangerouslySetInnerHTML`. React handles escaping.
- No client-side secret storage. No third-party tracking. No analytics PII.

---

## 19. Error Handling Philosophy

- HTTP status → typed `AuthErrorResponse` (or domain equivalent) → UI state.
- Three error surfaces: inline (`ErrorBanner`), full-page (`ErrorBoundary`), toast (`Toast`).
- All errors log to console in dev; production uses a single error sink (out of scope v1).
- Silent retries are forbidden. A 401 with a failed refresh **must** redirect.

---

## 20. Future Expansion Strategy

- **Multi-role accounts** → loosen `SpandanRole` to `SpandanRole[]`; one role per request via role-switcher in `core/layout/header/`.
- **SSR/SSG** → swap `BrowserRouter` for `framework` mode (TanStack Start) without touching modules.
- **Offline mode** → add `core/offline/`; TanStack Query already has offline-friendly APIs.
- **i18n** → `common/localization/` is the seam; add a `useT()` hook in `core/hooks/`.
- **httpOnly cookies** → flip `core/api/client.ts` to `withCredentials: true`; remove tokens from `authStore`.
- **Observability** → add `core/observability/` (Sentry/OTel); the layer is a single dependency, no module changes.

---

## 21. Summary

```
core/      → platform infrastructure (lives once, used everywhere)
modules/   → bounded contexts (each role is independent)
common/    → cross-cutting utilities (shared, not platform)
```

Dependency direction: `modules → core → common`. Never reverse. Roles never meet. Features own themselves. Components are primitives. State is typed by purpose. Realtime is a layer, not a pattern. Analytics is rendered, not computed. Accessibility is a floor, not a feature. Performance is a constraint, not a goal. Security is enforced server-side, mirrored client-side.

This is the constitution. The remaining documents explain the *why* (ADRs), the *where* (folders), and the *how* (backend mapping).
