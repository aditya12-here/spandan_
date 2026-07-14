# Spandan Frontend — Common Localization Architecture (Context)

> Phase 1 deliverable — Architecture analysis, engineering decisions, and implementation plan.
> Phase 2 will produce the production-ready code based on this document.

---

## 1. Overview

### Purpose

Produce the engineering implementation plan for the **Frontend Localization Architecture** of the Spandan platform. The Localization Architecture is the centralized multilingual infrastructure that wires **i18next** + **react-i18next** into the application, manages translation resources, namespaces, locale detection, persistence, formatting, accessibility, RTL support, and dynamic language switching. It lives under `src/common/localization/` and is consumed by every module (Authentication, Student, Teacher, Admin) and by `core/` infrastructure (Providers, error messages, validation).

Localization is **platform infrastructure** — it provides the *machinery* for displaying translated strings. It does not own any translated content. Translation strings for business workflows (Correct Streak, Quiz scoring, Evaluation Profiles, Discussion Recommendations) live inside their respective modules, which import localization primitives (`useTranslate`, `useLocale`, `useFormatDate`) from `@/common/localization`.

### Objectives

1. **One initialization point** — `src/common/localization/i18n.ts` is the single place i18next is configured.
2. **One React provider** — `LocalizationProvider` mounted in `core/providers/Providers.tsx` exposes language context to the entire tree.
3. **Composable hooks** — `useTranslate()`, `useLocale()`, `useFormatDate()`, `useFormatNumber()`, `useDirection()`, `usePlural()` are typed, stable, and tree-shakable.
4. **Locale-aware formatting** — Date, time, number, percent, currency, relative-time formatting uses `Intl.*` with the active locale.
5. **Lazy-loaded namespaces** — Translations are split by feature so the initial bundle stays small.
6. **Backend-compatible** — Architecture accepts a backend-driven language preference without code change. A future `/v1/profile/language` integration is a 1-file change.
7. **RTL-ready** — `dir="rtl"` attribute infrastructure, logical CSS properties, bi-di icons. v1 ships infrastructure only; content/UI modifications land later.
8. **Accessible** — `lang` attribute on `<html>`, screen-reader language hints, accessible announcements via `aria-live`.
9. **Future pluralization & ICU** — i18next-future + ICU message format enabled by default.
10. **Type-safe** — All hooks return strictly typed results; namespace strings are string-literal unions.

### Scope

- `src/common/localization/` directory containing configuration, hooks, components, helpers, and types.
- Translation resource loading strategy (lazy-by-namespace via Vite dynamic import).
- Locale detection (browser → localStorage → user preference → fallback).
- Persistence (`localStorage` key via existing `storageKeys.ts` pattern).
- Formatting primitives: `formatDate`, `formatTime`, `formatNumber`, `formatPercent`, `formatCurrency`, `formatRelativeTime`, `formatDuration`, `formatList`.
- Accessibility: `lang` attribute, `dir` attribute, accessible announcement, plural rules, language detection.
- RTL infrastructure: `[dir="rtl"]` CSS hooks, logical-property composition tokens, RTL icon flip utilities.
- Error message localization: replace `constants/errors.ts` static strings with translated variants in `errors` namespace.
- Validation message localization: replace `validation/helpers/messages.ts` static strings with translated variants in `validation` namespace.
- Module integration guide: every module imports localized content through the localization layer.
- Backend compatibility strategy: future `useTranslate().fetchDynamicTranslations(...)` API without architectural change.
- Test strategy: unit tests for hooks, smoke tests for locale resolution and formatting.

**Out of scope (this prompt):**
- Actual translated content for English or any other language (only English `en` ships in v1; the architecture is ready for additions).
- Business translation ownership (modules own their translated strings; localization owns the primitives).
- Backend API contract changes (future, separate prompt).
- Native app localization (Android/iOS string resources, if any).
- Plural rule customization per locale beyond what i18next / `Intl.PluralRules` provides natively.
- Translation Management Platform integration (v2+).
- Crowdsourced translation workflow (v2+).
- Automatic missing-key detection in CI (v2+).

---

## 2. Existing Architecture Analysis

### Current Localization State

| Location | Content | Status |
|---|---|---|
| `src/common/localization/` | **Does not exist** | Empty — designated home for all localization infrastructure |
| `package.json` dependencies | No `i18next`, no `react-i18next` | Must add both packages |
| `src/common/constants/app.ts` | `APP_DEFAULT_LOCALE = 'en'`, `APP_DEFAULT_TIMEZONE = 'UTC'` | Single locale constant; no locale list, no fallback |
| `src/common/constants/dom.ts` | DOM IDs for modal, toast, sidebar | Locale-agnostic; usable for ARIA |
| `src/common/helpers/date.ts` | Re-exports `formatDate`, `formatRelativeTime`, `formatDuration`, `formatCountdown` from `core/utils/date` | **Not locale-aware** — current implementation does not use `Intl` |
| `src/common/helpers/number.ts` | Re-exports `formatNumber`, `formatPercent`, `formatCurrency`, `formatBytes` from `core/utils/number` | **Not locale-aware** — current implementation does not use `Intl` |
| `src/common/helpers/accessibility.ts` | ARIA utilities | Locale-agnostic; usable for ARIA labels |
| `src/common/permissions/` | Permission system, language-agnostic | Will not change with localization |
| `src/common/validation/helpers/messages.ts` | Validation error messages — hardcoded English | Must be migrated to translation keys in v1 |
| `src/common/constants/errors.ts` | Error messages — hardcoded English | Must be migrated to translation keys in v1 |
| `src/common/helpers/ui.ts` | UI helpers | Locale-agnostic |
| `src/modules/*/` | All UI text is hardcoded English | Migration is a multi-step process post-Phase 2; v1 ships infrastructure only |
| `src/core/providers/Providers.tsx` | Composition root; no `LocalizationProvider` | Will be extended |
| `src/core/providers/App.tsx` | Calls `useDocumentRoute()`, `useScrollRestoration()` — these use `<html>` attributes | Will be extended to set `lang` and `dir` |
| `src/core/utils/date/` | `formatDate`, `formatRelativeTime`, `formatDuration`, `formatCountdown` | Not locale-aware; will gain `locale` parameter |
| `src/core/utils/number/` | `formatNumber`, `formatPercent`, `formatCurrency`, `formatBytes` | Not locale-aware; will gain `locale` parameter |
| `src/core/design-system/foundation/tokens.css` | CSS variables | RTL infrastructure will be added (logical properties only) |
| `src/core/design-system/foundation/tokens.ts` | `ThemeMode` types, design tokens | No changes needed |
| `src/core/state/` | Stores; no locale store | `useLocaleStore` will be added in Phase 3 if needed (Zustand) |
| `src/core/api/` | API client; not localized | Backend may someday return localized error codes — must be accommodated |
| `src/core/state/stores/authStore.ts` | Auth store | Will surface user language preference after backend integration |
| `index.html` | Hardcoded `<html lang="en">` | Bootstrap script will set `lang` and `dir` before React mounts |

### Strengths

- **`src/common/` already established as cross-cutting infrastructure home.** Constants, helpers, permissions, validation all live here. Localization fits the same convention.
- **`as const` + named-export pattern is universal.** All existing categories use `as const`, named exports, `index.ts` barrel. Localization will follow.
- **Constants exist for `APP_DEFAULT_LOCALE = 'en'`.** No need to introduce a hard-coded string in localization.
- **`core/providers/Providers.tsx` is the composition root.** LocalizationProvider will be added at a specific position in the documented order.
- **No React Hook calls in `core/utils/`.** Helpers are pure; locale-aware formatters will take `locale` as parameter (pure functions).
- **Strict TypeScript** — string-literal unions and `as const` enable autocomplete and type-safe namespaces.
- **Tree-shakable Vite bundler** — lazy namespace loading via dynamic import produces one chunk per namespace.
- **`@testing-library/react` + `vitest` + `happy-dom` installed.** Tests for hooks are straightforward.
- **Persistence pattern established** — `namespacedKey()` from `constants/storageKeys.ts` is the canonical key generator.
- **Bootstrap script in `index.html`** — Pattern of executing before React mount is documented (FOUC-free theme). Same pattern will be reused for `lang`/`dir`.

### Weaknesses

1. **No localization infrastructure.** The codebase has zero i18next setup. No `useTranslate`, no provider, no locale store, no namespace.
2. **All UI text is hardcoded English.** Hundreds of component files have inline strings. There is no migration plan in place. v1 ships infrastructure only; migration is a multi-PR effort.
3. **No locale-aware formatting.** `formatDate`, `formatNumber`, `formatPercent`, `formatCurrency`, `formatRelativeTime` do not use `Intl.*`. They use deterministic English-language formats.
4. **No `lang` or `dir` attribute handling.** `<html lang="en">` is hardcoded in `index.html`. No `dir` attribute is set.
5. **No language detection.** No `navigator.language` read, no `Accept-Language` header processing.
6. **No language persistence.** No localStorage key for user preference.
7. **No language switching UI.** Users cannot pick a language (because no infrastructure exists).
8. **No namespace strategy.** No convention for organizing translation keys (flat? nested? per-module?).
9. **No fallback strategy.** No decision on what happens when a key is missing.
10. **No ICU / plural support.** No formatting of plurals in any locale.
11. **No accessibility infrastructure for translations.** No `lang` attribute propagation, no `aria-live` for language switch announcements.
12. **No RTL infrastructure.** No `[dir="rtl"]` CSS hooks, no logical-property conventions, no icon flip helpers.
13. **No translation file format decision.** JSON nested? YAML? Flat key-paths?
14. **No backend sync plan.** When backend adds language preference, no hook exists.
15. **No build-time / runtime decision.** Is the bundle single-locale or multi-locale?
16. **No `useTranslate` typed return.** Hooks return `TFunction`, which is a generic i18next type. We want narrowed typed returns per namespace.
17. **No `useDateFnsLocale()`.** Date library not used; if added later, must coordinate with locale.
18. **No testing strategy.** No fixtures, no `MockTranslationProvider`, no `i18n.changeLanguage()` in tests.
19. **No error / validation message localization.** `errors.ts` and `validation/messages.ts` have hardcoded English — these must be migrated to translation keys.

### Compatibility Analysis

| Concern | Status |
|---|---|
| React 18 + hooks | ✅ i18next hooks (`useTranslation`) are React 18 compatible |
| TypeScript strict + i18next | ✅ i18next is typed; `TFunction` and `Resource` are typed |
| Vite 5 + dynamic import | ✅ Lazy namespace loading via `import()` produces one chunk per namespace |
| Existing Zustand stores | ✅ Locale can live in Zustand store; no conflict |
| Existing constants (locale list, defaults) | ✅ Constants will be the source of truth; i18next consumes them |
| React Router v6 | ✅ No interaction; routing is locale-agnostic |
| TanStack Query v5 | ✅ Backend language preference can arrive via query; no conflict |
| Tailwind v4 | ✅ Logical CSS properties are supported by Tailwind v4 (margin-inline-*, padding-inline-*) |
| happy-dom + vitest | ✅ Hook tests work in jsdom-like environments |
| `index.html` bootstrap script | ✅ Same pattern as FOUC-free theme; lang/dir set before React mounts |
| `core/providers/Providers.tsx` composition | ✅ Add `LocalizationProvider` between Theme and AppConfig |
| Module code (Auth/Student/Teacher/Admin) | ✅ Migration to translation keys is additive (no rewrite) |
| Performance (bundles) | ✅ Lazy namespaces; initial bundle stays English-only |
| Accessibility | ✅ `lang`, `dir`, `aria-live` use established patterns |

---

## 3. Relevant Backend Analysis

Localization is primarily a frontend concern. However, several backend services motivate localization features:

| Backend service | Localization touchpoint | Action |
|---|---|---|
| **Authentication Service** (8081) | Issues JWT containing user language preference (future) | `LocalizationProvider` reads user language from auth store; no architectural change required |
| **API Platform / Gateway** (8080) | Returns localized error messages keyed by language | Error messages localized via `i18next.t()` in `api/errors.ts` error mapper |
| **Notification Service** (8087) | Notification payloads use translation keys | Notification messages render via `useTranslate()`; no architectural change |
| **Analytics Service** (8086) | Returns analytics labels (e.g., `engagement_score`) | Labels stay in API response; localization wraps display labels only |
| **Polling Service** (8082) | Live-session events are language-agnostic | No touchpoint |
| **Realtime Communication Service** (8090) | STOMP messages may include `lang` header (future) | `RealtimeProvider` can pass `lang` header on subscribe (no architectural change) |
| **Question Review Service** (8084) | May return localized question content (future) | Architecture accepts locale in requests without modification |
| **Response Service** (8085) | May store user language for scoring | No frontend touchpoint |
| **Reporting Service** (8088) | Generates PDF/CSV reports with locale-aware formatting | Frontend passes locale into download requests (no architectural change) |
| **Recording Service** (8091) | Returns URLs (no localization) | No touchpoint |
| **Transcript Service** | Returns text blobs (no localization) | No touchpoint |

**Key insight:** Backend services can return locale-keyed data without localization architecture changing. The architecture accepts (a) user language preference arriving from auth, (b) localized error codes arriving in API responses, (c) `lang` header in STOMP subscriptions — all without changing the surface API.

---

## 4. Gap Analysis

### Current vs Required

| Dimension | Current | Required |
|---|---|---|
| Localization directory | ❌ Does not exist | ✅ `src/common/localization/` with config, hooks, components, helpers, types |
| i18next dependency | ❌ Not installed | ✅ `i18next@>=23`, `react-i18next@>=14`, `i18next-browser-languagedetector@>=8` |
| Single init point | ❌ None | ✅ `src/common/localization/i18n.ts` |
| React provider | ❌ None | ✅ `LocalizationProvider` in Providers tree |
| Hook: `useTranslate()` | ❌ None | ✅ Returns typed `TFunction` with optional namespace |
| Hook: `useLocale()` | ❌ None | ✅ Returns `{ locale, setLocale, fallbackLocale, supportedLocales }` |
| Hook: `useDirection()` | ❌ None | ✅ Returns `'ltr' \| 'rtl'` |
| Hook: `useFormatDate()` | ❌ None | ✅ Locale-aware date formatter using `Intl.DateTimeFormat` |
| Hook: `useFormatNumber()` | ❌ None | ✅ Locale-aware number/currency/percent formatter |
| Hook: `useFormatRelativeTime()` | ❌ None | ✅ Locale-aware relative time using `Intl.RelativeTimeFormat` |
| Locale detection | ❌ None | ✅ `navigator.language` → `localStorage` → `user.preference` → fallback |
| Persistence | ❌ None | ✅ `STORAGE_KEY_LOCALE = namespacedKey('locale', 1)` |
| Attribute: `lang` | ❌ Hardcoded `en` | ✅ Bootstrapped from active locale |
| Attribute: `dir` | ❌ None | ✅ Bootstrapped from RTL detection |
| Translation files | ❌ None | ✅ `locales/{locale}/{namespace}.json` (v1: only `en`) |
| Namespace strategy | ❌ None | ✅ Per-module namespaces + a global `common` namespace |
| Lazy loading | ❌ N/A | ✅ Lazy-loaded by namespace via dynamic import |
| Fallback strategy | ❌ None | ✅ Fallback to `APP_DEFAULT_LOCALE` when a key is missing |
| Missing key handling | ❌ None | ✅ Logs to console (dev) / silent (prod); returns key |
| ICU message format | ❌ None | ✅ Enabled via `i18next` (built-in ICU) |
| Pluralization | ❌ None | ✅ `useTranslate('key', { count })` works for `key_one / key_other` |
| Dynamic switching | ❌ None | ✅ `setLocale()` triggers re-render of all consumers |
| RTL support | ❌ None | ✅ `[dir="rtl"]` hooks, logical-property tokens |
| Accessibility (`lang`/`aria-live`) | ❌ None | ✅ `aria-live="polite"` on language switch |
| Error message localization | ❌ Static strings | ✅ `api/errors.ts` uses `useTranslate('errors:...')` |
| Validation message localization | ❌ Static strings | ✅ `validation/messages.ts` uses translation keys |
| Module integration | ❌ N/A | ✅ Modules import hooks from `@/common/localization` |
| TypeScript types | ❌ None | ✅ `Locale`, `Namespace`, `Direction`, `FormatStyle` types |
| Tests | ❌ None | ✅ Smoke + hook tests in `__tests__/` |
| Persistence | ❌ None | ✅ localStorage-backed locale preference |
| Module content | ❌ All English | ⏳ Module migration is post-Phase 2 (multi-PR) |

### Architecture Gaps

- **No i18next dependency in `package.json`.** v1 ships `i18next`, `react-i18next`, `i18next-browser-languagedetector`.
- **No `i18n.ts` initialization file.**
- **No `LocalizationProvider` component.**
- **No typed hooks.** All hooks must be typed and tree-shakable.
- **No translation resource convention.** JSON location, namespace strategy, lazy loading convention.
- **No locale list.** Single source of supported locales is needed; v1 ships `['en']` but architecture must scale.
- **No fallback locale logic.**
- **No accessibility hooks.** `lang`, `dir`, `aria-live` announcement on switch.

### Accessibility Gaps

- **No `lang` attribute update on language switch.** Screen readers need it.
- **No `[dir="rtl"]` styling hooks.**
- **No announcement when language changes.** Screen reader users should hear "Language changed to English."

### Performance Gaps

- **Initial bundle must stay English-only.** Lazy namespace loading prevents shipping all translations upfront.
- **Tree-shaking of unused namespaces.** Each namespace is a dynamic import → one chunk per namespace.
- **Memoize `Intl.*` formatters.** `Intl.DateTimeFormat` construction is expensive; cache per `(locale, style)` pair.

### Internationalization Gaps (v2+)

- **No translation management platform.** i18next-locize / locize-CLI integration is a future concern.
- **No runtime translation updates.** Out of v1 scope.
- **No AI / machine translation auto-fill.** Out of v1 scope.

### Maintainability Gaps

- **Module-text migration is uncontrolled.** v1 ships the machinery; later phases migrate individual modules.
- **No lint rule for hardcoded UI text.** ESLint warning for string-literal JSX children could be added later.
- **No string-extraction CLI.** i18next-parser or similar tooling is a future enhancement.

---

## 5. Engineering Decisions

### D-1 — Single initialization point: `i18n.ts`

**Decision:** `src/common/localization/i18n.ts` is the only place that imports `i18next`, calls `i18next.use(...)`, calls `i18next.init(...)`, and exports the configured instance.

**Reason:** i18next is a singleton. Multiple `init()` calls overwrite each other. One file owns the lifecycle: detectors, plugins, backends.

**Rejected:** Lazy `init()` inside `LocalizationProvider` (race conditions with React 18 strict mode — double init). Per-namespace `init()` (i18next does not support it).

**Impact:** One import, one initialization, predictable boot order.

---

### D-2 — Single React provider: `LocalizationProvider`

**Decision:** `LocalizationProvider` is mounted in `core/providers/Providers.tsx`, placed between `ThemeProvider` and `AppConfigProvider`. It exposes:
- The current locale (stateful)
- The locale store (Zustand-backed, persisted)
- The direction (`ltr` or `rtl`)
- The formatter cache

**Provider hierarchy (full):**
```
ErrorBoundaryProvider
  SuspenseProvider
    ThemeProvider
      LocalizationProvider     ← NEW (this prompt)
        AppConfigProvider
          QueryClientProvider
            AccessibilityProvider
              BrowserRouter
                RealtimeProvider
                  NotificationProvider
                  {children}
```

**Reason:** Localization must be available to `AppConfigProvider` so config messages can be localized. It must be inside the error boundary so a missing-translation error can be reported. It must be inside Suspense so lazy namespace loading is suspended cleanly.

**Rejected:** Inside `AccessibilityProvider` (a11y needs locale, not the other way around). Outside Theme (locale must respect theme for `<html>` attribute composition).

**Impact:** Predictable composition; one provider to audit.

---

### D-3 — Namespace organization: per-domain folder, lazy-loaded

**Decision:** Translations live in `src/common/localization/locales/{locale}/{namespace}.json`. Namespaces are domain-scoped:
- `common` — buttons, generic UI ("Cancel", "Save", "Loading…")
- `errors` — error messages (network, auth, validation fallbacks)
- `validation` — validation messages (form fields)
- `navigation` — menu, routes, breadcrumbs
- `auth` — login, OTP, session, MFA
- `student` — student-workspace strings
- `teacher` — teacher-workspace strings
- `admin` — admin-workspace strings

**Namespaces are owned by their respective domains:**
- `common`, `errors`, `validation`, `navigation` → live in `src/common/localization/locales/{locale}/` (owned by localization itself)
- `auth`, `student`, `teacher`, `admin` → module-owned; each module ships its own `locales/{locale}/{namespace}.json` (or, in v1, modules use the `common` namespace + keys prefixed with the module name)

**v1 simplification:** v1 ships ONLY `en.json` for the global namespaces (`common`, `errors`, `validation`, `navigation`). Module-level migration is post-Phase 2.

**Lazy loading:** The `i18next-http-backend` or a custom Vite-friendly loader fetches namespaces on demand when `useTranslate('namespace:key')` is called. v1 uses `i18next-resources-to-backend` (the recommended Vite-compatible backend) for code-splitting namespaces into separate chunks.

**Reason:** Per-domain namespacing isolates translation ownership. Lazy loading keeps the initial bundle English-only.

**Rejected:** Single flat translation file (slow boot, large bundle, hard to maintain). Per-module JSON files at v1 launch (too much churn for v1).

**Impact:** Scalable; module-owned strings clearly separated from infrastructure strings.

---

### D-4 — Locale detection: browser → stored → user → default

**Decision:** `detectLocale()` resolves the active locale in this priority order:
1. `localStorage[STORAGE_KEY_LOCALE]` (explicit user choice)
2. User preference (from auth store, when backend lands)
3. `navigator.languages[0]` (browser)
4. `APP_DEFAULT_LOCALE` (from `constants/app.ts`)

**Reason:** Explicit user choice wins. Browser preference is sensible default. Constants provide the fallback.

**Rejected:** Only `navigator.language` (user choice gone). Only localStorage (no first-visit-friendly default).

**Impact:** Predictable detection; one canonical function.

---

### D-5 — Locale persistence: Zustand store + namespaced key

**Decision:** `useLocaleStore` is a Zustand store backed by `namespacedKey('locale', 1)` from `constants/storageKeys.ts`. It exposes:
- `locale: Locale` (current)
- `availableLocales: ReadonlyArray<Locale>` (from constants)
- `fallbackLocale: Locale` (= `APP_DEFAULT_LOCALE`)
- `setLocale(locale: Locale): void`
- `setDirection(dir: Direction): void` (derived)

`setLocale()` performs:
1. `i18next.changeLanguage(locale)`
2. Persists to localStorage
3. Updates `<html lang>` and `<html dir>`
4. Dispatches a11y announcement via existing `core/design-system/data-display/ScreenReaderAnnounce` (or a new direct hook)

**Reason:** Zustand persists natively; cross-tab sync via `persist` middleware. Mirrors the `useThemeStore` pattern.

**Rejected:** React Context (no persistence, no atomic selectors). localStorage-only helper (no type-safe access).

**Impact:** One source for locale state; cross-tab consistent.

---

### D-6 — Locale-aware formatting via `Intl.*`

**Decision:** All date/time/number/percent/currency/relative-time formatting uses native `Intl.*` APIs with the active locale. The current locale-agnostic formatters in `core/utils/date/` and `core/utils/number/` are extended to accept `locale?: string` (defaulting to `APP_DEFAULT_LOCALE`).
- `formatDate(date, locale?, style?)` → `Intl.DateTimeFormat`
- `formatTime(date, locale?, style?)` → `Intl.DateTimeFormat`
- `formatNumber(n, locale?, options?)` → `Intl.NumberFormat`
- `formatPercent(n, locale?, options?)` → `Intl.NumberFormat({ style: 'percent' })`
- `formatCurrency(n, locale?, currency?)` → `Intl.NumberFormat({ style: 'currency' })`
- `formatBytes(n, locale?)` → `Intl.NumberFormat` (decimal: KB=1000)
- `formatRelativeTime(date, locale?, style?)` → `Intl.RelativeTimeFormat`
- `formatDuration(ms, locale?, style?)` → `Intl.NumberFormat({ style: 'unit' })`
- `formatList(items, locale?, style?)` → `Intl.ListFormat`

**Memoization:** Every formatter caches its `Intl.*` instance per `(locale, optionsKey)` to avoid construction overhead.

**Reason:** `Intl.*` is the browser-native, fully-localized implementation. No new dependency. CLS-correct.

**Rejected:** `date-fns` + per-locale import (bundle weight, churn). Custom formatters (drift, accessibility risk).

**Impact:** Locale-correct by default; zero dependencies.

---

### D-7 — Translation key naming: dotted-path, lower-snake_case

**Decision:** Translation keys are nested JSON paths with `lower_snake_case` keys:
```json
{
  "common": {
    "buttons": {
      "cancel": "Cancel",
      "save": "Save"
    }
  },
  "errors": {
    "network": "Cannot reach the server. Check your connection and try again."
  }
}
```

Used as `t('common:buttons.cancel')`.

**Reason:** Nested namespace-key pairs match i18next conventions. Snake_case is JS-friendly. The colon-separated `namespace:key.path` convention is the i18next standard.

**Rejected:** Flat dot-keys (`common.buttons.cancel`) — collides with i18next's `:` separator. `camelCase` (forbidden by i18next linter by default).

**Impact:** Predictable; standard.

---

### D-8 — Missing key handling: log + key fallback

**Decision:** When a translation key is missing, i18next:
1. Logs to `console.warn` in development.
2. Logs to `console.error` in production (configurable).
3. Returns the key as-is (built-in i18next default).

**Reason:** Missing keys should be visible during development but not block rendering. The key as fallback is i18next's built-in behavior — predictable.

**Rejected:** Throw on missing (too strict; first-run chaos). Silent fallback (developer never sees the bug).

**Impact:** Visible failures; never breaks the UI.

---

### D-9 — Lazy loading: Vite-friendly backend

**Decision:** v1 uses `i18next-resources-to-backend` (a tiny in-memory helper) with `import.meta.glob` to dynamically import locale-namespace JSON files. Result: each locale+namespace pair is a separate chunk loaded on first access.

**Implementation:**
```ts
const commonEn = () => import('./locales/en/common.json');
```

**Reason:** `import.meta.glob` is Vite-native (no `webpack`/`require.context` patterns). One chunk per namespace.

**Rejected:** `i18next-http-backend` with HTTP loading (production deployment requires serving JSON files; not done in v1). Eager bundle (initial bundle inflation).

**Impact:** Lazy, Vite-correct, no extra runtime.

---

### D-10 — Direction (LTR / RTL): resolved per locale

**Decision:** Each locale has a `direction: 'ltr' | 'rtl'` property in `LOCALES`. The active locale's direction is set on `<html dir>`. RTL locales are NOT added in v1 (none in plan); the infrastructure is ready. Supported RTL locales for documentation: `ar`, `he`, `fa`, `ur`.

**Reason:** Per-locale direction is canonical. `<html dir>` is the browser-native mechanism.

**Rejected:** Body-level direction (FOUC risk, accessibility tools may miss it). CSS-only flipping (does not affect logical properties in Tailwind v4 utilities).

**Impact:** One source; accessible flip; future-proof.

---

### D-11 — RTL infrastructure: logical CSS hooks

**Decision:** The codebase's CSS uses logical properties (`margin-inline-start` instead of `margin-left`, `padding-inline-end` instead of `padding-right`). Tailwind v4 utilities (`ms-4`, `me-2`) already use logical properties. v1 adds:
- A `[dir="rtl"]` selector in `tokens.css` to flip directional pseudo-elements (e.g., `::before { content: '→' }` becomes `←`).
- Icon flip helpers (`flip-rtl` class) for one-off icons that should mirror in RTL (e.g., arrows, chevrons, progress indicators).
- A `useDirection()` hook for components that need to flip programmatically.

**v1 limitation:** v1 ships infrastructure but does NOT audit every component for RTL. The migration of every directional component to RTL-safe patterns is post-Phase 2.

**Reason:** Logical properties are the modern standard. Tailwind v4 supports them. `[dir="rtl"]` is the canonical hook.

**Rejected:** Custom RTL framework (bundle weight). Manual class flipping per component (drift).

**Impact:** RTL-ready infrastructure; per-component migration is a multi-PR effort.

---

### D-12 — Accessibility: lang, dir, aria-live

**Decision:** 
- `<html lang="en">` (or active locale) is set at boot via `index.html` script (FOUC-free, same pattern as theme).
- `<html dir>` is set to the active locale's direction.
- When user switches locale, a polite announcement is dispatched to a screen-reader live region: "Language changed to Spanish."
- All hooks accept a `locale?: string` parameter; default to active locale.

**Reason:** Screen readers use `<html lang>` for correct pronunciation and to switch between language voice fonts. `dir` affects cursor and reading direction.

**Rejected:** Setting `lang` after mount (FOUC of accent). No announcement (silent switching breaks workflow).

**Impact:** Accessible by default; one source of truth per attribute.

---

### D-13 — Dynamic switching: optimistic + reload only on critical changes

**Decision:** `setLocale(locale)` updates the store, persists, sets `<html>` attributes, dispatches announcement. No page reload. Components that display translated content re-render naturally when the i18next context updates.

**Reason:** Reloading destroys in-flight requests, loses form state, breaks modals. i18next handles live re-rendering when `useTranslation()` is used.

**Rejected:** Hard reload (UX disaster). Per-namespace reload (unnecessary).

**Impact:** Smooth switching; preserves user state.

---

### D-14 — Pluralization: built-in i18next ICU

**Decision:** i18next's built-in ICU message format is enabled by default. Plurals follow `Intl.PluralRules`. Usage:
```ts
t('items:count', { count: 5 });
// Resolves items:count_one / items:count_other based on locale
```

**Reason:** ICU is the i18next default for v23+. Native browser plural rules per locale.

**Rejected:** Manual singular/plural branching (drift). Custom rules (locale coverage).

**Impact:** Correct by locale; zero cost.

---

### D-15 — Test strategy: smoke + hook tests

**Decision:**
- **Smoke tests** for `i18n.ts`: configuration is valid, detectors initialize, fallback works.
- **Hook tests** for `useTranslate`, `useLocale`, `useDirection`, `useFormatDate`, `useFormatNumber`, `useFormatRelativeTime`.
- **Pure-function tests** for `detectLocale`, `formatList`, locale-aware `core/utils/date` and `core/utils/number` updates.
- **Integration test** that mounts `<LocalizationProvider>` and verifies that switching the locale triggers re-render and updates `<html lang>` / `<html dir>`.

**Test runner:** `vitest` + `@testing-library/react` (already installed). `happy-dom` for jsdom-like environment.

**Reason:** Hooks are the public API; pure functions are reused; integration validates the mount path.

**Rejected:** Snapshot tests (brittle for translations). E2E tests (out of scope for v1).

**Impact:** Coverage; stable refactor.

---

### D-16 — Bundle strategy: lazy by namespace, eager for English basics

**Decision:** The `common` namespace's English content is shipped eagerly in the initial bundle (it's tiny and used on every page). All other namespaces load on first access via dynamic import.

**Reason:** `common` is unavoidable. Other namespaces can wait until reached.

**Rejected:** All namespaces lazy (initial page flicker on `common` strings). All eager (bundle bloat for non-English locales).

**Impact:** English first paint is instant; non-English locales are lazy.

---

### D-17 — Backend compatibility: future hook without architectural change

**Decision:** When the backend adds user language preference (e.g., `user.preferredLanguage`), the `useLocaleStore` is updated to read it on auth hydrate. The hook API (`useLocale()`, `setLocale()`) does not change.

**Reason:** The store is the single source of truth for locale. Adding a backend-fed initial value is one `useEffect` in `LocalizationProvider`.

**Rejected:** Backend-driven i18next instances (over-engineering, breaks backend-independence).

**Impact:** Backend-compatible; one place to change.

---

### D-18 — Dependency rules: localization → nothing-but-react

**Decision:** Files under `src/common/localization/` import only from:
- `react`, `react-dom`
- `i18next`, `react-i18next`, `i18next-browser-languagedetector`, `i18next-resources-to-backend`
- `@/common/constants/` (locale list, storage key, default locale)
- `@/core/state/persistence/namespace` (if needed for the locale store key)
- `@/core/utils/` (when locale-aware formatters delegate)

**Localization never imports from:**
- `@/modules/*`
- `@/core/state/stores/*` (except its own `useLocaleStore`)
- `@/core/api/*`
- `@/core/websocket/*`
- `@/common/permissions/*`
- `@/common/validation/*`

**Reason:** Localization is infrastructure. It must remain importable by anything, including modules.

**Rejected:** Allowing module imports (circular risk). Allowing API imports (not pure UI).

**Impact:** One direction of dependency; clean graph.

---

### D-19 — Bootstrap parity: same FOUC-free pattern as theme

**Decision:** `index.html` includes a `<script>` that runs before React mounts, reads `localStorage[STORAGE_KEY_LOCALE]`, and sets `document.documentElement.lang` and `document.documentElement.dir`. This mirrors the existing FOUC-free theme pattern.

**Reason:** Without this, the user sees a flash of English before the active locale loads.

**Rejected:** Setting `lang` only inside React (FOUC). Setting `dir` via CSS only (does not affect cursor / scrollbar).

**Impact:** No language flicker on hard refresh.

---

### D-20 — Module ownership: shared namespaces vs module-owned

**Decision:** In v1, modules use shared namespaces (`common`, `navigation`) for their UI. Module-specific translation keys use a `module:domain.key` convention within the relevant module's `locale/{locale}/{namespace}.json` file (post-Phase 2). For v1, only `common`, `errors`, `validation`, and `navigation` are shipped; other namespace JSON files exist but are empty.

**Reason:** v1 ships infrastructure + 4 global namespaces. Module migration is incremental.

**Rejected:** Module-level namespaces in v1 (too much churn before any user can switch languages).

**Impact:** Manageable v1 scope; clean migration path.

---

### D-21 — Namespace dynamic resolution: typed `useTranslate<TNamespace>(...)`

**Decision:** `useTranslate` is typed as `useTranslate<TNamespace extends Namespace>(namespace?: TNamespace)` and returns a typed `TFunction<TNamespace>`. In v1, the type system uses `keyof typeof resources` to enforce key paths.

**Reason:** Strictly typed keys prevent typos that would otherwise only surface at runtime.

**Rejected:** Untyped `t: TFunction` (typo-prone).

**Impact:** Compile-time safety.

---

### D-22 — Locale list constant: typed `Locale`

**Decision:** A new constant `SUPPORTED_LOCALES: ReadonlyArray<Locale>` with values `['en']` for v1 lives in `constants/theme.ts` (renamed `constants/locale.ts` would be cleaner but violates D-1 of constants architecture; theme is acceptable). The `Locale` type is a string-literal union of supported locales.

**Reason:** Single source of truth for supported locales. Type-safe across hooks.

**Rejected:** Module-owned list (drift). Inline arrays in hooks (duplication).

**Impact:** One list; one type.

---

### D-23 — Formatting hook: `useFormatXxx()` returns bound functions

**Decision:** `useFormatDate()` returns `formatDate(date: Date | number | string, options?: FormatDateOptions): string`. The returned function uses the active locale (re-resolved when locale changes). All hooks re-create the closure on locale change.

**Reason:** Component-rendered formatter captures the current locale. Recreating on locale change is cheap; cached `Intl.*` instances are reused via the closure.

**Rejected:** Pure functions with `locale` argument passed everywhere (no global locale access).

**Impact:** Idiomatic React hook; stable closures.

---

### D-24 — `ScreenReaderAnnounce` for language switch

**Decision:** When `setLocale` is called, `LocalizationProvider` calls the existing `announceToScreenReader(message)` helper (already in `core/utils/accessibility/`) with a localized message: "Language changed to X."

**Reason:** Screen reader users need feedback that the language changed.

**Rejected:** No announcement (silently switches — bad UX for screen reader users).

**Impact:** Accessible by default.

---

## 6. Proposed Localization Architecture

### 6.1 Folder Organization

```
src/common/localization/
├── context.md                         this file
├── index.ts                            barrel — public API
├── i18n.ts                             i18next singleton initialization (NO React)
├── LocalizationProvider.tsx            React provider — owns the locale store
├── hooks/
│   ├── useTranslate.ts                 typed TFunction per namespace
│   ├── useLocale.ts                    { locale, setLocale, fallback, available }
│   ├── useDirection.ts                 'ltr' | 'rtl'
│   ├── useFormatDate.ts                date / time formatter
│   ├── useFormatNumber.ts              number / percent / currency formatter
│   ├── useFormatRelativeTime.ts        relative time formatter
│   └── useFormatList.ts                list formatter
├── store/
│   └── localeStore.ts                  Zustand locale store (persisted)
├── utils/
│   ├── detectLocale.ts                 pure detection: stored → user → browser → default
│   ├── resolveDirection.ts             pure: locale → 'ltr' | 'rtl'
│   ├── announceLocaleChange.ts         announce helper
│   └── formatCaches.ts                 memoized Intl.* factory
├── types.ts                            Locale, Direction, Namespace, FormatStyle types
├── constants.ts                        LOCALES config — list, fallback, default
├── locales/
│   ├── index.ts                        barrel of locale lookup
│   ├── en/
│   │   ├── common.json                 shared UI strings
│   │   ├── errors.json                 error messages
│   │   ├── validation.json             validation messages
│   │   └── navigation.json             nav/menu/breadcrumbs
│   └── index.ts                        (placeholder for future locales)
├── declarations.d.ts                   i18next module augmentation
└── __tests__/
    ├── i18n.test.ts                    smoke: init, fallback, detector
    ├── detectLocale.test.ts            pure: detection priority
    ├── resolveDirection.test.ts        pure: direction by locale
    ├── hooks.useTranslate.test.tsx     hook: typed TFunction
    ├── hooks.useLocale.test.tsx        hook: locale + setLocale
    ├── hooks.useDirection.test.tsx     hook: direction by locale
    ├── hooks.useFormatDate.test.tsx    hook: date formatting
    ├── hooks.useFormatNumber.test.tsx  hook: number/currency/percent
    ├── hooks.useFormatRelativeTime.test.tsx
    ├── hooks.useFormatList.test.tsx
    └── localizationProvider.test.tsx   integration: mount → switch → <html lang> updates
```

### 6.2 Provider Hierarchy (full)

```
<ErrorBoundaryProvider>
  <SuspenseProvider>
    <ThemeProvider>
      <LocalizationProvider>            ← NEW (this prompt)
        <AppConfigProvider>
          <QueryClientProvider>
            <AccessibilityProvider>
              <BrowserRouter>
                <RealtimeProvider>
                  <NotificationProvider>
                    {children}
```

`LocalizationProvider` is placed between `ThemeProvider` and `AppConfigProvider` because:
- It must be inside `ThemeProvider` to compose cleanly with theme-driven attribute management.
- It must be inside `SuspenseProvider` so lazy namespace loading is suspended correctly.
- It must be inside `ErrorBoundaryProvider` so any init failure is caught.
- It must be OUTSIDE `AppConfigProvider` because `AppConfig` may need to display localized error messages.

### 6.3 Public Hooks (API surface)

| Hook | Return | Use case |
|---|---|---|
| `useTranslate(namespace?)` | `(key: string, options?) => string` | Display any translated string |
| `useLocale()` | `{ locale, setLocale, available, fallback }` | Read/change the active locale |
| `useDirection()` | `Direction` | Components that need to flip |
| `useFormatDate()` | `(date, options?) => string` | Locale-aware date formatting |
| `useFormatNumber()` | `(n, options?) => string` | Locale-aware number formatting |
| `useFormatRelativeTime()` | `(date, options?) => string` | "5 minutes ago" |
| `useFormatList()` | `(items, options?) => string` | "A, B, and C" |

### 6.4 Translation Files (v1)

`src/common/localization/locales/en/common.json`:
```json
{
  "buttons": {
    "cancel": "Cancel",
    "save": "Save",
    "submit": "Submit",
    "continue": "Continue",
    "back": "Back",
    "next": "Next",
    "done": "Done",
    "close": "Close",
    "retry": "Retry",
    "loading": "Loading…"
  },
  "status": {
    "loading": "Loading…",
    "error": "Something went wrong",
    "empty": "Nothing to show"
  },
  "actions": {
    "view_more": "View more",
    "view_all": "View all",
    "select_all": "Select all"
  }
}
```

`src/common/localization/locales/en/errors.json`: (mirrors `constants/errors.ts`)
`src/common/localization/locales/en/validation.json`: (mirrors `validation/messages.ts`)
`src/common/localization/locales/en/navigation.json`: (nav, breadcrumbs, menus)

### 6.5 Namespace Strategy

In v1, **all UI strings** are looked up via `useTranslate('namespace:key.path')`. Modules may add their own namespaces in their own directories in v2+.

**v1 namespaces:** `common`, `errors`, `validation`, `navigation`. All others are reserved for future module-owned JSON.

### 6.6 Dependency Graph

```
src/common/localization/      (React, i18next, react-i18next, detectors)
   ↓ imports
src/common/constants/         (locale list, storage key, APP_DEFAULT_LOCALE)
src/core/utils/accessibility/ (announceToScreenReader)
src/core/utils/date/          (locale-aware date utils — extended)
src/core/utils/number/        (locale-aware number utils — extended)
src/core/state/persistence/   (namespacedKey for localeStore)
   ↓ React
src/core/providers/Providers.tsx  (mounts <LocalizationProvider>)
```

### 6.7 Responsibility Boundaries

| Concern | Owner |
|---|---|
| i18next initialization, plugin configuration | `src/common/localization/i18n.ts` |
| React provider tree integration | `src/common/localization/LocalizationProvider.tsx` |
| Locale state, persistence, switching | `src/common/localization/store/localeStore.ts` |
| Formatter hook creation | `src/common/localization/hooks/useFormat*.ts` |
| Pure formatter functions (no React) | `src/core/utils/date/`, `src/core/utils/number/` (extended) |
| Locale detection logic | `src/common/localization/utils/detectLocale.ts` |
| Direction resolution | `src/common/localization/utils/resolveDirection.ts` |
| Translation JSON (common, errors, etc.) | `src/common/localization/locales/{locale}/{namespace}.json` |
| Locale list, fallback, default | `src/common/localization/constants.ts` |
| `<html lang>` / `<html dir>` sync | `index.html` bootstrap script + `LocalizationProvider` |
| Accessibility announcement on switch | `src/common/localization/utils/announceLocaleChange.ts` |
| Error message localization | `src/common/localization/locales/en/errors.json` + consumers in `src/common/constants/errors.ts` (via `useTranslate('errors:...')`) |
| Validation message localization | `src/common/localization/locales/en/validation.json` + consumers in `src/common/validation/helpers/messages.ts` |
| Module-owned translation files | (v2+) modules/*/locales/{locale}/{namespace}.json |
| RTL flip CSS hooks | `src/core/design-system/foundation/tokens.css` (new selectors) |

---

## 7. Implementation Plan

### Order of Implementation

The implementation is split into the following phases:

1. **Phase 2.1 — Dependencies & i18n setup:**
   - Add `i18next`, `react-i18next`, `i18next-browser-languagedetector`, `i18next-resources-to-backend` to `package.json`.
   - Run `npm install`.
   - Create `src/common/localization/i18n.ts` (configure detectors, backends, fallback).

2. **Phase 2.2 — Constants & types:**
   - Add `LOCALES`, `LOCALE_DIRECTIONS`, `FALLBACK_LOCALE`, `DEFAULT_LOCALE` to `constants/app.ts` (extend existing).
   - Create `src/common/localization/constants.ts` with locale-direction map.
   - Create `src/common/localization/types.ts` (`Locale`, `Direction`, `Namespace`, `FormatStyle`).
   - Create `src/common/localization/declarations.d.ts` (i18next module augmentation).

3. **Phase 2.3 — Pure utilities:**
   - Create `src/common/localization/utils/detectLocale.ts`.
   - Create `src/common/localization/utils/resolveDirection.ts`.
   - Create `src/common/localization/utils/announceLocaleChange.ts`.
   - Create `src/common/localization/utils/formatCaches.ts` (memoization for `Intl.*`).

4. **Phase 2.4 — Locale store:**
   - Create `src/common/localization/store/localeStore.ts` (Zustand store, persisted).

5. **Phase 2.5 — Translation resources:**
   - Create `locales/en/common.json`, `errors.json`, `validation.json`, `navigation.json`.
   - Create `locales/index.ts` (barrel).
   - Create `locales/loader.ts` — wrapper around `i18next-resources-to-backend` for Vite.
   - Add `STORAGE_KEY_LOCALE` to `constants/storageKeys.ts`.

6. **Phase 2.6 — LocalizationProvider:**
   - Create `src/common/localization/LocalizationProvider.tsx`.
   - Mount in `core/providers/Providers.tsx`.
   - Update `index.html` bootstrap to set `<html lang>` and `<html dir>` before React mounts.

7. **Phase 2.7 — Hooks:**
   - Create `useTranslate.ts`, `useLocale.ts`, `useDirection.ts`.
   - Create `useFormatDate.ts`, `useFormatNumber.ts`, `useFormatRelativeTime.ts`, `useFormatList.ts`.

8. **Phase 2.8 — Locale-aware pure formatters:**
   - Extend `core/utils/date/` `formatDate`, `formatTime`, `formatRelativeTime`, `formatDuration`, `formatCountdown` to accept `locale?: string`.
   - Extend `core/utils/number/` `formatNumber`, `formatPercent`, `formatCurrency`, `formatBytes` to accept `locale?: string`.
   - Update `common/helpers/date.ts` and `common/helpers/number.ts` re-exports.

9. **Phase 2.9 — Error/Validation migration:**
   - Move strings from `constants/errors.ts` to `locales/en/errors.json` (keep `ERROR_*` constants as translation keys, not raw strings).
   - Move strings from `validation/helpers/messages.ts` to `locales/en/validation.json`.
   - Create wrapper helpers `getErrorMessage(key, locale)` that look up via i18next.

10. **Phase 2.10 — RTL infrastructure:**
    - Add `[dir="rtl"]` selectors to `core/design-system/foundation/tokens.css`.
    - Add `flip-rtl` utility class.
    - Create `useDirection()` hook (already in 2.7).

11. **Phase 2.11 — Module integration guide:**
    - Update `src/core/providers/App.tsx` (no code change; documentation).
    - Document module integration in `context.md` and README.

12. **Phase 2.12 — Tests:**
    - Smoke tests for `i18n.ts`, `detectLocale.ts`, `resolveDirection.ts`.
    - Hook tests for all `use*` hooks.
    - Integration test for `LocalizationProvider`.
    - Run `vitest` (existing `npm test` or a new script).

13. **Phase 2.13 — Typecheck + lint:**
    - Run `npm run typecheck`.
    - Run `npm run lint` (if eslint is configured — see below).
    - Verify zero errors.

### Files to Create

```
src/common/localization/
├── context.md                              already exists once Phase 1 is merged
├── index.ts                                barrel
├── i18n.ts                                 init only
├── LocalizationProvider.tsx                React provider
├── constants.ts                            locale list + direction map
├── types.ts                                Locale, Direction, FormatStyle
├── declarations.d.ts                       i18next module augmentation
├── hooks/
│   ├── useTranslate.ts
│   ├── useLocale.ts
│   ├── useDirection.ts
│   ├── useFormatDate.ts
│   ├── useFormatNumber.ts
│   ├── useFormatRelativeTime.ts
│   └── useFormatList.ts
├── utils/
│   ├── detectLocale.ts
│   ├── resolveDirection.ts
│   ├── announceLocaleChange.ts
│   └── formatCaches.ts
├── store/
│   └── localeStore.ts
├── locales/
│   ├── index.ts                            barrel
│   ├── loader.ts                           Vite-friendly backend
│   └── en/
│       ├── common.json
│       ├── errors.json
│       ├── validation.json
│       └── navigation.json
└── __tests__/
    ├── i18n.test.ts
    ├── detectLocale.test.ts
    ├── resolveDirection.test.ts
    ├── hooks.useTranslate.test.tsx
    ├── hooks.useLocale.test.tsx
    ├── hooks.useDirection.test.tsx
    ├── hooks.useFormatDate.test.tsx
    ├── hooks.useFormatNumber.test.tsx
    ├── hooks.useFormatRelativeTime.test.tsx
    ├── hooks.useFormatList.test.tsx
    └── localizationProvider.test.tsx
```

### Files to Modify

| File | Change |
|---|---|
| `package.json` | Add `i18next@>=23`, `react-i18next@>=14`, `i18next-browser-languagedetector@>=8`, `i18next-resources-to-backend@>=1` |
| `package.json` scripts | Add `"test": "vitest run"`, `"test:watch": "vitest"` (if not already present) |
| `src/core/providers/Providers.tsx` | Wrap with `<LocalizationProvider>` between `ThemeProvider` and `AppConfigProvider` |
| `src/core/providers/index.ts` | Re-export `LocalizationProvider` |
| `src/common/constants/storageKeys.ts` | Add `STORAGE_KEY_LOCALE = namespacedKey('locale', 1)` |
| `src/common/constants/app.ts` | Add `LOCALES`, `LOCALE_DIRECTIONS`, `FALLBACK_LOCALE` |
| `src/common/constants/index.ts` | Re-export locale constants |
| `src/core/utils/date/index.ts` (or individual files) | Extend `formatDate`, `formatTime`, `formatRelativeTime`, `formatDuration`, `formatCountdown` to accept `locale?: string` (default `APP_DEFAULT_LOCALE`) |
| `src/core/utils/number/index.ts` (or individual files) | Extend `formatNumber`, `formatPercent`, `formatCurrency`, `formatBytes` to accept `locale?: string` |
| `src/common/helpers/date.ts` | Update re-exports (no logic change; signatures widen) |
| `src/common/helpers/number.ts` | Update re-exports (no logic change; signatures widen) |
| `src/core/design-system/foundation/tokens.css` | Add `[dir="rtl"]` selectors for directional pseudo-elements; add `.flip-rtl` utility |
| `index.html` | Add pre-mount `<script>` to set `<html lang>` and `<html dir>` from localStorage |
| `src/common/constants/errors.ts` | Convert string constants to translation-key constants; keep `ERROR_KEY = 'errors:key_path'` shape; add `getErrorMessage(key, locale?)` wrapper (or accept a `t` parameter) |
| `src/common/validation/helpers/messages.ts` | Convert strings to translation-key constants; add `getValidationMessage(key, locale?)` wrapper |
| `src/common/constants/index.ts` | Export new locale-related constants |
| `src/common/helpers/ui.ts` | Re-export `formatCaches` and `resolveDirection` for ad-hoc formatting |
| `vitest.config.ts` | Create if not present; configure path aliases (`@/`) |

### Files to Remove

None. This is a purely additive architecture.

### Dependencies

```jsonc
{
  "dependencies": {
    "i18next": "^23.16.0",
    "react-i18next": "^14.1.3",
    "i18next-browser-languagedetector": "^8.0.0",
    "i18next-resources-to-backend": "^1.2.1"
  }
}
```

No other dependencies.

### Integration Points

1. **`core/providers/Providers.tsx`** — `LocalizationProvider` is mounted between `ThemeProvider` and `AppConfigProvider`.
2. **`index.html`** — Bootstrap script sets `<html lang>` and `<html dir>` before React mounts.
3. **`common/constants/storageKeys.ts`** — `STORAGE_KEY_LOCALE` joins the namespaced key list.
4. **`common/constants/app.ts`** — `LOCALES`, `LOCALE_DIRECTIONS`, `FALLBACK_LOCALE` live alongside `APP_DEFAULT_LOCALE`.
5. **`common/constants/errors.ts`** — Migrated to translation keys with backward-compatible wrappers.
6. **`common/validation/helpers/messages.ts`** — Migrated to translation keys.
7. **`core/utils/date/` and `core/utils/number/`** — Functions gain `locale?` parameter; backward-compatible (defaults to `APP_DEFAULT_LOCALE`).
8. **`core/design-system/foundation/tokens.css`** — Adds `[dir="rtl"]` selectors.
9. **All modules (Auth/Student/Teacher/Admin)** — v1 does NOT migrate; modules gain access to hooks but text remains English. Migration is per-module in v2+.

---

## 8. Future Backend Compatibility Strategy

When backend services return a user language preference (e.g., from `/api/v1/auth/me`):

| Future backend change | Frontend impact | Architectural change |
|---|---|---|
| Add `preferredLanguage: Locale` to user DTO | `useAuthStore` hydrates the user; `LocalizationProvider` reads it on mount and calls `setLocale(user.preferredLanguage)` if no localStorage value exists | One new line in `LocalizationProvider.tsx`; nothing else changes |
| Add `Accept-Language` header processing | Already supported by `i18next-browser-languagedetector`; no change | None |
| Add localized error codes from API | `core/api/errors.ts` mapper uses `useTranslate('errors:api.${code}')`; message lookup is i18next-backed | One file change (`errors.ts`); uses existing hooks |
| Add `lang` header to STOMP subscriptions | `RealtimeProvider` adds `headers: { lang: locale }` to STOMP CONNECT frame | One file change (`RealtimeProvider.tsx`); uses existing `useLocale()` |
| Backend-driven language switching (admin pushes) | A new WebSocket topic `/user/{id}/queue/language-changes`; `LocalizationProvider` subscribes via the existing `RealtimeProvider` channel | Optional feature; uses existing hooks |
| Server-side PDF/CSV localization | Frontend passes `?locale=en` query param on download; existing endpoint conventions support this | Query param addition; no architectural change |

**Key insight:** The architecture is designed to absorb backend-driven localization with **zero architectural changes**. All backend-fed locale values plug into the existing `useLocaleStore`. Header propagation uses the existing `useLocale()` hook.

---

## 9. Risks

| Risk | Severity | Mitigation |
|---|---|---|
| **Bundle size from i18next + detectors** | Medium | Only `common` namespace eager; rest lazy. Estimated initial bundle impact: <5KB gzipped. |
| **Missing keys in production** | Medium | Dev-mode `console.warn`; prod-mode silent fallback (configurable). Key-as-fallback protects UI. |
| **`Intl.*` performance** | Low | Memoized per-(locale, options) in `formatCaches.ts`; construction cost paid once per locale. |
| **RTL typography regressions** | High (later) | v1 ships infrastructure only; per-component migration is a multi-PR audit. Logical CSS properties + Tailwind utilities already RTL-safe. |
| **HTML attribute FOUC** | Medium | Bootstrap script in `index.html` runs before React mount (mirrors theme pattern). |
| **Locale persistence conflicts (cross-tab)** | Low | Zustand `persist` middleware with `broadcast` channel keeps tabs in sync. |
| **Hardcoded text in module code at v1 launch** | Low (v1 acceptable) | Architecture is in place; module migration is post-Phase 2. Documented. |
| **Locale list drift** | Low | Single source: `constants/app.ts` `LOCALES`. Hooks consume it. |
| **`navigator.language` returns unusual codes** | Low | i18next's detector normalizes; constants define the canonical list. Unknown codes fall back to `APP_DEFAULT_LOCALE`. |
| **Bootstrap script fails (offline?** | Low | Inline fallback to `APP_DEFAULT_LOCALE = 'en'`. |
| **Translation keys drift between modules** | Medium (later) | Centralized in `common/localization/locales/`; lint rule for hardcoded JSX text (future). |
| **i18next API breakages on upgrade** | Low | i18next v23+ is stable; major bumps will be planned migrations. |

---

## 10. Future Improvements

> Not implemented in this prompt. Listed for awareness.

1. **Translation Management Platform integration** — Connect to locize / i18next-locize-backend; translators edit in a UI; CI pulls fresh translations.
2. **AI-assisted translation** — Use a translation API to pre-fill missing keys (with human review).
3. **Runtime translation updates** — Long-poll or WebSocket subscription for live translation updates without rebuild.
4. **Crowdsourced translation** — Community translation workflow with reviewer approval.
5. **Automatic missing-key detection** — `vitest` run that diffs keys used in code vs keys in locale files; reports missing.
6. **Inline translation editor in dev mode** — A floating panel in dev that lets engineers edit strings live.
7. **`useTranslate('modules:auth.login.title')` typed augmentation** — Module-specific `declarations.d.ts` for compile-time key safety.

---

## 11. Recommended Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

| ID | Title | Problem | Recommendation | Benefits | Trade-offs | Impact |
|---|---|---|---|---|---|---|
| **RE-LOC-1** | Translation Management Platform | No central place for translators to edit strings | Integrate `i18next-locize-backend` (Locize, Lokalise, or self-hosted) | Translators empowered | SaaS cost; vendor lock | High |
| **RE-LOC-2** | AI-assisted translation pre-fill | Translating every key is expensive at v1 | Use OpenAI / DeepL API to suggest translations; human review before merge | Faster launch in new locales | Hallucination risk; quality variance | High |
| **RE-LOC-3** | Runtime translation updates | Translations must ship via release | WebSocket push of new locale JSON | No-release updates | Conn risk; rollback complexity | Medium |
| **RE-LOC-4** | Crowdsourced translation workflow | No community feedback | Submit / review / approve flow; contribution badges | Inclusive community | Moderation cost | Medium |
| **RE-LOC-5** | Missing-key CI gate | Missing keys reach production | `vitest` test that asserts every `t('namespace:key')` call resolves to a non-empty value across all shipped locales | Catches mistakes before deploy | Test fragility (forces all keys to ship) | High |
| **RE-LOC-6** | Inline dev-mode editor | Translators want to edit live | Floating dev panel that writes to a temporary locale file in memory | Dev velocity | Memory growth; not for prod | Low |
| **RE-LOC-7** | Per-module typed augmentation | Typos in `useTranslate('student:foo')` go to runtime | Each module exports its own `declarations.d.ts` extending `i18next.Resource` keys | Type-safe module strings | Module-level boilerplate | Medium |
| **RE-LOC-8** | SSR / static prerender locale | SSG needs locale baked in | A pre-render step that generates one HTML per locale | SEO; offline read | Build complexity | Medium |
| **RE-LOC-9** | Currency / unit conversion | Frontend always displays INR/USD regardless of locale | Backend-stored conversion factors; frontend multiplies | Region-accurate display | Backend integration | Low |
| **RE-LOC-10** | Locale-aware emoji / icon selection | Some emojis render differently per language | `<LocalizedIcon name="thumbs_up">` switches based on locale | Cultural UX | Asset cost | Low |

---

## 12. Validation Checklist

- ✓ Frontend architecture respected (`common/localization/` under `src/common/`)
- ✓ Folder structure respected (no reorganization of existing directories)
- ✓ Localization remains feature agnostic (no business rules — no quiz, no streak, no evaluation logic)
- ✓ No business logic introduced (correct streak, teacher workflows, etc. are not in this layer)
- ✓ Backend compatibility preserved (constants mirror backend contracts; future backend language sync is a 1-line change)
- ✓ Translation architecture centralized (single i18n init, single provider, single locale store)
- ✓ Future multilingual support planned (typed namespaces, lazy loading, locale list)
- ✓ Accessibility considered (`<html lang>`, `<html dir>`, screen-reader announcement on switch)
- ✓ Performance considered (lazy namespaces, memoized `Intl.*`, `common` eager only)
- ✓ RTL infrastructure planned (logical CSS hooks, `[dir="rtl"]`, icon flip helper)
- ✓ Pluralization & ICU enabled (i18next v23 defaults)
- ✓ No duplicate translation logic (one i18n init, one provider, one store)
- ✓ No architectural violations (no module imports from localization; localization imports only from `core/` + constants + i18next packages)
- ✓ Zero new architectural concepts in modules (modules consume hooks, no new patterns)
- ✓ Provider hierarchy documented and composed in `Providers.tsx`
- ✓ Backend compatibility surface identified (no architectural change required)

---

## STOP CONDITION — Phase 1

This document **is** the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
