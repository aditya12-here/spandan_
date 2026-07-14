# 03 — Folder Structure & Dependency Rules

> **Question this answers:** *Where should code live, and who is allowed to depend on whom?*

---

## 1. Top-level Shape

```
src/
├── core/        platform infrastructure
├── modules/     bounded contexts (auth + roles)
└── common/      cross-cutting utilities
```

**`main.tsx`** is the only file in `src/` outside these three. It mounts `<App />`.

---

## 2. `core/`

### Purpose
Platform infrastructure used by every module. Owns the design system, layout, navigation, transport layers, state containers, providers, routing, generic hooks, shared types.

### Ownership
- The **frontend platform team** (or whoever owns the design system + transport).
- Modules consume; no module contributes code here.

### Responsibilities
- Design tokens, theme provider, foundation CSS.
- Reusable components (Button, Card, Modal, Dialog, …).
- Data Display primitives (MetricCard, ScoreCard, Leaderboard, …).
- Layout chrome (AppShell, Header, Sidebar, BottomNav, Breadcrumb, PageLayout, ContextPanel, WorkspaceLayout).
- Navigation primitives (Tabs, SegmentedControl, CommandPalette, QuickActions, …).
- API client + interceptors.
- WebSocket client (planned).
- TanStack Query client.
- App-level providers (Theme, Query, Router, Auth).
- Generic hooks (`useResponsive`, `useKeyboardShortcut`, …).
- Shared types.

### Allowed dependencies
- `common/*` ✅
- `core/*` (sibling) ✅
- React, third-party libs ✅

### Forbidden dependencies
- `modules/*` ❌ (never reverse)
- `core/api → core/websocket` is allowed but discouraged; pick one transport for a feature.

### Subfolders

```
core/
├── design-system/
│   ├── foundation/      tokens, ThemeProvider, cn, tokens.css
│   ├── components/      Button, Card, Modal, Dialog, …
│   ├── data-display/    MetricCard, ScoreCard, Leaderboard, …
│   └── showcase/        dev-only smoke tests
├── layout/              AppShell, Header, Sidebar, PageLayout, hooks, utils
├── navigation/          Tabs, CommandPalette, permissionHelpers
├── routing/             route tables, route constants
├── api/                 single Axios client + interceptors
├── websocket/           single STOMP client (planned)
├── state/               TanStack Query client
├── providers/           App.tsx, Providers.tsx
├── hooks/               cross-cutting generic hooks
├── utils/               date/string/number utilities
└── types/               shared TS types (SpandanRole lives here, also re-exported)
```

---

## 3. `modules/`

### Purpose
Bounded contexts. Each role is a top-level module. Authentication is its own module because it cuts across roles.

### Ownership
- The **feature team** for that role (or solo dev for v1).
- Modules do not contribute code to `core/`. They consume it.

### Responsibilities
- Pages (one per screen or section).
- Feature components (composed from `core/design-system/`).
- Feature hooks (data fetching, derived state, form state).
- Feature API calls (wrap `core/api/client`).
- Feature server-state (TanStack Query keys, mutations).
- Feature types (request/response DTOs mirroring the backend service).
- Feature tests.

### Allowed dependencies
- `core/*` ✅
- `common/*` ✅
- `modules/authentication` ✅ (every module needs the auth store for tokens/user)
- React, third-party libs ✅

### Forbidden dependencies
- `modules/student ↔ modules/teacher` ❌
- `modules/teacher ↔ modules/admin` ❌
- `modules/student ↔ modules/admin` ❌
- `core/* → modules/*` (reverse direction) ❌

### Subfolders

```
modules/
├── authentication/       store, api, refreshScheduler, hooks, components, views, route-guards
├── student/              pages + features (live-session, analytics, leaderboard, …)
├── teacher/              pages + features (sessions, interventions, question-generation, …)
└── admin/                pages + features (review-queue, question-editor, publish, …)
```

### Per-feature shape (recommended)

```
modules/teacher/<feature>/
├── pages/                route components
├── components/           feature-specific UI
├── hooks/                use<Feature>Data, use<Feature>Actions
├── api/                  HTTP wrappers around core/api/client
├── state/                TanStack Query keys + mutations
├── types/                request/response DTOs
├── utils/                pure functions used only in this feature
└── tests/                co-located or sibling
```

---

## 4. `common/`

### Purpose
Cross-cutting utilities that are **not platform infrastructure** and **not business features**. Used by `core/` and `modules/`.

### Ownership
- Whoever adds a new shared util maintains it. Review catches accidental role leakage.

### Responsibilities
- Permission matrix (role → allowed actions).
- Form / domain validators.
- Enum constants and lookup tables.
- Helper functions (pure, no React).
- Localization strings (out of scope v1, slot is here).
- Shared static assets (logos, illustrations, fonts).

### Allowed dependencies
- `common/*` (sibling) ✅
- Pure third-party libs ✅

### Forbidden dependencies
- `core/*` ❌
- `modules/*` ❌
- React ❌ (if you need React, it's a hook — that belongs in `core/hooks/`)

### Subfolders

```
common/
├── permissions/          role × action matrix
├── validators/           pure validation functions
├── helpers/              date/string/number pure utilities
├── constants/            enums, lookup tables
├── localization/         strings (v2)
└── assets/               shared static files
```

---

## 5. Dependency Rules (Hard)

```
modules/  ──✓──▶  core/        modules may import from core
core/     ──✗──▶  modules/    core must NEVER import a module

modules/  ──✗──▶  modules/    siblings never import each other
                                 (auth is the only exception — every role needs it)

core/     ──✓──▶  common/     core may use common utilities
modules/  ──✓──▶  common/     modules may use common utilities
common/   ──✗──▶  core/       common must NEVER depend on core
common/   ──✗──▶  modules/    common must NEVER depend on modules
```

| From → To | `core` | `modules/auth` | `modules/student` | `modules/teacher` | `modules/admin` | `common` |
|---|---|---|---|---|---|---|
| `core` | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ |
| `modules/auth` | ✅ | — | ❌ | ❌ | ❌ | ✅ |
| `modules/student` | ✅ | ✅ (token, user) | — | ❌ | ❌ | ✅ |
| `modules/teacher` | ✅ | ✅ (token, user) | ❌ | — | ❌ | ✅ |
| `modules/admin` | ✅ | ✅ (token, user) | ❌ | ❌ | — | ✅ |
| `common` | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## 6. File & Folder Conventions

| Thing | Rule | Example |
|---|---|---|
| Component file | `PascalCase.tsx` | `MetricCard.tsx` |
| Hook file | `camelCase.ts` (use prefix) | `useSessionExpiry.ts` |
| Util file | `camelCase.ts` | `formatters.ts` |
| Type-only file | `PascalCase.ts` (when it's a type) | `SpandanRole.ts` |
| Folder | `kebab-case` | `command-palette/`, `data-display/` |
| Test | co-located `*.test.tsx` or `__tests__/` sibling | `MetricCard.test.tsx` |
| Barrel | `<area>/index.ts` is the **only** public API | `import { Button } from '@/core/design-system'` |
| Internal cross-imports | relative paths (`../<file>`) inside an area | `import { useAuthStore } from '../store'` |

---

## 7. Import Ordering

```ts
// 1. External (Node / third-party)
import { useState } from 'react';
import { create } from 'zustand';

// 2. Internal absolute (@/ alias) — order by layer: common → core → modules
import { SpandanRole } from '@/common/constants';
import { Button } from '@/core/design-system';
import { useAuthStore } from '@/modules/authentication/store';

// 3. Relative (inside the same area)
import { SidebarItem } from './SidebarItem';
```

ESLint `import/order` enforces this.

---

## 8. Promotion Rules

When something is needed in two places, promote it — don't duplicate.

| Signal | Move to |
|---|---|
| Component used in 2+ modules | `core/design-system/components/` |
| Chart/visualization used in 2+ roles | `core/design-system/data-display/` |
| Helper used in 2+ modules | `common/helpers/` |
| Hook used in 2+ modules (not feature-specific) | `core/hooks/` |
| Permission rule for 2+ roles | `common/permissions/` |

If a "promotion" is a one-time thing, copy it; if it would be the second copy, promote it.

---

## 9. Asset Ownership

| Asset | Lives in |
|---|---|
| Logo, wordmark, favicon | `common/assets/` (shared) or `core/design-system/` (if used in chrome) |
| Per-role illustrations | `modules/<role>/assets/` (planned) |
| Fonts (web) | `common/assets/fonts/` (planned) |

---

## 10. Testing Placement

| Type | Place |
|---|---|
| Component unit | co-located `*.test.tsx` |
| Hook unit | co-located `*.test.ts` |
| Integration | `__tests__/` sibling of the area |
| E2E | top-level `e2e/` (out of scope v1) |

---

## 11. Diagrammatic Summary

```
┌─────────────────────────────────────────────────────────────┐
│                          src/                                │
│                                                              │
│   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐       │
│   │   core/     │   │  modules/   │   │   common/   │       │
│   │             │   │             │   │             │       │
│   │ design-sys  │◀──┤ auth        │   │ permissions │       │
│   │ layout      │◀──┤ student     │   │ validators  │       │
│   │ navigation  │◀──┤ teacher     │   │ helpers     │       │
│   │ api         │◀──┤ admin       │   │ constants   │       │
│   │ websocket   │   │             │   │ assets      │       │
│   │ state       │   │             │   │             │       │
│   │ providers   │   │             │   │             │       │
│   │ routing     │   │             │   │             │       │
│   └─────────────┘   └─────────────┘   └─────────────┘       │
│           ▲                                                 │
│           │ uses                                            │
│           └──────────────┐                                  │
│                          ▼                                  │
│                  ┌─────────────┐                            │
│                  │   common/   │                            │
│                  └─────────────┘                            │
└─────────────────────────────────────────────────────────────┘

Inside a feature (recommended shape):

modules/teacher/<feature>/
       │
       ├── pages/        ──▶ route components
       │     │
       │     └── uses ──▶ components/
       │                     │
       │                     └── uses ──▶ hooks/
       │                                       │
       │                                       └── uses ──▶ api/
       │                                                          │
       │                                                          └── uses ──▶ core/api/client
       │
       └── state/  (TanStack Query keys, mutations)
       │
       └── types/  (DTOs mirroring backend service)
       │
       └── tests/  (co-located or sibling)
```

---

## 12. Enforcement

| Rule | How enforced |
|---|---|
| No `core → modules` | ESLint `no-restricted-imports` |
| No sibling `modules/*` | ESLint `no-restricted-imports` |
| `common` has no React | review |
| Barrel exports only | review + `eslint-plugin-boundaries` (planned) |
| One responsibility per folder | review |
| No `any` in committed code | `tsc --noEmit` strict + review |

When a rule has to be broken, write an ADR and link it in the code.
