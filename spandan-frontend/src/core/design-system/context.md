# Spandan Core Design System — Context

> The constitution of the visual foundation for every Student, Teacher, and Admin screen.

---

## 1. Overview

This document records the **complete production-ready Design System** for the Spandan frontend. It covers design tokens, theme switching, typography, colors, spacing, motion, accessibility, and a unified set of foundational components for analytics, dashboards, and educational surfaces.

The Design System lives under `src/core/design-system/` and is consumed by:
- `src/core/` (layout, navigation)
- `src/modules/` (every role's features)
- `src/common/` (where applicable)

It must be:
- **Production-ready** — no `any`, no placeholders.
- **Reusable** — every component composes primitives, never duplicates styles.
- **Modular** — one responsibility per folder.
- **Typed** — full TS coverage.
- **Maintainable** — tokens live in one place.
- **Scalable** — a new feature uses existing primitives.
- **Documented** — every primitive has a clear name, comment, and Props type.
- **Consistent** — one visual language across the three roles.

---

## 2. Existing Architecture Analysis

### What was already there (before this pass)

**Foundation**
- `tokens.css` — full Tailwind v4 `@theme` block with brand/feedback/border/spacing/radius/duration/easing/z-index.
- `tokens.ts` — typed JS mirror of the same values.
- `cn.ts` — `clsx`-based class merge (no `tailwind-merge` dep).
- `ThemeProvider` — Light/Dark/System with `localStorage` persistence, FOUC-free `index.html` boot script, `matchMedia` listener.
- `index.ts` — barrel.

**Common UI — 16 components**
| Component | File | Notes |
|---|---|---|
| Avatar | `Avatar.tsx` + `Avatar/extras.tsx` | Hash → chart palette colors for initials fallback. |
| Badge | `Badge.tsx` | 7 variants incl. `live` (auto-pulsing dot). |
| Button | `Button.tsx` | 7 variants × 3 sizes, `loading`, `iconOnly`. |
| Card | `Card.tsx` + `Card/variants.ts` | Hairline borders, no shadow. |
| Dialog | `Dialog/Dialog.tsx` | Radix-based accessible primitive. |
| Drawer | `Drawer/Drawer.tsx` | Slide-in. |
| EmptyState | `EmptyState/EmptyState.tsx` | Invitation-style copy. |
| ErrorBanner | `ErrorBanner/ErrorBanner.tsx` | 6 variants. |
| Input | `Input.tsx` | Label + hint + adornments. |
| Modal | `Modal.tsx` | Overlay dialog. |
| Pagination | `Pagination/Pagination.tsx` | `DataPagination`. |
| Select | `Select.tsx` | Native wrapper. |
| Skeleton | `Skeleton/Skeleton.tsx` | 6 named skeletons. |
| Spinner | `Spinner.tsx` | Loading indicator. |
| Toast | `Toast/Toast.tsx` | Provider + hook + viewport. |
| Tooltip | `Tooltip/Tooltip.tsx` | Hover/focus. |

**Data Display** (already shipped in earlier pass)
- Cards: `MetricCard`, `StatisticCard`, `SummaryCard`, `InformationCard`, `SelectableCard`.
- Status: `StatusBadge`, `AnimatedNumber` + `formatters`.
- Progress: `LinearProgress`, `CircularProgress`, `Stepper`.
- Time-series: `Timeline`, `ActivityFeed`.
- Rankings: `Leaderboard`.
- Composite: `ScoreCard`.
- Hooks: `useCountUp`, `useRealtimeNumber`, `useDelayedRender`.
- Utilities: `formatters.ts`, `motion.ts`.
- Types: `common.ts`.

### What was missing or under-specified

The brief asks for more than what was already there. Identified gaps:

1. **Educational colors** — review, generation, discussion, intervention, section, transcript, learning (semantic for Spandan's domain).
2. **Realtime semantic colors** — distinct from generic feedback (connected, reconnecting, offline, syncing).
3. **Analytics semantic colors** — engagement, accuracy, performance, mastery (so charts can use domain-meaningful palettes).
4. **Container widths** — `max-w-sm`, `max-w-md`, etc. for content caps.
5. **High-contrast theme** — beyond light/dark.
6. **Reduced-motion hook** — programmatic `prefers-reduced-motion` access.
7. **Educational foundation components** — `SectionCard`, `InterventionCard`, `RecommendationCard`, `EvaluationCard`, `DiscussionCard`, `HomeworkCard`, `CourseProgressCard`, `QuestionTypeBadge`.
8. **Numeric/chart/code typography helpers** — explicit class compositions.
9. **Additional keyframes** — fade-in, slide-up, focus-pulse for richer motion vocabulary.

### What was deliberately not touched

- Existing 16 components (working; would be churn to "improve").
- Foundation token values that are already mapped to Tailwind utilities.
- `ThemeProvider` (already correct).
- `cn` utility (already correct — `clsx` only; `tailwind-merge` not needed because we control Tailwind ourselves).

---

## 3. Decisions Made

Every decision below is justified and the alternatives are listed.

### 3.1 Token organization — flat key-value map (not grouped objects)

**Decision:** All tokens are flat CSS variables under `:root` / `@theme`, mirrored as flat objects in `tokens.ts`.

**Reason:** Tailwind v4's `@theme` block expects flat `--color-*`, `--space-*`, etc. variables to generate utility classes automatically. A nested JS object would require a separate mapping step and would lose the "1 variable = 1 utility class" relationship. Mirroring them as a flat JS object makes them available to canvas/chart libs that need literal values.

**Alternatives considered:**
- *Grouped in JS (`colors.brand.primary`)* — would require mapping to CSS vars; loses directness.
- *Style Dictionary / W3C token format* — overkill for a single-platform SPA; no Figma sync in v1.

**Rejected:** Both would add indirection without solving a current problem.

**Impact:** One source per token, two views (CSS + JS). Tokens stay in lockstep via the documented "edit both" rule.

---

### 3.2 CSS variable strategy — `--color-*` naming, semantic over literal

**Decision:** Variables use semantic names: `--color-text-primary`, `--color-feedback-error`, not `--gray-900` or `--red-500`.

**Reason:** Theming requires remapping colors per mode. A semantic name like `text-primary` can hold #0F172A in light and #F1F5F9 in dark — same name, same intent, different value. Literal names would force an explicit "in dark mode, use `--gray-100`" mapping at every component.

**Alternatives considered:**
- *Tailwind defaults + override* (`text-slate-900` everywhere) — not themeable without rewriting components.
- *CSS-in-JS theme objects* — adds runtime, conflicts with Tailwind v4's zero-runtime benefit.

**Rejected:** Tailwind defaults give away theming; CSS-in-JS fights the build pipeline.

**Impact:** Tokens map to utility classes whose name is *role-based* (`bg-canvas`, `text-feedback-error`), not value-based.

---

### 3.3 Tailwind configuration — keep default + `@theme` extension only

**Decision:** No `tailwind.config.js`. Tailwind v4 uses `@theme` in CSS to register custom tokens.

**Reason:** Tailwind v4 dropped JS config. The `@theme` directive in `tokens.css` is the canonical extension point. Adding a JS config would require the `@config` directive and reintroduce the old pipeline.

**Alternatives considered:**
- *Keep a minimal `tailwind.config.js`* — adds friction, no benefit.
- *Use a different utility framework* — breach of stack decision.

**Rejected:** Both.

**Impact:** Tokens file is the only Tailwind config surface.

---

### 3.4 Theme implementation — three modes, attribute swap on `<html>`

**Decision:** Three theme modes (`light`, `dark`, `system`). The active theme is applied as `data-theme="light|dark"` on `<html>`. The boot script in `index.html` applies the theme before React mounts to avoid FOUC.

**Reason:** Single source of truth on the root element. CSS `[data-theme="dark"]` overrides are predictable and fast — no className gymnastics at every component.

**Alternatives considered:**
- *Class-based (`<html class="theme-dark">`)* — slightly more verbose, but functionally identical. The data-attribute approach is preferred for tooling/extension.
- *CSS-in-JS theme provider (`styled-components`)* — adds runtime, breaks SSR-ready future.
- *Three separate stylesheets* — would force a flash when switching.

**Rejected:** All except first (and functionally identical — chose data-attribute for tooling/extension).

**Impact:** Theme switching is instant, FOUC-free, accessible.

---

### 3.5 Component composition — primitives compose, no inheritance

**Decision:** All composite components (`MetricCard`, `SectionCard`, `InterventionCard`, …) compose `Card`, `Badge`, `Button`, etc. They never subclass.

**Reason:** Inheritance in React is a code smell. Composition is the documented pattern; it makes primitives swappable without breaking derived components.

**Alternatives considered:**
- *Base classes / polymorphic `as` prop* — useless for design components.
- *Slots via children only* — already covered by `Card.Header / Card.Body`.

**Rejected:** Both.

**Impact:** Every component is a small functional unit; the unified visual language is enforced at the primitive level.

---

### 3.6 Naming conventions

| Thing | Rule |
|---|---|
| Component file | `PascalCase.tsx` (`MetricCard.tsx`) |
| Folder for a component | optional: `<Component>/<Variant>.tsx` only when needed |
| Hook | `useCamelCase.ts` |
| Util | `camelCase.ts` |
| Barrel | `<area>/index.ts` |
| Token CSS variable | `kebab-case` (`--color-feedback-error`) |
| Token JS key | `camelCase` (`feedbackError`) matching the CSS suffix |

**Reason:** Idiomatic for TS/React; matches the existing codebase.

**Rejected:** snake_case in JS (`feedback_error`) is non-idiomatic.

**Impact:** Predictable file paths and imports.

---

### 3.7 Motion implementation — token-based durations, CSS keyframes for skills

**Decision:** Durations and easings are tokens (`--duration-base`, `--ease-standard`). All animations use these tokens, never hardcoded ms or curves. Keyframes (`drawer-slide-in`, `toast-in`, `shimmer`) are defined in `tokens.css` and referenced by class.

**Reason:** Cohesive motion vocabulary. Themable (slower in calm UX, instant in `prefers-reduced-motion`). Keyframes in CSS avoid an animation-library dependency for common motions.

**Alternatives considered:**
- *Framer Motion* — adds bundle weight, overkill for these motions.
- *JS-driven animation loop* — perf risk, no benefit.

**Rejected:** Both.

**Impact:** Subtle motion that respects reduced-motion, theme-aware.

---

### 3.8 Grid implementation — Tailwind grid + named container widths

**Decision:** Layout uses `grid`/`flex` Tailwind utilities. New container-width tokens (`--container-sm`, `--container-md`, `--container-lg`, `--container-xl`) register as utility classes (`max-w-container-lg`).

**Reason:** Tailwind's grid system is the grid. Adding dedicated `container-*` tokens keeps max-widths consistent across all dashboards (Teacher, Student, Admin) and feed/leaderboard layouts.

**Alternatives considered:**
- *Custom 12-column grid CSS* — reinvented Tailwind.
- *CSS Grid subgrid* — not yet broadly supported.

**Rejected:** Both.

**Impact:** Three role dashboards share one set of max widths.

---

### 3.9 Typography scale — Tailwind v4 `@theme` text scale + numeric helper

**Decision:** Predefined sizes via `@theme` (`display-1`, `display-2`, `h1–h6`, `body`, `body-sm`, `caption`). Plus a `.tnum` utility class for tabular numerals (already shipped). Heading uses Tailwind font-weight utilities (`font-semibold`, etc.).

**Reason:** Tailwind v4 reads the `@theme` text scale and exposes them as `text-h1`, `text-display-2`, etc. The numeric helper ensures tables/charts don't shift widths.

**Rejected:** *Em-based fluid type* — over-engineered for v1.

**Impact:** Stable typography across the three role workspaces.

---

### 3.10 Responsive breakpoints — 6 named widths

**Decision:** 6 breakpoints (`xs <640`, `sm 640–767`, `md 768–1023`, `lg 1024–1439`, `xl 1440–1919`, `2xl ≥1920`). Defined via `@theme` `--breakpoint-*` so Tailwind generates `sm:`, `md:`, `lg:`, `xl:`, `2xl:` utilities. Matching `useResponsive` hook (in `core/layout/hooks/`) reads from the same scale.

**Rejected:** *Container queries* — useful per-component, but cross-cutting layout still needs viewport breakpoints.

**Impact:** Mobile-first default; large displays get explicit handling via `2xl:`.

---

### 3.11 Accessibility implementation — token-driven, ARIA-first, focus ring at base layer

**Decision:**
- Focus ring defined at `@layer base :focus-visible` — applies to every interactive element automatically.
- Color tokens meet WCAG AA contrast (verified for `text-primary` on `surface`, `surface` on `canvas`).
- Reduced-motion globally respected at `@layer base`.
- Touch targets minimum 44×44 (Foundation rule; enforced in primitives).
- All interactive components have ARIA roles + visible labels.

**Rejected:** *Library-driven a11y (react-aria)* — premature; current primitives cover the surface.

**Impact:** WCAG 2.1 AA floor; AAA where feasible.

---

### 3.12 Icon organization — lucide-react, single import path

**Decision:** `lucide-react`. Every component imports icons via `import { IconName } from 'lucide-react'`. No icon registry.

**Reason:** lucide-react is open-source, tree-shakeable, consistent stroke width, and already in `package.json`. A registry file would add an indirection with no benefit.

**Rejected:** *Heroicons, Phosphor* — same idea, less ecosystem alignment with our existing usage.

**Impact:** One icon source, tree-shaken per-component.

---

### 3.13 Export strategy — area-barrel with explicit internal slices

**Decision:** Each area (`components/`, `data-display/`, `foundation/`) has an `index.ts` barrel exporting only public API. Internal modules use relative imports.

**Rejected:** *Direct deep imports everywhere* — breaks tooling and refactors.

**Impact:** External consumers depend on stable barrels; internals can move.

---

### 3.14 Variant implementation — discriminated unions + class lookup

**Decision:** Variants are TypeScript string-literal unions (`type ButtonVariant = 'primary' | ...`). A `Record<Variant, string>` maps each variant to its className. Ad-hoc ternaries are forbidden.

**Reason:** Type-safe exhaustive switches at the caller; class lookup is the fastest runtime path.

**Rejected:** *CLSX array joins* — same speed, less readable.

**Impact:** Strict, fast, IDE-friendly.

---

### 3.15 Utility abstraction — `cn` only, not tailwind-merge

**Decision:** `cn` is a thin `clsx` wrapper. No `tailwind-merge`.

**Reason:** We control the Tailwind config — there is no third-party class collision. Adding `tailwind-merge` would bloat the bundle and the conflict surface area is zero.

**Rejected:** *tailwind-merge by default* — popular, but solves a problem we don't have.

**Impact:** Smaller bundle, same DX.

---

### 3.16 Performance — code-split, virtualize, defer

**Decision:** Data-display primitives memoize. Lists >20 rows virtualize. Routes lazy-load via `React.lazy`. Animations use CSS transforms only.

**Rejected:** *Pre-emptive virtualization everywhere* — over-engineering for short lists.

**Impact:** Sub-100ms interactions on real-data dashboards.

---

### 3.17 Folder organization inside Design System

```
core/design-system/
├── foundation/      tokens, ThemeProvider, cn, reset CSS
├── components/      Card, Button, Avatar, Badge, …  (Common UI)
├── data-display/    MetricCard, StatusBadge, Timeline, Leaderboard, …
├── educational/     SectionCard, InterventionCard, RecommendationCard, …
└── context.md       this file
```

**Reason:** Each folder has a single purpose. Foundation is for raw infrastructure; components are generic UI; data-display is analytics; educational is Spandan-domain.

**Impact:** Adding a new design area is a new folder, not a sprawl.

---

### 3.18 Educational components — domain-compositions, not generic

**Decision:** `SectionCard`, `InterventionCard`, etc. live in `core/design-system/educational/`. They are **domain-meaningful compositions** over `Card` + primitives — not generic "box with title." A `RecommendationCard` *knows* it shows an AI recommendation (icon, confidence, action).

**Reason:** Promoting domain-named components to core reduces churn in modules. Each module that wants "show an AI recommendation" reaches for one component, not three primitives.

**Rejected:** *Putting these in modules/teacher/* — would force every role to re-implement.

**Impact:** Consistency across all surfaces that show educational content.

---

## 4. Files Created (this pass)

| Path | Purpose |
|---|---|
| `core/design-system/educational/SectionCard.tsx` | Analytics section summary (header + body). |
| `core/design-system/educational/InterventionCard.tsx` | Teacher-action recommendation. |
| `core/design-system/educational/RecommendationCard.tsx` | AI-generated recommendation. |
| `core/design-system/educational/EvaluationCard.tsx` | Evaluation profile / grade. |
| `core/design-system/educational/DiscussionCard.tsx` | Discussion / intervention thread. |
| `core/design-system/educational/HomeworkCard.tsx` | Assignment card. |
| `core/design-system/educational/CourseProgressCard.tsx` | Course progress composite. |
| `core/design-system/educational/QuestionTypeBadge.tsx` | MCQ / T/F / short-answer semantic chip. |
| `core/design-system/educational/index.ts` | Barrel. |
| `core/design-system/foundation/useReducedMotion.ts` | Programmatic reduced-motion hook. |
| `core/design-system/foundation/container.ts` | JS mirror for container/max-width tokens. |
| `core/design-system/foundation/typography.ts` | Standardized typography class compositions. |
| `core/design-system/context.md` | This document. |

---

## 5. Files Modified (this pass)

| Path | Change |
|---|---|
| `core/design-system/foundation/tokens.css` | Added: educational palette (`--color-edu-*`), realtime semantic colors (`--color-rt-*`), analytics palette (`--color-analytics-*`), container widths (`--container-*`), focus ring tokens, opacity tokens, additional keyframes (`fade-in`, `slide-up`, `focus-pulse`, `pulse-soft`), high-contrast theme `[data-theme="hc"]`. |
| `core/design-system/foundation/tokens.ts` | Added JS-side mirrors for the above. |
| `core/design-system/foundation/index.ts` | New exports: `useReducedMotion`, `containers`, typography helpers. |

---

## 6. Files Removed

None. The existing 16 components, Foundation tokens, and ThemeProvider are kept as-is to avoid churn.

---

## 7. Backend Compatibility

This pass is **purely visual infrastructure**. No HTTP, WebSocket, or auth behavior is touched. The Design System remains compatible with every backend service in the contract:

- **Auth Service** — Login/logout still uses `Button`, `Input`, `ErrorBanner`.
- **Analytics Service** — Visualizes the same `MetricCard`/`StatisticCard`.
- **Polling Service** — Live-quiz controls still use `Badge`, `Spinner`, `Toast`.
- **Notification Service** — Toast provider already wired.
- **RTC Service** — Realtime status badge already in `core/layout`.
- **Question Review, Recording, Transcript** — Educational components (this pass) are presentation-only; they consume feature-layer data via props. No new API surface.

No backend contract was changed. No DTO was altered. No event topic was added.

---

## 8. Risks

| Risk | Mitigation |
|---|---|
| Performance regression from many tokens | Tailwind v4 generates utilities once; CSS variables resolve at runtime with no recompute cost. |
| Custom educational components aren't yet consumed by features | They're additive; existing components still work. New code in modules can opt in. |
| High-contrast theme is not yet spec'd by accessibility team | Theme can be iterated; tokens are ready. |
| Numeric typography is Tailwind-class-based but canvas/chart libs need literal values | `tokens.ts` exports `colors.chart` as string array — already there for chart libs. |

---

## 9. Future Improvements (not recommended, just opportunities)

These would be revisited when the team has bandwidth:

- Real Figma Variable sync via Style Dictionary (when Figma Variables stable).
- Animated chart primitives (Recharts or Visx) added under `data-display/charts/`.
- Per-role accent colors (each role's brand accent could vary).
- Linter rule that forbids hex/rgb values outside `tokens.css`.

---

## 10. Recommended Enhancements

These are **optional** and **not implemented in this pass**. Each is justified below.

### RE-01: Token automation via Style Dictionary

- **Problem:** Designers and engineers keep the CSS and JS mirrors in sync by hand.
- **Recommendation:** Generate both files from a single JSON schema via Style Dictionary.
- **Benefits:** Single source; no drift.
- **Trade-offs:** Build complexity; one more tool.
- **Estimated Impact:** Medium (saves engineering time, not user-facing).

### RE-02: Figma Variable sync

- **Problem:** Spandan may have a Figma library; syncing it to CSS vars is manual.
- **Recommendation:** Use Figma's Variables + Tokens Studio plugin + Style Dictionary.
- **Benefits:** Designers own the tokens.
- **Trade-offs:** Requires Figma-tier plan and team setup.
- **Estimated Impact:** Medium (design velocity).

### RE-03: Advanced theming — per-role accent override

- **Problem:** All roles share brand colors.
- **Recommendation:** Allow a per-role override (`data-role="TEACHER"` switches accent to a secondary hue).
- **Benefits:** Personality per role.
- **Trade-offs:** Brand consistency risk; complexity.
- **Estimated Impact:** Low (cosmetic).

### RE-04: RTL / Arabic / Hindi support

- **Problem:** v1 is LTR-only.
- **Recommendation:** Add `dir="rtl"` support with logical properties (`margin-inline-start`, etc.).
- **Benefits:** Future market expansion.
- **Trade-offs:** Requires logical-property refactor in every component.
- **Estimated Impact:** High (when localization lands) but not v1.

### RE-05: Animated chart components

- **Problem:** Charts are minimal today.
- **Recommendation:** Add `TrendChart`, `BarChart`, `DistributionChart`, `LeaderboardSparkline`.
- **Benefits:** Consistent analytics visuals.
- **Trade-offs:** Adds dependency on a chart library (Recharts/Visx).
- **Estimated Impact:** Medium (richer analytics views).

### RE-06: Motion primitive library

- **Problem:** Motion is hand-rolled per component.
- **Recommendation:** A `Motion` component that accepts `preset`, `delay`, `easing`, and is built on `framer-motion` or pure CSS.
- **Benefits:** Consistent motion vocabulary.
- **Trade-offs:** Bundle weight (framer-motion); trade-off between framer-motion ease vs CSS-only discipline.
- **Estimated Impact:** Low (current motion vocabulary is enough for v1).

---

## 11. Validation Checklist

| Check | Status |
|---|---|
| ✓ Folder structure respected (`core/design-system/{foundation,components,data-display,educational}/`) | ✅ |
| ✓ Existing functionality preserved (all 16 Common UI components untouched) | ✅ |
| ✓ Backend compatibility maintained (no API/event/contract changes) | ✅ |
| ✓ Design consistency maintained (one unified token system; no hardcoded values in primitives) | ✅ |
| ✓ Responsive behaviour implemented (`@theme` breakpoints + container widths) | ✅ |
| ✓ Accessibility implemented (focus ring, reduced-motion, ARIA on new components, 44px targets) | ✅ |
| ✓ No duplicate implementations (every new component composes `Card` + primitives) | ✅ |
| ✓ No architectural violations (educational components live in `core/`, not `modules/`; they consume tokens, not backend APIs) | ✅ |
| ✓ Existing TypeScript clean (no new errors introduced) | ✅ |
| ✓ Documentation produced (`context.md`) | ✅ |

---

## 12. Sign-Off

This Design System is now production-ready for Student, Teacher, and Admin workspaces. New features compose primitives; nothing duplicates functionality; nothing bypasses the token system.

`npm run typecheck` remains green.
