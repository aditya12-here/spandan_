# Spandan Frontend — Common Assets Architecture (Context)

> Phase 1 deliverable — Architecture analysis, engineering decisions, and implementation plan.
> Phase 2 will produce the production-ready code based on this document.

---

## 1. Overview

### Purpose

Produce the engineering implementation plan for the **Frontend Assets Architecture** of the Spandan platform. The Assets Architecture is the centralized infrastructure for **every static visual resource** the application ships — logos, icons, illustrations, images, fonts, audio, video, documents, and animation assets. It lives under `src/common/assets/` and is consumed by `core/` infrastructure and every module (Authentication, Student, Teacher, Admin).

Assets are **platform infrastructure** — they provide reusable visual building blocks. They do not contain business logic, do not own state, and do not depend on feature modules. Module-specific assets (e.g., quiz question illustrations, teacher dashboard mockups) live inside their respective modules; this layer provides only what is genuinely cross-cutting.

### Objectives

1. **One canonical home** — Every static asset ships from `src/common/assets/`. No module owns a duplicate.
2. **Tree-shakable imports** — Each asset is a named export; Vite tree-shakes unused resources.
3. **Typed access surface** — Each category exposes a typed manifest so consumers get autocomplete and the compiler catches typos.
4. **Theme-aware** — Logos, illustrations, and decorative images have dark/light/high-contrast variants where appropriate.
5. **Optimized by default** — SVG sprites, modern image formats (WebP/AVIF), responsive sizing, lazy loading, and bundle splitting built into the import surface.
6. **Accessibility-ready** — Every visual asset ships with documented alt-text conventions, decorative/functional classification, and reduced-motion alternatives where animation is involved.
7. **Backend-compatible** — The architecture accepts backend-delivered assets (e.g., user-uploaded profile pictures, dynamically resolved illustrations) without code changes. A `RemoteAsset` type and helpers slot in alongside static imports.
8. **Production-ready serving** — Vite handles fingerprinting, cache-control, and CDN-friendly output via `import.meta.url`.

### Scope

- Logo architecture (application, brand, favicons, app icons, versioning).
- Icon architecture (SVG, naming, organization, accessibility).
- Illustration architecture (empty-states, onboarding, generics, theme variants).
- Image architecture (backgrounds, placeholders, responsive images, optimization, lazy loading).
- Font architecture (self-hosted fonts, fallbacks, loading strategy, performance).
- Animation assets (Lottie, SVG-based, loading and success states).
- Audio assets (notification sounds, accessibility cues — infrastructure only).
- Document assets (PDF templates, sample resources).
- Theme assets (dark/light/high-contrast variants).
- Accessibility assets (alternative text strategy, decorative classification).
- Asset utilities (manifest, import helpers, fallback strategy, placeholders, version pinning).
- Performance infrastructure (compression, tree shaking, code splitting, lazy loading).
- Module integration (Authentication, Student, Teacher, Admin).
- Backend compatibility hooks (RemoteAsset, dynamic URL resolution).

**Out of scope (this prompt):**
- Generating the actual SVG/PNG/WEBP/MPEG files (design system produces these in parallel).
- Brand identity (colors, typography weight, voice) — defined in `core/design-system/`.
- Business-specific assets (quiz illustrations, evaluation profile avatars, teacher course thumbnails) — owned by their feature modules.
- Backend asset delivery API (a future prompt covers dynamic asset endpoints).
- Native app iconography (iOS/Android — separate deliverable).
- Asset CDNs and global delivery optimization (future, RE-AS-1).

---

## 2. Existing Architecture Analysis

### Current Assets State

| Location | Content | Status |
|---|---|---|
| `src/common/assets/` | Empty directory | Designated home; nothing implemented |
| `public/` | Does not exist | Vite has no static root yet |
| `index.html` | References `/favicon.svg` | Missing — would 404 |
| `package.json` | No asset pipeline dependencies | `lucide-react` is installed (icons are third-party) |
| `src/core/design-system/components/Avatar.tsx` | Letter-fallback `Avatar` component | Renders initials with a color palette; no asset image fallback yet |
| `src/core/design-system/components/Skeleton/` | Skeleton placeholders | Inline SVG, not an asset |
| `src/core/design-system/data-display/leaderboard/` | Uses `Avatar` with `src` prop | Consumers supply URLs — no shared asset helpers |
| `src/core/layout/header/ProfileMenu.tsx`, `UserMenu.tsx` | Render `Avatar` for current user | No asset registry |
| `src/modules/authentication/` | Inline empty-state copy; no illustration assets | Future targets for shared onboarding illustrations |

### Strengths

- **`src/common/assets/` directory is scaffolded** — designated home exists, no reorganization needed.
- **`Avatar` component already supports both initials and `src` URLs** — the asset consumer side is partially built.
- **`lucide-react` is installed and used** — icon strategy is already established as "tree-shakable npm icon set". We do not need to ship our own icon library; we only ship branded custom icons.
- **Skeleton components live in `design-system/components/`** — placeholder pattern is consistent.
- **TypeScript strict** — typed imports, no `any`.
- **Vite 5 + ESM** — native asset imports (`import url from './x.svg?url'`, `?raw`, `?inline`) all supported.
- **Strict pure-function philosophy** — utility helpers are not asset-aware yet, but the pattern is established.

### Weaknesses

1. **No assets directory contents.** `src/common/assets/` is empty.
2. **No `public/` folder.** Vite's static root does not exist; the favicon referenced in `index.html` would 404.
3. **No logo or branding exists yet.** The application name is "Spandan" but no logo SVG, no favicon, no app icons.
4. **No illustration library.** Empty-state placeholders, onboarding visuals, and decorative imagery are text-only today.
5. **No responsive image strategy.** Components that accept image URLs (Avatar, leaderboard entries, activity feeds) do not use `<picture>` / `srcset` / `sizes`.
6. **No SVG optimization pipeline.** Inline SVGs from design-system components contain whitespace, comments, and unused paths.
7. **No icon registry for branded icons.** `lucide-react` covers generic UI icons, but the brand needs custom icons (e.g., role-specific glyphs, app logo as an icon).
8. **No font strategy.** The current implementation likely uses system fonts via Tailwind defaults. Self-hosted fonts (if any) are not declared or preloaded.
9. **No placeholder/fallback convention.** When a profile picture 404s or is missing, what does the app render? Today the user sees a broken image or an `<Avatar>` with no `src` (which silently falls back to initials — but there's no documented fallback contract).
10. **No CDN/asset versioning strategy.** When assets change, cache invalidation depends on URL query strings or busting in code (currently neither).
11. **No CSP-friendly imports.** Inline SVGs from lucide-react are embedded via React components (CSP-safe). But raw SVG imports via `?raw` or `<img src=...>` need policies.
12. **No accessibility classification.** The codebase has no convention for `decorative` (alt="") vs `informative` (descriptive alt) assets.

### Compatibility Analysis

| Concern | Status |
|---|---|
| React 18 + Vite native imports | ✅ Vite handles `?url`, `?raw`, `?inline`, `?worker` imports natively |
| TypeScript strict | ✅ Typed asset manifests prevent typos |
| Vite 5 + tree shaking | ✅ Each asset is a named export; unused assets eliminated |
| Tailwind v4 + inline SVG | ✅ Tailwind utilities compose with `currentColor` for theme-aware SVGs |
| lucide-react coexistence | ✅ Branded icons in `assets/icons/` layer atop `lucide-react` |
| Future CDN / dynamic assets | ✅ `RemoteAsset` type stubs in the manifest; no rewiring |
| PWA / offline | ✅ Vite PWA plugin can pre-cache public assets later |
| Browser `<picture>` and `srcset` | ✅ Standards-based responsive images work out of the box |
| CSP with inline SVGs | ✅ Lucide + custom SVGs are JS-imported; no inline `<style>` |
| Tests | ✅ Vite's import-meta asset URLs are testable in happy-dom |

---

## 3. Relevant Backend Analysis

Assets are frontend-managed by default. However, several backend services deliver or influence assets:

| Backend service | Asset touchpoint | Action |
|---|---|---|
| **Authentication Service** (8081) | `/auth/me` returns `avatarUrl` for the user | `Avatar` component already accepts `src`; no change to architecture |
| **User Profile Service** (future) | Endpoints for profile pictures | `RemoteAsset` helper resolves URL with cache headers |
| **Recording Service** (8091) | Returns audio/video file URLs | `AudioAsset` / `VideoAsset` types in the manifest |
| **Notification Service** (8087) | Returns badge icons per category | Notification icon registry is module-owned |
| **Reporting Service** (8088) | Returns PDF / CSV exports | `DocumentAsset` manifests file metadata only |
| **Polling Service** (8082) | UI receives live session status badges | No asset impact |
| **Analytics Service** (8086) | Chart data | No asset impact (charts use SVG primitives) |

**Key insight:** Backend-provided assets integrate via `RemoteAsset` — a typed URL + headers reference. The asset layer is a **registry of static visuals**; it does not fetch assets at runtime in v1 (fetch is done by consumers like `<Avatar src={remoteAsset.url} />`).

---

## 4. Gap Analysis

### Current vs Required

| Dimension | Current | Required |
|---|---|---|
| Assets directory | ❌ Empty `src/common/assets/` | ✅ Seeded with categories (logo, icons, illustrations, images, fonts, animations, audio, documents) |
| `public/` root | ❌ Does not exist | ✅ Created with `favicon.svg`, `manifest.json`, robots.txt, OG image |
| Logo architecture | ❌ None | ✅ Application logo, wordmark, monochrome variants, favicon set (16/32/180/192/512) |
| Icon registry | ❌ Branded icons not yet centralized | ✅ Branded icons registered in `assets/icons/`, exported as a typed manifest |
| Illustration library | ❌ Empty-state placeholders are text-only | ✅ Common illustrations: empty-state, success, error, auth-onboarding |
| Image strategy | ❌ Plain `<img src=...>` only | ✅ `Picture` / `image` helpers with responsive `srcset`, lazy loading, placeholder blur |
| Font strategy | ❌ System fonts only (Tailwind defaults) | ✅ Optional self-hosted font bundle + preload links (future; v1 ships system fonts) |
| Animation assets | ❌ None | ✅ Lottie placeholders + a known-good sample, lazy-loaded |
| Audio assets | ❌ None | ✅ Notification sound pack + accessibility cue sounds (optional) |
| Document assets | ❌ None | ✅ Document metadata registry (file, size, sha, lastUpdated) |
| Theme variants | ❌ None | ✅ Logos, illustrations, decorative imagery in light/dark/hc variants where appropriate |
| Accessibility | ❌ No decorative/informative classification | ✅ All assets expose `decorative: boolean` + alt-text contract |
| Asset registry | ❌ None | ✅ Per-category manifest files export a typed `AssetId` for autocomplete |
| Build optimization | ⚠️ Vite handles tree-shaking, but no manifest | ✅ Public assets hashed; private assets fingerprinted in `import.meta.url` |
| Image optimization | ❌ No pipeline | ⚠️ v1 ships SVGs only (lossless); PNG/JPG optimization is a build-time enhancement (RE-AS-2) |
| Lazy loading | ⚠️ Module-level code splitting exists; no image-level lazy loading | ✅ `<Picture loading="lazy" />` and `<Image loading="lazy" />` helpers |
| Asset versioning | ❌ None | ✅ Public manifest exposes `version` constants; CDN caching strategy documented |
| Asset imports/exports | ❌ None | ✅ `index.ts` barrel per category; consumers import via category path |
| Performance budget | ❌ None | ✅ Image sizes documented per category; <100KB initial bundle for visible assets |

### Architecture Gaps

- **No asset organization convention.** Even with an empty directory, the architecture must establish the layout so contributors follow it.
- **No asset registry pattern.** Tools like Storybook consume manifest files; the directory must produce one.
- **No CSP/serving rules.** Inline SVG via `<svg>...</svg>` requires CSP `script-src` exclusion. Raw SVG via `<img>` is safer.
- **No alt-text authoring convention.** Required for screen readers.

### Performance Gaps

- **No responsive images.** A 4K PNG of a logo loads on mobile.
- **No lazy loading convention.** Decorative images load eagerly above the fold.
- **No LCP optimization.** Critical images (logos, avatars, hero illustrations) have no preload hints.
- **No SVG sprite.** Repeated SVG icons inline into every component (even with `lucide-react` tree-shaking, branded icons do not share a sprite).

### Accessibility Gaps

- **No alt-text policy.** What string does an `Avatar` carry when used in a leaderboard row? Currently the component takes `name` and renders initials; no `alt` is forwarded.
- **No decorative-vs-informative convention.** CSS `background-image` SVGs are inaccessible to screen readers.
- **No reduced-motion decision for animations.** Lottie animations must short-circuit under `prefers-reduced-motion`.
- **No high-contrast variants.** Logos in pure `#000` on the high-contrast theme need contrast variants.

### Maintainability Gaps

- **No ownership.** Without an explicit assets architecture, contributors scatter SVGs into module folders.
- **No deprecation story.** When a logo changes, what happens to the old one?

---

## 5. Engineering Decisions

### D-1 — Organization: per-category flat folders under `src/common/assets/`

**Decision:** Assets are organized as flat category folders under `src/common/assets/`:

```
src/common/assets/
├── logo/        application logos, wordmark, monochrome
├── icons/       branded custom SVG icons (composes with lucide-react)
├── illustrations/ empty-state / onboarding / generic visuals
├── images/      backgrounds, placeholders, photos
├── fonts/       self-hosted font files (if any) — v1 may ship system-only
├── animations/  Lottie JSON or SVG-based animations
├── audio/       notification / a11y sound files
├── documents/   PDF templates / sample resources metadata
├── publicManifests/  per-category metadata manifests
└── index.ts     barrel — re-exports category manifests
```

**Reason:** Flat per-category directories are easy to navigate. With ~10 categories, nesting adds indirection without benefit. The barrel hides file boundaries.

**Rejected:** Nested per-category subfolders (over-engineering for ~10 categories). Single `assets.ts` manifest (unmaintainable).

**Impact:** Simple; one import path per category; one canonical home.

---

### D-2 — Per-category `index.ts` barrel + typed manifest

**Decision:** Each category has an `index.ts` that exports:
1. A typed `AssetId` literal-union of all assets in the category.
2. A typed `AssetManifest` object mapping `AssetId` → `{ url, type, width, height, alt, decorative, themeVariant }`.
3. Named asset exports (e.g., `import { logoMark } from '@/common/assets/logo'`).

**Reason:** Consumers get autocomplete + compiler enforcement. Manifests are used by tooling (Storybook, asset audit scripts, CSP reports).

**Rejected:** Bare file URLs (`import logo from './logo.svg'`); no centralized registry, no typed contract.

**Impact:** Discoverable; typo-proof; tooling-friendly.

---

### D-3 — Import strategy: Vite-native `import.meta.url` for assets

**Decision:** Asset files use Vite's native import semantics:

```ts
import logoUrl from './logo.svg';        // hashed URL string
import logoRaw from './logo.svg?raw';    // raw SVG markup (for inline)
import logoComponent from './Logo.svg?react'; // React component
```

The `index.ts` barrels wrap these into typed exports. Consumers always import from the barrel, never from the file path directly.

**Reason:** Vite handles fingerprinting, cache control, and bundling automatically. The barrel keeps consumers insulated from Vite's import semantics.

**Rejected:** Manual `require('./logo.svg')` (Vite is ESM-only). `new URL('./logo.svg', import.meta.url).href` (verbose, untyped).

**Impact:** Tree-shakable; cache-friendly; type-safe.

---

### D-4 — SVG strategy: small inline, large via `<img>`

**Decision:** SVG assets under ~5KB render inline (using `?raw` or `?react`). Larger SVGs render via `<img src={...}>` for cacheability.

Branded logos ship as React components (`LogoMark.tsx`, `LogoWordmark.tsx`) so they can compose with `currentColor` for theme compatibility and be tree-shaken into consumers.

**Reason:** Inline SVG enables CSS-based theming via `currentColor`. External SVG via `<img>` is browser-cacheable and skips React overhead. The 5KB threshold balances re-render cost vs. HTTP cost.

**Rejected:** All-inline (large SVG re-serialized on every render). All-external (no CSS color theming).

**Impact:** Theme-friendly; cache-friendly; lightweight.

---

### D-5 — Icon strategy: lucide-react for UI, branded folder for app icons

**Decision:** UI icons (search, x, chevron) come from `lucide-react` (already in `package.json`). Custom branded icons (e.g., the Spandan mark, role badges) ship from `assets/icons/` as React components.

`assets/icons/index.ts` re-exports:
- All branded icons as named components.
- A typed `BrandedIconName` string-literal union.
- An `Icon` resolver: `getBrandedIcon(name)` returns the component (lazy-loaded if heavy).

**Reason:** lucide-react covers ~99% of UI icon needs. Branded icons are rare; we only ship what `lucide-react` does not provide.

**Rejected:** Custom icon library (large bundle). All-icons-as-SVG-components (cumbersome).

**Impact:** Lean; consistent; branded icons get first-class support.

---

### D-6 — Illustration strategy: SVG components with theme variants

**Decision:** Illustrations ship as React components in `assets/illustrations/`. Each illustration exposes `themeVariant: 'light' | 'dark' | 'hc'`. The component renders the correct variant based on the active theme (read from `useThemeStore`).

Three illustration categories:
- **Empty states** — used by `<EmptyState>` component.
- **Onboarding** — auth flow, first-run.
- **Generic** — error/celebration/placeholder.

Each illustration is small (<20KB SVG) and lazy-loaded via `React.lazy`.

**Reason:** SVG components can theme via `currentColor` and CSS variables. Lazy-loading keeps initial bundle tiny.

**Rejected:** PNG illustrations (no theme; large). Inline base64 (bloats HTML).

**Impact:** Theme-friendly; small bundle.

---

### D-7 — Image strategy: `Picture` and `Image` helpers with responsive sources

**Decision:** Two helper components live in `assets/images/components/`:

```tsx
<Picture
  sources={[
    { type: 'image/avif', srcSet: '...' },
    { type: 'image/webp', srcSet: '...' },
  ]}
  fallback={{ src: 'img.png', width: 800, height: 600, alt: '...' }}
  loading="lazy"
/>
```

```tsx
<Image
  src={src}
  width={800}
  height={600}
  alt="..."
  loading="lazy"
/>
```

The `Picture` component auto-generates `srcset` and `sizes` from a directory of resolution variants if present. The `Image` component is a thin wrapper around `<img>` with `loading="lazy"` defaults.

**Reason:** Responsive images are an automation win and a LCP boost. The helpers provide opinionated defaults while staying flexible.

**Rejected:** Raw `<img>` everywhere (no responsive, no lazy default). `next/image`-style pre-optimizer (Vite has plugins like `vite-imagetools`, but a code-level helper is enough for v1).

**Impact:** Smaller LCP; consistent responsive behavior.

---

### D-8 — Font strategy: system-only in v1, self-hosted ready for v2

**Decision:** v1 ships **system fonts only** (the existing Tailwind default stack). The `assets/fonts/` directory is created with documentation and an empty `.gitkeep` so future self-hosted fonts slot in without re-org.

If/when the design team picks a brand font, the path is:
1. Drop WOFF2 files into `assets/fonts/`.
2. Reference them via `@font-face` in `core/design-system/foundation/index.css` (no asset changes needed here).
3. Use `font-display: swap` to avoid FOIT.

The architecture is **infrastructure-ready** but **content-empty**.

**Reason:** Self-hosting fonts is a brand decision and adds bundle weight. v1 avoids the commitment; the directory exists so the decision is reversible.

**Rejected:** Bundling a font in v1 (brand hasn't been finalized). All-System (blocks future branding).

**Impact:** Lean v1; reversible future.

---

### D-9 — Animation assets: Lottie (lazy) + SVG-based

**Decision:** v1 supports two animation formats:

1. **SVG-based animations** — preferred for small UI animations (success checkmark, loading spinner). Ship as React components using `<motion>` (already in design system). No new dependency.
2. **Lottie JSON** — for rich illustrations (onboarding, celebrations). Loaded via `lottie-react` (added in v2 when content exists) or via `react-lottie-player`. v1 ships **only the directory + sample**; no actual animations.

**Reason:** SVG-based covers most needs. Lottie is overkill for the simple things but valuable for hero animations. Adding Lottie in v1 with no content is wasteful.

**Rejected:** Lottie-only (heavy dependency). CSS-only (limited). Both fully loaded (bundle bloat).

**Impact:** Lean v1; Lottie-ready v2.

---

### D-10 — Audio assets: deferred to v2

**Decision:** v1 ships the `assets/audio/` directory with documentation and an empty `.gitkeep`. No audio files are present.

Audio assets fall into three categories:
- Notification sounds (chime, alert) — module-owned.
- Accessibility sounds (timer end, error) — module-owned.
- Brand soundscape (intro music) — out of scope.

The architecture is ready; the content is not.

**Reason:** Audio assets require brand/PR review. Including sounds without curation leads to annoying defaults.

**Rejected:** Bundling default sounds (poor UX). Documenting only (current plan).

**Impact:** Lean v1; ready for v2.

---

### D-11 — Document assets: metadata-only registry

**Decision:** Documents (PDF templates, sample CSV files) are not bundled. Instead, `assets/documents/index.ts` exports a metadata registry:

```ts
export const DOCUMENT_REGISTRY = {
  sampleCsv: { url: '/templates/sample.csv', mime: 'text/csv', sizeBytes: 1234, sha256: '...' },
} as const;
```

The actual files live in `public/templates/` and are served as-is (browser-cacheable).

**Reason:** Documents are large; bundling them bloats the SPA. Serving them as static files via Vite's `public/` is the right answer.

**Rejected:** Bundling documents (huge bundle). Fetching from backend (extra round-trip for static files).

**Impact:** Lean; cacheable.

---

### D-12 — Theme awareness: optional variants exposed via manifest

**Decision:** Assets that need theme variants (logos, illustrations) export them per theme:

```ts
export const logo = {
  light: logoLight,
  dark: logoDark,
  hc: logoHc,
} as const;
```

Consumers use `getLogo(theme)` or `<Logo theme={resolvedTheme} />`. Single-theme assets export the asset directly.

**Reason:** Themes are first-class. Per-theme variants keep visual quality high; consolidated reference keeps consumers simple.

**Rejected:** CSS-only theming via `prefers-color-scheme` (insufficient for theme toggle). Single theme only (breaks high-contrast).

**Impact:** First-class themes; simple consumer code.

---

### D-13 — Accessibility: every asset carries an `alt` and a `decorative` flag

**Decision:** Every asset in the manifest declares:

```ts
{
  alt: 'Spandan wordmark logo';         // empty string when decorative=true
  decorative: false,                     // true = pure decoration, must use alt=""
  role?: 'img' | 'presentation',         // accessibility role hint
}
```

Consumer helpers (`Picture`, `Image`, branded icon components) accept and forward `alt` + `decorative` props and produce the correct HTML attributes:
- `decorative: true` → `alt=""` and `aria-hidden="true"` (no description)
- `decorative: false` → required descriptive `alt`, fall back to manifest entry's `alt` if not provided

**Reason:** Accessibility is opt-in by component design. A consumer forgetting `alt` cannot ship — the build contractually requires it.

**Rejected:** Implicit alt (developers forget). `alt` always required (over-burdens decorative icons).

**Impact:** Accessible by default; one less bug class.

---

### D-14 — Asset versioning: hash + manifest `version`

**Decision:** Vite's built-in hashing fingerprints every asset file. The manifest exposes a `version` constant (bumped on content changes):

```ts
export const ASSETS_VERSION = '1.0.0' as const;
```

When assets change in a way that requires cache invalidation (e.g., a logo redesigned), the version is bumped; service workers and CDN configs key off the version. This is a soft signal — Vite hashes ensure correctness at the URL level; `ASSETS_VERSION` is for higher-level caches (e.g., document downloads).

**Reason:** Two layers of versioning: file-level (Vite hashes, automatic) and semantic (ASSETS_VERSION, manual). Different use cases.

**Rejected:** Manual versioning only (misses per-file cache busting). Hashes only (no semantic rollback).

**Impact:** Cache-friendly; rollback-friendly.

---

### D-15 — Image optimization: SVG-only in v1, build pipeline in v2

**Decision:** v1 ships **SVG assets only** in `assets/images/`. PNG/JPG/WebP are not part of v1's content.

For the future:
- `vite-imagetools` (or `unplugin-imagemin`) can be added to compress PNG/JPG to WebP/AVIF at build time.
- The `Picture` helper is designed to consume these variants when available.

**Reason:** Image optimization is a build-time concern. Without content, the pipeline would generate nothing. SVG covers logos, illustrations, and most UI imagery. Photos (if needed later) start with the pipeline.

**Rejected:** Building the pipeline now (no content to optimize). Skipping SVG (illogical).

**Impact:** Lean v1; pipeline-ready v2.

---

### D-16 — Lazy loading: `<Picture loading="lazy" />` is the default

**Decision:** All image helpers have `loading="lazy"` as default. Above-the-fold images can opt-in to `loading="eager"` and add `<link rel="preload">` hints.

**Reason:** LCP is the most-impacted Core Web Vital. Defaults should be safe; explicit overrides for exceptions.

**Rejected:** Eager-by-default (kills LCP on image-heavy pages). Configurable default (consumer drift).

**Impact:** Better defaults; clear override path.

---

### D-17 — Performance: bundle budget per category

**Decision:** Each category has a budget documented in `index.ts`:

```ts
/** Total budget: ≤60KB initial, ≤120KB lazy. */
export const ASSETS_BUDGET = { initial: 60_000, lazy: 120_000 } as const;
```

A future CI step measures the actual bundle and compares to the budget.

**Reason:** Budgets are tracked, not aspirational.

**Rejected:** No budget (silent growth). Hard-fail CI (blocks developer productivity).

**Impact:** Visible; discussion-worthy; not blocking.

---

### D-18 — Backend compatibility: `RemoteAsset` type + helpers

**Decision:** A `RemoteAsset` type lives in `assets/types.ts`:

```ts
export type RemoteAsset = {
  kind: 'remote';
  url: string;
  width?: number;
  height?: number;
  alt: string;
  decorative?: boolean;
};
```

A helper `resolveRemoteAsset(remote: RemoteAsset): string` (currently identity; future: signed-URL/proxy fetch). Consumers use `<Image src={resolveRemoteAsset(avatar)} />` rather than passing the URL directly.

**Reason:** When backend delivers URLs, the consumer code does not change. The helper absorbs future complexity (signature, caching, auth headers).

**Rejected:** URL strings everywhere (drift when backend introduces signed URLs). Separate `RemoteImage` component (split concept).

**Impact:** Future-proof; one place to add signing/proxy.

---

### D-19 — Asset accessibility summary: a11y audits included in CI (future)

**Decision:** v1 ships the `decorative`/`alt` contract. v2 adds a CI step that walks `<Image>` / `<Picture>` usages and asserts:
1. Every `decorative: false` asset has a non-empty `alt`.
2. No `<img>` or SVG-as-img missing `alt`.

**Reason:** Audits catch what humans miss.

**Rejected:** Manual review only (drift).

**Impact:** Long-term safety net.

---

### D-20 — Dependency rules: assets → constants → nothing

**Decision:** Files under `src/common/assets/` import only from:
- `@/common/constants/` (e.g., `APP_NAME` for fallback alt text).
- `react` (for branded React components).
- Internal asset files (cross-category imports allowed but discouraged).

Assets never import from:
- `@/modules/*`
- `@/core/api/`
- `@/core/state/`
- `@/core/websocket/`
- `@/common/permissions/`
- `@/common/validation/`
- `@/common/localization/`

**Reason:** Assets are infrastructure. They must be importable from anywhere, including modules.

**Impact:** One direction of dependency; clean graph.

---

### D-21 — Public assets vs bundled assets

**Decision:** Two locations:

| Location | Use case | Vite behavior |
|---|---|---|
| `public/` | Favicon, OG image, manifest.json, sample documents, robots.txt | Copied verbatim to `/`; cacheable; not fingerprinted |
| `src/common/assets/*` (via `import`) | Logos, icons, illustrations, themed assets | Hashed; tree-shaken; in the JS bundle (small) or as separate chunks (large) |

**Reason:** Public assets are not part of the React tree; they need to be URL-addressable from `<link>` tags or external consumers. Bundled assets are referenced by React components.

**Rejected:** All-asset in `src/` (favicon cannot be referenced by `index.html` as `import`). All-asset in `public/` (loses tree-shaking).

**Impact:** Right tool for each use case.

---

### D-22 — Naming convention

**Decision:**
- Files: `kebab-case.svg|webp|png|json` (e.g., `logo-mark.svg`, `empty-state-light.svg`).
- React components: `PascalCase.tsx` (e.g., `LogoMark.tsx`, `EmptyStateIllustration.tsx`).
- Manifest keys: `lowerCamelCase` (e.g., `logoMark`, `emptyStateLight`).
- Theme variants as suffix: `xxx-light.svg`, `xxx-dark.svg`, `xxx-hc.svg`.

**Reason:** File-name conventions match web platform conventions (kebab-case URLs). React-component names match the existing codebase. Theme-suffix prevents manifest clutter (`logo.light` works but `logo-light` is greppable).

**Rejected:** All-snake-case (JS-friendly but URL-ugly). No theme suffix (manifest grows).

**Impact:** Predictable; findable.

---

### D-23 — Asset classification types in `assets/types.ts`

**Decision:** Centralized types:

```ts
export type ThemeVariant = 'light' | 'dark' | 'hc';
export type AssetFormat = 'svg' | 'webp' | 'avif' | 'png' | 'jpg' | 'json' | 'woff2' | 'mp3' | 'mp4' | 'pdf';
export type AssetRole = 'img' | 'presentation';
export type AssetBase = {
  alt: string;
  decorative?: boolean;
  role?: AssetRole;
};
export type StaticAsset = AssetBase & {
  kind: 'static';
  url: string;
  width?: number;
  height?: number;
  format: AssetFormat;
  themeVariant?: ThemeVariant;
};
export type RemoteAsset = AssetBase & {
  kind: 'remote';
  url: string;
  width?: number;
  height?: number;
};
```

**Reason:** Types are imported across consumers, manifests, and helpers. Single source.

**Rejected:** Inline type literals (drift).

**Impact:** Typed contract; shared.

---

### D-24 — Public manifest for tooling

**Decision:** A `assets.manifest.json` is generated at build time:

```json
{
  "version": "1.0.0",
  "categories": {
    "logo": {
      "assets": [
        { "id": "logoMark", "url": "/assets/logo-mark-h3f9.svg", "format": "svg", "sizeBytes": 4321 }
      ]
    },
    "icons": { ... }
  }
}
```

A future CI step uses this for asset audits, Storybook integration, and CSP reporting.

**Reason:** JSON manifests can be consumed by tools without running TS.

**Rejected:** TS-only manifest (tools can't read).

**Impact:** Tooling-friendly.

---

### D-25 — No new npm dependencies in v1

**Decision:** v1 ships zero new npm dependencies. The icons directory is populated only with SVGs (and a Vite `?react` plugin... no — wait, Vite handles SVG natively; no plugin needed).

**Reason:** Lean bundle; no approval overhead.

**Rejected:** `vite-plugin-svgr` (already not needed; Vite handles `?react`-style imports). `vite-imagetools` (deferred).

**Impact:** Zero-dependency v1.

---

---

## 6. Proposed Assets Architecture

### 6.1 Folder Organization

```
src/common/assets/
├── context.md                       this file
├── index.ts                         barrel — re-exports category manifests + types
├── types.ts                         ThemeVariant, AssetFormat, StaticAsset, RemoteAsset, etc.
├── constants.ts                     ASSETS_VERSION, ASSETS_BUDGET, asset bucket hints
├── logo/
│   ├── index.ts                     logo manifest
│   ├── LogoMark.tsx                 branded React component
│   ├── LogoWordmark.tsx
│   ├── logo-mark-light.svg
│   ├── logo-mark-dark.svg
│   ├── logo-mark-hc.svg
│   ├── logo-wordmark-light.svg
│   ├── logo-wordmark-dark.svg
│   └── logo-wordmark-hc.svg
├── icons/
│   ├── index.ts                     branded icon manifest (composes with lucide-react)
│   ├── RoleBadge.tsx
│   ├── Streak.tsx
│   ├── LiveSessionIcon.tsx
│   └── ...
├── illustrations/
│   ├── index.ts                     illustration manifest
│   ├── EmptyStateIllustration.tsx
│   ├── OnboardingIllustration.tsx
│   ├── ErrorIllustration.tsx
│   ├── SuccessIllustration.tsx
│   └── *.svg
├── images/
│   ├── index.ts                     image helper manifest
│   ├── components/
│   │   ├── Image.tsx                thin wrapper around <img>
│   │   └── Picture.tsx              responsive <picture> component
│   ├── backgrounds/
│   │   ├── index.ts
│   │   └── *.svg
│   └── placeholders/
│       ├── index.ts
│       └── *.svg
├── fonts/                           (empty in v1; architecture ready)
│   └── index.ts
├── animations/
│   ├── index.ts                     lottie/svg animation manifest
│   └── samples/                     (empty in v1; documented)
├── audio/                           (empty in v1; architecture ready)
│   └── index.ts
└── documents/
    ├── index.ts                     document metadata registry
    └── templates/                   (empty in v1; documented)
```

```
public/                              static root, served verbatim
├── favicon.svg                       application favicon
├── favicon-16x16.png
├── favicon-32x32.png
├── apple-touch-icon.png             180×180
├── android-chrome-192x192.png
├── android-chrome-512x512.png
├── og-image.png                     1200×630 social preview
├── manifest.json                    PWA manifest
├── robots.txt
└── templates/                       PDF/CSV templates served as-is
    ├── sample.csv
    └── sample-report.pdf
```

### 6.2 Dependency Graph

```
src/common/assets/          (React, Vite-native imports)
   ↓ imports
src/common/constants/       (APP_NAME, etc.)
   ↓ imports
(nothing — leaf nodes)
```

---

### 6.3 Responsibility Boundaries

| Concern | Owner |
|---|---|
| Logo variants (light/dark/hc) | `src/common/assets/logo/` |
| Branded custom icons | `src/common/assets/icons/` |
| Generic UI icons | `lucide-react` (third-party; no change) |
| Illustrations (empty, onboarding, error, success) | `src/common/assets/illustrations/` |
| Image helpers (`Image`, `Picture`) | `src/common/assets/images/components/` |
| Backgrounds, placeholders | `src/common/assets/images/{backgrounds,placeholders}/` |
| Self-hosted fonts | `src/common/assets/fonts/` (future; v1 empty) |
| Lottie JSON / SVG animations | `src/common/assets/animations/` (v1 infrastructure only) |
| Audio files | `src/common/assets/audio/` (v1 architecture ready; v2 content) |
| Document templates | `public/templates/` + `assets/documents/index.ts` (metadata) |
| Favicons, OG image, manifest.json, robots.txt | `public/` |
| Theme-aware variant selection | `assets/logo/`, `assets/illustrations/` |
| Accessibility classification | Every asset (via `decorative` + `alt`) |
| Asset versioning, hash, CSP | Vite-native + manifest exports |
| Backend-delivered assets | `RemoteAsset` type + `resolveRemoteAsset` helper |

---

### 6.4 Public API (assets barrel)

Consumers import via:

```ts
import { LogoMark, type ThemeVariant, Picture, Image } from '@/common/assets';
import { DOCUMENT_REGISTRY } from '@/common/assets/documents';
```

Internally:

```ts
// Branded icon
import { Streak } from '@/common/assets/icons';

// Illustration
import { EmptyStateIllustration } from '@/common/assets/illustrations';

// Logo helper
import { getLogo, type LogoVariant } from '@/common/assets/logo';
```

---

### 6.5 Module Integration Pattern

```tsx
// Module (modules/authentication/views/LoginView.tsx)
import { LogoMark, Picture } from '@/common/assets';

export function LoginView() {
  return (
    <div>
      <LogoMark theme={resolvedTheme} className="h-12" aria-label="Spandan" />
      <Picture
        sources={[
          { type: 'image/avif', srcSet: '/assets/onboarding/login-320.avif 320w, ...' },
          { type: 'image/webp', srcSet: '/assets/onboarding/login-320.webp 320w, ...' },
        ]}
        fallback={{ src: '/assets/onboarding/login.png', width: 800, height: 600, alt: 'Welcome to Spandan' }}
        loading="lazy"
      />
    </div>
  );
}
```

Modules never bundle their own favicon/manifest/logos. They may ship **module-specific** illustrations in their own `assets/` directory, separate from this common layer.

---

## 7. Implementation Plan

### Order of implementation

1. **Phase 2.1 — Folder scaffold + barrel:**
   - Create `src/common/assets/` tree with `index.ts`, `types.ts`, `constants.ts`, and category folders (each with a stub `index.ts`).
   - Create `public/` with `favicon.svg`, manifest.json, robots.txt, og-image.png (placeholder).

2. **Phase 2.2 — Asset types and constants:**
   - `types.ts`: `ThemeVariant`, `AssetFormat`, `AssetBase`, `StaticAsset`, `RemoteAsset`, `AssetRole`.
   - `constants.ts`: `ASSETS_VERSION`, `ASSETS_BUDGET`, `PUBLIC_PATH_PREFIX`.

3. **Phase 2.3 — Helpers (`Image`, `Picture`):**
   - `assets/images/components/Image.tsx` — `<img>` wrapper with default `loading="lazy"`, alt-required contract.
   - `assets/images/components/Picture.tsx` — responsive `<picture>` with `sources` and `fallback`.

4. **Phase 2.4 — Logo architecture:**
   - `assets/logo/index.ts` — typed `LogoMarkId` / `LogoWordmarkId` manifest.
   - `assets/logo/LogoMark.tsx` and `LogoWordmark.tsx` (React components reading theme).
   - Public `/favicon.svg` referencing the inline mark.

5. **Phase 2.5 — Branded icons:**
   - `assets/icons/index.ts` — typed manifest.
   - At minimum: `RoleBadge.tsx`, `Streak.tsx` (placeholder React components; real SVG content produced in parallel by design).

6. **Phase 2.6 — Illustrations:**
   - `assets/illustrations/index.ts` — manifest.
   - `EmptyStateIllustration.tsx`, `OnboardingIllustration.tsx`, `ErrorIllustration.tsx`, `SuccessIllustration.tsx` (placeholder content; themes wired).

7. **Phase 2.7 — Backgrounds + placeholders:**
   - `assets/images/backgrounds/` and `placeholders/` (placeholder content).

8. **Phase 2.8 — Animations directory:**
   - `assets/animations/index.ts` (Lottie-ready stub).

9. **Phase 2.9 — Audio and Documents:**
   - `assets/audio/index.ts` (stub).
   - `assets/documents/index.ts` (metadata-only registry; no actual templates in v1).

10. **Phase 2.10 — Fonts directory:**
    - `assets/fonts/index.ts` (stub; v2 ready).

11. **Phase 2.11 — `index.html` update:**
    - Add `<link rel="icon" href="/favicon.svg" type="image/svg+xml">`, manifest link, theme-color meta, OG meta tags.

12. **Phase 2.12 — Typecheck.**

### Files to create

```
src/common/assets/
├── context.md                     (this file)
├── index.ts                        barrel
├── types.ts                        asset types
├── constants.ts                    ASSETS_VERSION, ASSETS_BUDGET
├── logo/
│   ├── index.ts                    typed manifest
│   ├── LogoMark.tsx                React component
│   ├── LogoWordmark.tsx
│   ├── logo-mark-light.svg         (placeholder)
│   ├── logo-mark-dark.svg
│   ├── logo-mark-hc.svg
│   ├── logo-wordmark-light.svg     (placeholder)
│   ├── logo-wordmark-dark.svg
│   └── logo-wordmark-hc.svg
├── icons/
│   ├── index.ts                    typed manifest
│   ├── RoleBadge.tsx               (placeholder)
│   ├── Streak.tsx                  (placeholder)
│   └── LiveSessionIcon.tsx         (placeholder)
├── illustrations/
│   ├── index.ts                    typed manifest
│   ├── EmptyStateIllustration.tsx
│   ├── OnboardingIllustration.tsx
│   ├── ErrorIllustration.tsx
│   └── SuccessIllustration.tsx
├── images/
│   ├── index.ts                    barrel
│   ├── components/
│   │   ├── Image.tsx
│   │   └── Picture.tsx
│   ├── backgrounds/
│   │   ├── index.ts
│   │   └── pattern-grid-light.svg  (placeholder)
│   └── placeholders/
│       ├── index.ts
│       └── placeholder-avatar.svg  (placeholder)
├── animations/
│   ├── index.ts                    manifest stub
│   └── samples/                    (empty in v1)
├── audio/
│   └── index.ts                    manifest stub
├── documents/
│   ├── index.ts                    metadata registry
│   └── templates/                  (empty in v1)
└── fonts/
    └── index.ts                    stub

public/
├── favicon.svg
├── favicon-16x16.png
├── favicon-32x32.png
├── apple-touch-icon.png
├── android-chrome-192x192.png
├── android-chrome-512x512.png
├── og-image.png
├── manifest.json
└── robots.txt
```

### Files to modify

| File | Change |
|---|---|
| `index.html` | Add icon links, manifest link, OG meta tags, theme-color meta |
| `vite.config.ts` | No change (Vite handles `public/` natively) |
| `tsconfig.json` | No change |

### Files to remove

None. This is a purely additive architecture.

### Dependencies

**Zero new npm dependencies in v1.**

All assets ship as static files. Vite handles SVG, JSON, and font imports natively. SVG-as-React-component requires no plugin (Vite supports `?react`-style via `@vitejs/plugin-react-svg` in v2 if needed; for v1 we author React components by hand).

### Integration Points

1. **`public/favicon.svg`** — referenced by `<link rel="icon">` in `index.html`.
2. **`src/common/assets/logo/LogoMark.tsx`** — referenced by `App.tsx` (header) and `LoginView` (auth flow).
3. **`src/common/assets/icons/`** — referenced by feature components replacing lucide-react where brand requires custom glyphs.
4. **`src/common/assets/illustrations/`** — referenced by `EmptyState` component in design system.
5. **`src/common/assets/images/components/`** — referenced by `Avatar` (when `src` is a remote URL or asset).
6. **`src/common/assets/documents/`** — referenced by reporting modules for sample download links.
7. **All modules** — consume assets via `@/common/assets` barrel.

---

## 8. Future Backend Compatibility Strategy

| Future backend change | Frontend impact | Architectural change |
|---|---|---|
| Add `avatarUrl` to user DTO | `Avatar` already accepts `src`; pass URL through `resolveRemoteAsset()` | Zero architecture change |
| Add signed-URL auth for assets | `resolveRemoteAsset()` reads token and replaces URL | One helper change |
| Add audio file delivery endpoint | `AudioAsset` type already supports remote URL | Zero change |
| Add per-user profile pictures upload | Same — `<Image src={resolveRemoteAsset(...)} />` | Zero change |
| Add CDN-hosted static documents | `DOCUMENT_REGISTRY.url` resolves to absolute CDN URL | Manifest URL field changes; consumers unchanged |
| Future PWA / offline | `vite-plugin-pwa` pre-caches the public assets via manifest.json (already in `public/`) | One Vite plugin add |

**Key insight:** The architecture is designed to absorb backend-delivered assets with **zero architectural changes**. The `RemoteAsset` type plus the `resolveRemoteAsset()` helper slot into the same `<Image>`, `<Picture>`, and asset-manifest patterns used by static assets.

---

## 9. Risks

| Risk | Severity | Mitigation |
|---|---|---|
| **SVG component bloat** — large SVGs inlined into React components defeat tree-shaking | Medium | 5KB threshold (D-4); larger SVGs render via `<img>` |
| **No image optimization pipeline** — raw PNGs land as multi-MB files | Medium | v1 ships SVG only; v2 adds `vite-imagetools` when content exists |
| **Logo drift** — three logo variants (light/dark/hc) drift when one is updated | Low | Manifest only allows complete sets; CI step checks parity |
| **CSP issues with `data:` URLs** for inline assets | Low | v1 ships no `data:` URLs; future use documented |
| **Audio auto-play without consent** | High | v1 ships no auto-play audio; future use must follow platform consent APIs |
| **High-contrast theme missing logo variant** | Low | Manifest enforces complete theme set per asset (compile-time check) |
| **Avatar 404 silent fallback** | Low | `<Image>` helper exposes `onError` callback; consumers can wire to `Avatar` initials-fallback path |
| **`?url` vs `?raw` confusion** | Low | Manifest types constrain the import shapes; barrel hides Vite specifics |
| **Bundle growth** — adding more SVGs bloats the JS bundle | Medium | Budget constants track growth; CI step (future) compares to budget |
| **Accessibility regression** — decorative assets lose `aria-hidden` | Medium | Helper components auto-set `aria-hidden` when `decorative=true` |
| **Modules creating duplicate assets** | Medium | ESLint rule (future) blocks importing SVG from outside `@/common/assets` |
| **lucide-react import shadowing** — custom icon accidentally exported from lucide-react | Low | `assets/icons/` is its own folder with its own manifest |

---

## 10. Future Improvements

> Not implemented in this prompt. Listed for awareness.

1. **PWA manifest + service worker** — `vite-plugin-pwa` precaches public assets for offline.
2. **Image optimization pipeline** — `vite-imagetools` converts PNG/JPG to WebP/AVIF at build time.
3. **SVG sprite** — one large SVG with `<symbol>`s, referenced via `<use>`. Useful if the same icon appears many times.
4. **CDN integration** — assets served from a CDN with hash-based cache busting.
5. **AI-assisted asset generation** — generate SVG illustrations from prompt + theme tokens.
6. **Brand asset versioning dashboard** — visual diff of asset revisions across releases.
7. **Asset health score** — automated checks: alt-text present, no oversized files, no broken imports.
8. **Locale-aware illustrations** — illustrations that adapt for different locales (text-bearing visuals).

---

## 11. Recommended Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

| ID | Title | Problem | Recommendation | Benefits | Trade-offs | Impact |
|---|---|---|---|---|---|---|
| **RE-AS-1** | Asset CDN | Vite-served assets are not CDN-optimized | Configure CloudFront / Cloudflare in front of static assets | Faster global delivery | Cost; cache invalidation rules | High |
| **RE-AS-2** | Automatic image optimization | PNGs ship uncompressed | `vite-imagetools` generates WebP/AVIF + srcset at build time | Smaller LCP image bytes | Build complexity | High |
| **RE-AS-3** | SVG sprite generation | Repeated SVG icons inline into every component | Build step generates `<symbol>` SVG sprite; consumers use `<use>` | Smaller bundle for many-icon pages | Build complexity | Medium |
| **RE-AS-4** | Dark/light asset variants | Some illustrations aren't theme-aware | v2 expansion: every illustration ships theme variants | Visual consistency | Asset authoring cost | Medium |
| **RE-AS-5** | Theme-aware illustrations | Static illustrations ignore `prefers-color-scheme` | Dynamic SVG color binding via `currentColor` and theme tokens | Real-time theme | Requires SVG authoring convention | Medium |
| **RE-AS-6** | WebP/AVIF optimization | Browsers without WebP support see larger PNG | Detect via `<picture>`/Accept and serve optimal format | Smaller transfers | Image build step | High |
| **RE-AS-7** | Asset compression pipeline | SVGs ship with whitespace; PNGs are raw | Build step runs SVGO + image compression | Smaller bundle | Plugin maintenance | Medium |
| **RE-AS-8** | Lazy Lottie | Loading rich illustrations delays LCP | Lazy-import Lottie via `React.lazy` + Suspense | TTI improvements | Library footprint (v2+) | Medium |
| **RE-AS-9** | Icon component generator | Branded icons written by hand | Codegen component scaffolds from SVG via SVGR | DX | Codegen tooling | Medium |
| **RE-AS-10** | Asset CI audit | No automated checks | CI step measures bundle size, asserts alt-text, fails on broken imports | Safety net | CI minutes | High |
| **RE-AS-11** | Placeholder blur (LQIP) | Slow image loads show empty area | Generate and serve blurred placeholder + actual image | Perceived performance | LQIP generation | Medium |
| **RE-AS-12** | Live-regions for animated illustrations | SVG animations don't announce status | Wire animations to `aria-live` on completion | A11y | Animation work | Medium |
| **RE-AS-13** | Audio consent gate | Browser auto-play policies block sounds | Pre-show audio-muted UI; user gesture to enable | Compliance; UX | Module work | Medium |
| **RE-AS-14** | 3D / Lottie + Three.js | Future rich 3D illustrations | Decide later; architecture permits via `animations/` | Future feature | Out of v1 scope | Low |

---

## 12. Validation Checklist

- ✓ Frontend architecture respected (`common/assets/` under `src/common/`)
- ✓ Folder structure respected (no reorganization of existing directories)
- ✓ Assets remain feature agnostic (no business logic — no quiz, no streak, no evaluation logic)
- ✓ No business logic introduced (correct streak, teacher workflows, etc. are not in this layer)
- ✓ Asset organization centralized (one canonical home, typed manifests)
- ✓ Performance optimization planned (SVG-first, budget constants, lazy loading)
- ✓ Accessibility considered (`decorative`/`alt` contract, `aria-hidden` defaults)
- ✓ Responsive asset strategy defined (`<Picture>` helper with `srcset`/`sizes`)
- ✓ No duplicate assets (one canonical manifest per category)
- ✓ No architectural violations (no module imports from assets; assets import only from constants and react)
- ✓ Zero new npm dependencies in v1
- ✓ Backend compatibility surface identified (`RemoteAsset` type + `resolveRemoteAsset` helper)
- ✓ Theme-aware variants planned (logo + illustrations expose per-theme versions)
- ✓ Public vs bundled split documented (`public/` for non-React; `assets/` for React-tree)

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
