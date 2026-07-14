# 02 — Architecture Decision Records (ADRs)

> **Question this answers:** *Why did we choose this technology?*

Five records. Each follows: **Context → Decision → Alternatives → Consequences → Future considerations**.

---

## ADR-001 — React 18 + Vite + TypeScript

### Context
The frontend must be a strict, type-safe SPA with fast iteration. Build time, type safety, and ecosystem maturity all matter.

### Decision
- **React 18.3** with concurrent rendering
- **Vite 5** as the build tool
- **TypeScript 5.6** with `strict: true`, `noUnusedLocals`, `noUnusedParameters`

### Alternatives
| Option | Why rejected |
|---|---|
| Next.js | Forces an opinionated file-based router; backend-rendered pages conflict with the role-first SPA. SSR adds complexity we don't need. |
| Remix | Same SSR trade-off. Smaller ecosystem. |
| CRA | EOL. No native ESM. Slow HMR. |
| Vue 3 | Smaller ecosystem for the data-viz primitives we need. |
| Svelte | Fewer TypeScript ergonomics. Smaller component ecosystem. |

### Consequences
- ✅ Fast HMR (~50ms).
- ✅ Native ESM. No bundler lock-in.
- ✅ React 18's automatic batching simplifies state writes.
- ⚠️ React 18 concurrent rendering requires `useTransition` for non-urgent updates; we'll adopt it lazily.
- ⚠️ Strict TS means all third-party types must align or we use `unknown` + guards.

### Future considerations
- **Server Components** — if SSR lands, migrate via TanStack Start (keeps Vite toolchain).
- **React 19** — adopt when stable. Suspense + Actions are attractive.

---

## ADR-002 — TanStack Query v5

### Context
Server state (analytics, sessions, leaderboards) is the bulk of the data. We need caching, refetch, optimistic updates, and devtools. React state is the wrong tool.

### Decision
**TanStack Query v5** as the **sole** server-state manager. `queryClient` lives in `core/state/`. Feature modules own query keys.

### Alternatives
| Option | Why rejected |
|---|---|
| SWR | Smaller feature set; no built-in devtools; weaker mutation ergonomics. |
| Redux Toolkit Query | RTK is overkill for a presentation app; couples to Redux. |
| Apollo Client | GraphQL-only; we're REST + WebSocket. |
| React Query (legacy v3) | v5 is the current line. |
| Hand-rolled fetch in hooks | No caching, no devtools, no dedupe. Rebuilt TanStack anyway. |

### Consequences
- ✅ Cache, refetch, retry, dedupe, devtools for free.
- ✅ `queryKey` arrays compose; keys colocate with feature hooks.
- ✅ Mutations support optimistic updates natively.
- ⚠️ Two caches now: TanStack Query (server) + Zustand (client). Discipline required.
- ⚠️ `queryClient.setQueryData` for WebSocket updates requires care to not invalidate cache.

### Future considerations
- **PersistQueryClient** if we add offline support.
- **Streamed queries** when backend supports SSE.

---

## ADR-003 — Zustand

### Context
We need a tiny client-state manager for layout chrome (sidebar collapse, panel visibility) and the auth store. Redux is overkill. Context-only is too verbose for stores that update often.

### Decision
**Zustand 4** for layout UI state and auth state. `useLayoutStore` in `core/layout/hooks/`. `useAuthStore` in `modules/authentication/store/`.

### Alternatives
| Option | Why rejected |
|---|---|
| Redux Toolkit | Boilerplate, Provider tree, action types. Too much for our needs. |
| Jotai | Atomic model is great for derived state; we don't have many atoms. |
| Recoil | Atom model, but no longer Meta-maintained. |
| React Context only | Re-renders the whole tree on any change. Painful for high-frequency updates. |
| Valtio | Proxy-based; harder to debug in React DevTools. |

### Consequences
- ✅ No Provider tree.
- ✅ `persist` middleware gives us localStorage cross-tab sync for free.
- ✅ Selectors prevent re-renders: `useStore(s => s.x)`.
- ⚠️ Less structure than Redux — discipline required for store shape.
- ⚠️ Stores are singletons; testing requires reset helpers.

### Future considerations
- **Devtools middleware** if debugging gets harder.
- **Slice pattern** for the auth store if it grows.

---

## ADR-004 — Feature-First Architecture (`core/ + modules/ + common/`)

### Context
The frontend must mirror the product's three workspaces. New developers should find a feature by following the UI, not by hunting through `components/`, `api/`, `hooks/`. Coupling between roles must be zero.

### Decision
```
src/
├── core/       platform (design-system, layout, navigation, api, websocket, state, providers, …)
├── modules/    bounded contexts (authentication, student, teacher, admin)
└── common/     cross-cutting utilities (permissions, validators, constants, helpers, …)
```

**Dependency rule:** `modules → core → common`. Never reverse. Roles never meet.

### Alternatives
| Option | Why rejected |
|---|---|
| Layer-first (`components/`, `hooks/`, `api/`) | Hundreds of unrelated files pile up. New dev has no idea where to put a feature. |
| DDD-style bounded contexts per role | Too heavy for a SPA. We don't need context maps at this scale. |
| Monolithic `src/` with type-prefixes | Doesn't scale. After 200 files, no one knows where anything lives. |
| Micro-frontends | Premature. One team, one product, one deploy. |
| Domain-driven `core/{auth,analytics,…}` | Forces artificial layering. A new "AI tutor" feature crosses every domain. |

### Consequences
- ✅ "Add Teacher → Interventions" → `modules/teacher/interventions/`. Done.
- ✅ Removing a role = removing `modules/<role>/`. No cross-imports.
- ✅ Dependency direction is **enforceable** by ESLint `no-restricted-imports`.
- ⚠️ Sibling modules must not import each other — this needs review discipline.
- ⚠️ Promoting a component to `core/` is a deliberate refactor, not a free move.

### Future considerations
- **ESLint `boundary` plugin** to enforce `modules/*` ↛ `modules/*` imports.
- **Feature substructure** (`pages/`, `components/`, `hooks/`, `api/`, `state/`, `types/`, `utils/`, `tests/`) is the recommended shape inside every feature.

---

## ADR-005 — STOMP over WebSocket + Role-First Navigation (`SpandanRole`)

### Context
Realtime is a defining feature of Spandan. Polls, leaderboards, and notifications must update live. Each user has exactly one role, and that role determines every navigation decision.

### Decision
**Realtime:** **STOMP over WebSocket** via a single `core/websocket/` client. Features subscribe to typed topics; the client handles reconnection, heartbeat, and backoff.

**Navigation:** A single `SpandanRole = 'ADMIN' | 'TEACHER' | 'STUDENT'` union drives:
- Sidebar items (`WORKSPACE_NAV_LISTS[role]`)
- Route guards (`<RoleRouteGuard allow={['TEACHER']}>`)
- Workspace landing (`WORKSPACE_LANDING[role]`)
- Permission filtering (`isVisibleTo(item, role)`)

### Alternatives (Realtime)
| Option | Why rejected |
|---|---|
| Socket.IO | Adds a protocol layer; the backend is native STOMP. |
| Native WebSocket | Reconnection, topic multiplexing, and message routing are reinvented badly. |
| Server-Sent Events | One-way only; we need bidirectional (student answers, teacher control). |
| Long polling | Latency. Battery. Wrong tool. |
| MQTT | Overkill for browser; backend is STOMP. |

### Alternatives (Navigation)
| Option | Why rejected |
|---|---|
| Multi-role per user (`SpandanRole[]`) | Backend has single-role; v1 has no multi-role UX. |
| Permission strings (CASL) | Overkill; 3 roles + nav-list filtering is enough. |
| Dynamic RBAC | Backend not there. v2 candidate. |
| Workspace switcher | No use case — single role per user. |

### Consequences
- ✅ STOMP matches the backend (Spring's `RealtimeCommunicationService`). Zero protocol translation.
- ✅ Single WS client = single reconnection point = no half-connected features.
- ✅ Role-first navigation: every nav decision reads `SpandanRole`; no other shape matters.
- ✅ Workspace landing is one map: `WORKSPACE_LANDING[role]`.
- ⚠️ Topic ownership must be explicit — a feature subscribes only to its own topics.
- ⚠️ When v2 adds multi-role, the `WORKSPACE_*` maps become `Map<SpandanRole, …>` and `useRequireAuth(role?)` becomes `useRequireAuth(roles?)`. Plan for it.

### Future considerations
- **Reconnection backoff tuning** when we have production telemetry.
- **Topic-level rate limiting** in the WS client.
- **Multi-role switcher** in `core/layout/header/`.
- **Admin-managed permission rules** (RBAC) replacing the static `SpandanRole` union.
