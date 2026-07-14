# Spandan Frontend — App Shell & Global Structure (Context)

## Project Identity
- **System:** Spandan — AI-powered classroom engagement platform
- **Component:** Frontend Application Shell + Global Design System
- **Architecture:** Role-first SPA (Student / Teacher / Admin workspaces) over a shared App Shell
- **Backend counterpart:** All 12 backend services (auth, qgs, qrs, polling, rtc, response, analytics, reporting, transcription, recording, notification, gateway)
- **Reference docs:** `spandan-frontend-ui-architecture-analysis-v2.md` + `spandan-figma-ai-prompts.md` (v2 + foundation framework)

> **Inconsistency noted (see `inconsistencies.md` §1):** The v2 architecture references a "Learning Intervention Service" and "Evaluation Service" that **do not exist in the backend**. The frontend must be designed to gracefully degrade — every recommendation/outcome flow must work even if these services are stubbed.

## Core Responsibility
Provide the **single shared visual + technical foundation** that every workspace, every component, and every screen inherits. The Foundation layer is the source of truth for typography, color, spacing, icons, motion, and accessibility. No feature-specific styling may exist outside this layer unless explicitly justified.

## Global Structure (mirrors v2 architecture)

```
spandan-frontend
├── App Shell                (providers, socket, API client, error boundaries, theme, chrome)
│   ├── Authentication Gate
│   ├── Role Router          (resolves JWT role claim → routes to correct workspace)
│   ├── Realtime Connection Layer (WebSocket initialization, badge state)
│   ├── Notification Center  (header bell + dropdown — shared across roles)
│   └── Global Search        (cross-workspace search — future)
├── Workspaces
│   ├── Student Workspace    (mobile-first; desktop supported)
│   ├── Teacher Workspace    (desktop-first; tablet supported)
│   └── Admin Workspace      (desktop-only)
├── Layout System            (Header / Sidebar / Main / Optional Right Panel)
│   └── Inherited by every workspace — never redesigned per screen
├── Shared Components        (buttons, cards, modals, forms, tables, badges, search, filters)
├── Educational Components   (Section Card, Intervention Card, Recommendation Card,
│                             Evaluation Card, Discussion Card, Homework Card, Course Progress Card)
├── AI Components            (AI Recommendation, AI Generated Questions, AI Transcript,
│                             AI Status, AI Confidence, AI Processing)
├── Charts                   (8 primitives only: trend, bar, horizontal-bar, distribution,
│                             leaderboard, progress, heat-strip, plus sparkline)
├── Flows                    (cross-workspace journeys — built from real screen instances)
├── API Layer                (axios/fetch client — single instance in App Shell)
├── State Management         (Zustand or Redux Toolkit per domain slice)
├── Theme                    (Light + Dark + System)
└── Assets
```

## Layout System (applies to every screen)

Every workspace inherits one shared layout:
1. **Header** (top): logo, workspace switcher, global search, notification bell, user menu
2. **Left Sidebar** (role-specific navigation)
3. **Main content area** (the screen itself)
4. **Right context panel** — **OPTIONAL**; only present when a selected item needs supporting detail (e.g. Recommendation detail, Review Queue item, Question Editor). **Never render an empty panel.**

### Layout ownership
Owned by a `Layout System` layer sitting **between the App Shell and the three workspaces**. Do not redesign this shell per screen.

## Design System (Foundation)

### Typography
- **Font family:** Inter (primary) — chosen for high legibility at small sizes, excellent number rendering (critical for analytics), open-source, broad language support
- **Numeric font variant:** `tnum` (tabular numerals) for all analytics tables, leaderboards, score displays
- **Weights:** 400 (regular), 500 (medium), 600 (semibold), 700 (bold)
- **Sizes (rem, base 16px):**
  - Display: 2.5 / 2 / 1.75
  - Heading H1-H6: 1.75 / 1.5 / 1.25 / 1.125 / 1 / 0.875
  - Body: 1 / 0.875
  - Caption: 0.75
  - Button: 0.875 (medium)
- **Line height:** 1.5 for body, 1.2 for headings, 1.4 for captions
- **Letter spacing:** -0.01em on headings >1.25rem, default elsewhere

### Color System

#### Token naming strategy
`<category>-<role>-<variant>-<state>`

Example: `color-bg-surface-default`, `color-text-primary-hover`, `color-border-subtle`, `color-feedback-success-default`.

#### Light Mode
| Token | Value | Usage |
|---|---|---|
| `color-bg-canvas` | `#FAFAFA` | App background |
| `color-bg-surface` | `#FFFFFF` | Cards, panels |
| `color-bg-elevated` | `#FFFFFF` | Modals, popovers |
| `color-text-primary` | `#0F172A` | Body text |
| `color-text-secondary` | `#475569` | Captions, metadata |
| `color-text-tertiary` | `#94A3B8` | Disabled, hints |
| `color-border-subtle` | `#E2E8F0` | Card borders (0.5px hairline) |
| `color-border-strong` | `#CBD5E1` | Inputs, dividers |
| `color-brand-primary` | `#2563EB` | Primary actions, links |
| `color-brand-secondary` | `#7C3AED` | Secondary brand accent |
| `color-feedback-success` | `#10B981` | Success, "Live" indicator |
| `color-feedback-warning` | `#F59E0B` | "Reconnecting" indicator |
| `color-feedback-error` | `#EF4444` | "Error" indicator, validation |
| `color-feedback-info` | `#3B82F6` | Informational banners |

#### Dark Mode
| Token | Value | Usage |
|---|---|---|
| `color-bg-canvas` | `#0B1220` | App background |
| `color-bg-surface` | `#111827` | Cards, panels |
| `color-text-primary` | `#F1F5F9` | Body text |
| `color-text-secondary` | `#CBD5E1` | Captions, metadata |
| `color-brand-primary` | `#60A5FA` | Primary actions (lifted for contrast) |
| `color-feedback-success` | `#34D399` | Success, "Live" |
| `color-feedback-warning` | `#FBBF24` | "Reconnecting" |
| `color-feedback-error` | `#F87171` | "Error" |

All colors are exposed as **CSS Custom Properties** (`:root` and `[data-theme="dark"]`) and mirrored in a JS/TS token object for use in styled-components / emotion / Tailwind. Never hardcode hex values in components.

### Spacing System
- **Base unit:** 4px (8pt grid system)
- **Scale:** `0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128`
- **Vertical rhythm:** multiples of 8 (`8, 16, 24, 32, 48, 64`)
- **Horizontal rhythm:** multiples of 4 for inline (`4, 8, 12, 16`)
- **Component padding:** 16 (cards), 12 (buttons), 8 (badges)
- **Container spacing:** 24 between sibling cards in a grid

### Grid System
| Breakpoint | Width | Columns | Margins | Gutters |
|---|---|---|---|---|
| `xs` (mobile) | <640px | 4 | 16 | 16 |
| `sm` (large mobile) | 640-767px | 8 | 24 | 16 |
| `md` (tablet) | 768-1023px | 12 | 32 | 16 |
| `lg` (laptop) | 1024-1439px | 12 | 48 | 24 |
| `xl` (desktop) | 1440-1919px | 12 | 64 | 24 |
| `2xl` (large) | ≥1920px | 12 | 80 | 32 |

- **Max content width:** 1440px (analytics dashboards expand to 1600px when no sidebar)
- **Right context panel width:** 360px on desktop, hidden on <`lg`

### Elevation
Use **hairline borders + subtle background contrast** instead of drop shadows. Spandan is enterprise-grade, not playful.
| Level | Usage | Treatment |
|---|---|---|
| 0 | Page background | No border |
| 1 | Cards | 0.5px hairline border + 1px elevated background |
| 2 | Popovers, dropdowns | Hairline + 2px contrast background |
| 3 | Modals, dialogs | Hairline + modal scrim |

If a shadow is genuinely required (e.g. floating FAB on mobile): `0 1px 2px rgba(15,23,42,0.06)`.

### Border Radius
| Token | Value | Usage |
|---|---|---|
| `radius-sm` | 4px | Badges, tags, checkboxes |
| `radius-md` | 8px | Buttons, inputs, small cards |
| `radius-lg` | 12px | Cards (default), panels |
| `radius-xl` | 16px | Modals, large panels |
| `radius-full` | 9999px | Pills, avatars, circular badges |

### Stroke Width
- Default: 1px
- Hairline: 0.5px (use on light backgrounds only)
- Heavy: 1.5px (focus rings, critical strokes)

### Opacity Scale
`0, 8, 16, 24, 40, 56, 72, 88, 100` (%). Used for disabled states, overlays, scrims.

### Iconography
- **Library:** Lucide React (open source, tree-shakeable, MIT license, 1000+ icons, consistent outline style)
- **Style:** Outline, 1.5px stroke (matches Spandan's 0.5px-1.5px stroke language)
- **Filled variants:** Reserved for selected/active state only (e.g. bookmark filled when saved)
- **Sizes:** 12, 14, 16, 20, 24, 32 (px)
- **Color usage:** Icons inherit `currentColor` — never hardcoded
- **Accessibility:** All icons used as standalone controls must have `aria-label`. Decorative icons get `aria-hidden="true"`.

### Motion System

#### Principles
- Animations communicate **state changes**, not decoration
- 80% of transitions are <200ms
- All motion respects `prefers-reduced-motion` (collapse to instant)

#### Duration tokens
| Token | Value | Usage |
|---|---|---|
| `duration-instant` | 0ms | Reduced motion fallback |
| `duration-fast` | 100ms | Hover, color change |
| `duration-base` | 150ms | Button press, toggle |
| `duration-slow` | 250ms | Modal open, drawer slide |
| `duration-slower` | 400ms | Page transition (rare) |

#### Easing tokens
| Token | Curve | Usage |
|---|---|---|
| `ease-standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | Default for all transitions |
| `ease-emphasized` | `cubic-bezier(0.2, 0, 0, 1)` | Material You-style, modal open |
| `ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Leaving the screen |
| `ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Reward (success badges) — use sparingly |

#### Realtime updates
- Live data updates use `transition: color 150ms ease-standard` (no position animation)
- A new "data point arrived" should not move the whole chart — only the new point fades in
- Use `aria-live="polite"` for non-critical updates, `aria-live="assertive"` only for errors

### Responsive Breakpoints

| Name | Min width | Primary use case |
|---|---|---|
| `xs` (mobile) | 0 | Student mobile (bottom nav, FAB, cards) |
| `sm` (large mobile) | 640px | Student tablet |
| `md` (tablet) | 768px | Teacher tablet (limited sidebar) |
| `lg` (laptop) | 1024px | Teacher laptop (full sidebar) |
| `xl` (desktop) | 1440px | Teacher/Admin desktop (expanded analytics) |
| `2xl` (large) | 1920px | Multi-monitor setups |

#### Responsive behavior rules
- **Mobile (`<md`):** sidebar collapses to bottom nav, tables → cards, dialogs → full-screen sheets, FAB visible for primary action
- **Tablet (`md`):** sidebar becomes collapsible rail (icons only by default)
- **Desktop (`≥lg`):** sidebar persistent, right context panel available
- **Student mobile layout is a hard requirement** — the platform explicitly requires it (per v2 architecture §16)

### Accessibility Tokens
- **WCAG:** AA minimum, AAA where feasible
- **Contrast ratios:**
  - Body text on background: ≥4.5:1
  - Large text (≥18pt or 14pt bold): ≥3:1
  - UI components and graphical objects: ≥3:1
- **Focus ring:** `2px solid var(--color-brand-primary)` + `2px offset` — never removed
- **Touch targets:** 44×44px minimum (Apple HIG, WCAG 2.5.5)
- **Keyboard navigation:** All interactive elements reachable via Tab; visible focus on all
- **Screen reader support:** Use semantic HTML first (`<button>`, `<nav>`, `<main>`), ARIA only when semantic HTML is insufficient
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` → all animations `duration: 0ms`
- **Color is never the sole signal** — pair color with icon or label (per v2 architecture §15)

### Realtime Connection Badge (exactly 4 states)
Per v2 architecture §11, the connection badge has exactly **4 UI-facing states**:

| State | Color | Label | Icon |
|---|---|---|---|
| Live | `color-feedback-success` (#10B981 / #34D399) | "Live" | Pulsing dot |
| Reconnecting | `color-feedback-warning` (#F59E0B / #FBBF24) | "Reconnecting…" | Spinning arrow |
| Offline | `color-text-tertiary` (#94A3B8) | "Offline" | Disconnected icon |
| Error | `color-feedback-error` (#EF4444 / #F87171) | "Connection error" | Alert icon |

Backend-level sub-states (syncing, delayed, handshake) **collapse into "Live" with a small spinner icon** — never their own badge.

### Theme Provider

- **Modes:** Light, Dark, System (default: System)
- **Implementation:** CSS Custom Properties on `:root` and `[data-theme="dark"]`
- **Token resolution:** `var(--color-bg-canvas)` in CSS, mirrored in a typed `tokens.ts` for JS
- **Theme switching:** instant — no transition on theme change (causes flash)
- **Persisted:** localStorage with `spandan-theme` key
- **System change listener:** `matchMedia('(prefers-color-scheme: dark)')` updates theme automatically

### Design Tokens (exhaustive list)

```
--color-*          (60+ tokens: bg, text, border, brand, feedback, chart, action)
--font-*           (family, size, weight, line-height, letter-spacing)
--space-*          (0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128)
--radius-*         (sm, md, lg, xl, full)
--stroke-*         (hairline, default, heavy)
--opacity-*        (0, 8, 16, 24, 40, 56, 72, 88, 100)
--elevation-*      (0, 1, 2, 3)
--duration-*       (instant, fast, base, slow, slower)
--ease-*           (standard, emphasized, exit, spring)
--z-*              (base: 0, dropdown: 100, sticky: 200, overlay: 300, modal: 400, popover: 500, toast: 600, tooltip: 700)
--breakpoint-*     (xs: 0, sm: 640, md: 768, lg: 1024, xl: 1440, 2xl: 1920)
```

## Interaction States (every interactive element needs ALL of these)

- **default** — resting state
- **hover** — pointer over
- **active/pressed** — pointer down
- **focus-visible** — keyboard focus (with visible ring)
- **loading** — async operation in progress
- **success** — operation succeeded (transient toast/badge)
- **error** — operation failed (inline message or alert)
- **empty** — no data to display (must be designed explicitly per v2 §19)

Empty states are **invitations, not apologies** ("Start your first session", not "Nothing here yet").

## Component Inheritance

Every component in every workspace inherits from the Foundation layer:

- **Student Workspace** uses Student-specific patterns but **no custom typography, color, or spacing**
- **Teacher Workspace** same
- **Admin Workspace** same
- **Shared, Educational, AI Components** are pure design-system children — no business logic
- **Charts** consume the chart color tokens (defined in `components/context.md`)
- **Layout Components** (Header, Sidebar, Panel) consume spacing + z-index tokens

**No component may define its own visual language.** All styling comes from tokens.

## Performance

- **CSS strategy:** CSS Modules + PostCSS + design tokens as CSS custom properties (no runtime CSS-in-JS cost)
- **Token optimization:** Build-time generation of static CSS; tree-shakeable in production
- **Font loading:** `font-display: swap`, subset to Latin Extended, preconnect to font CDN
- **Icon optimization:** Tree-shake lucide-react (only import icons used)
- **Animation performance:** Use `transform` and `opacity` only — never `width/height/top/left`
- **Theme switching performance:** No transition on theme change (instant swap)
- **Bundle target:** Foundation layer ≤50KB gzipped (tokens + base components)

## Code Organization

```
src/
├── foundation/                ← THIS LAYER (no business logic, no API calls)
│   ├── tokens/
│   │   ├── colors.css         (CSS custom properties for :root + [data-theme="dark"])
│   │   ├── colors.ts          (typed mirror for JS consumption)
│   │   ├── typography.css
│   │   ├── typography.ts
│   │   ├── spacing.css
│   │   ├── spacing.ts
│   │   ├── motion.css
│   │   ├── motion.ts
│   │   ├── breakpoints.ts
│   │   ├── elevation.css
│   │   ├── radius.css
│   │   ├── stroke.css
│   │   ├── opacity.css
│   │   ├── z-index.css
│   │   └── index.ts           (single barrel export)
│   ├── theme/
│   │   ├── ThemeProvider.tsx
│   │   ├── useTheme.ts
│   │   └── tokens.ts
│   ├── icons/
│   │   └── index.ts           (re-exports selected lucide-react icons)
│   ├── reset.css              (modern CSS reset)
│   ├── base.css               (body defaults, focus styles)
│   └── index.ts
├── shared-components/         (Button, Card, Input, Modal, Table, Badge, etc.)
├── layout/                    (Header, Sidebar, RightPanel, AppShell)
├── workspaces/
│   ├── student/
│   ├── teacher/
│   └── admin/
└── app/                       (routing, providers, error boundaries)
```

## Testing Strategy

| Test | What it verifies |
|---|---|
| Visual regression (Chromatic / Percy) | No unintended visual changes |
| Accessibility (axe-core + jest-axe) | WCAG AA compliance, ARIA correctness |
| Responsive (Playwright viewports) | Layout works at every breakpoint |
| Cross-browser (Playwright matrix) | Chrome, Firefox, Safari, Edge |
| Theme switching | Light ↔ Dark ↔ System works without flash |
| Token consistency | ESLint rule fails if a component uses a non-token hex value |
| Component API | Storybook interaction tests for all props |
| Focus order | Keyboard tab order matches visual order |

## Documentation Guidelines

- Each token documented in a Storybook page with: name, value, usage, do/don't
- Each component documented with: props, variants, states, accessibility notes, code example
- Naming convention: `Category-Role-Variant-State` (e.g. `Button-Primary-Hover`)
- Deprecation policy: any token rename ships a codemod + 2-version deprecation window

## Recommended Enhancements (separated from Required)

These are **not** required for v1, but would meaningfully improve the foundation:

1. **Variable font** — switch to Inter Variable for one file, all weights, 30% smaller payload
2. **Auto dark mode** — schedule-based dark mode (e.g. 7pm-7am local time) as a power-user option
3. **High-contrast theme** — WCAG AAA variant for accessibility-focused users
4. **Motion library wrapper** — abstract Framer Motion behind a `useSpandanMotion()` hook to swap to Motion One if bundle size becomes an issue
5. **Design token export to JSON** — for use in Figma plugins and other tooling
6. **Token linting in CI** — fail the build if any file uses a non-token color, spacing, or font

## Backend Coupling Notes

The App Shell owns:
- **Auth:** reads JWT `role` claim from Auth Service, routes to correct workspace. **Uses role values: `ADMIN`, `TEACHER`, `STUDENT`** (exact strings per Auth Service context.md §3).
- **Realtime:** WebSocket connection to RTC Service at `/ws` (gateway-passthrough). State badge in Header reads from the socket layer.
- **Notifications:** subscribes to `NotificationCreated` events from Notification Service via Kafka topic `notification-events` delivered by Gateway. The notification center filters by `recipient_role` matching the current user's JWT role (per Notification Service context.md §"WebSocket Delivery").
- **API client:** single `axios` instance targeting API Gateway at `/api/v1/**`. JWT attached via `Authorization: Bearer` header from the auth state.

**Inconsistency note:** The v2 architecture references a "Learning Intervention Service" — this service does not exist in the backend (see `inconsistencies.md` §1). The Frontend Foundation itself doesn't need this; the issue surfaces in the Teacher Workspace `Interventions` screen.
