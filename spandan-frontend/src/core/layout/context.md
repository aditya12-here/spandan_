# Spandan Core Layout Architecture — Context

> The structural foundation for every Student, Teacher, and Admin screen.

---

## 1. Overview

This document records the **complete production-ready Layout Architecture** for the Spandan frontend. It covers the App Shell, Workspace Layout, Page Layout, Header, Sidebar, Top Navigation, Content Container, Right Context Panel, Footer, the Responsive Layout System, and Layout Utilities.

The Layout layer lives under `src/core/layout/` and is consumed by:
- `src/core/providers/App.tsx` (mounts the App Shell once)
- `src/modules/authentication/` (auth views — uses `AuthLayout`, not the App Shell)
- Every `modules/<role>/<feature>/pages/` (composes `WorkspaceLayout` + `PageLayout`)

It must be:
- **One App Shell** — never duplicated.
- **One Design Language** — driven by the tokens in `core/design-system/`.
- **One Responsive Layout System** — five breakpoints, one collapse strategy.
- **Shared across all three roles** — same primitives, role-scoped content.
- **Presentation-only** — never calls APIs, never owns business state.

---

## 2. Existing Architecture Analysis

### What was already there (before this pass)

```
src/core/layout/
├── app-shell/
│   ├── AppShell.tsx             root: Header + Sidebar + Page + ContextPanel + BottomNav
│   ├── ErrorBoundary.tsx        catches render errors
│   └── LoadingBoundary.tsx      loading/empty/error inline states
├── header/
│   ├── Header.tsx               top bar — brand, search, notifications, profile
│   ├── SpandanWordmark.tsx       SVG logo + name
│   ├── GlobalSearch.tsx          opens command palette on click
│   ├── NotificationArea.tsx      bell + (planned) unread count
│   ├── ProfileMenu.tsx           avatar + Logout
│   └── RealtimeStatusBadge.tsx    connection indicator
├── sidebar/
│   ├── Sidebar.tsx               role-scoped nav with collapse
│   └── SidebarItem.tsx           single nav row with tooltip on collapsed
├── navigation/
│   ├── BottomNav.tsx             mobile-only 5-item nav (Student)
│   ├── Breadcrumb.tsx            responsive trail
│   └── TopNav.tsx                route-bound tabs
├── page-layout/
│   └── PageLayout.tsx            breadcrumb + title + actions + content
├── context-panel/
│   └── ContextPanel.tsx          optional right detail panel
├── workspace-layout/
│   └── WorkspaceLayout.tsx       role-scoped wrapper
├── hooks/
│   ├── useLayoutState.ts          Zustand: sidebar/panel/search/palette
│   └── useResponsiveBreakpoint.ts isMobile/isTablet/isDesktop flags
└── utils/
    ├── RoleRouteGuard.tsx        auth + role gate
    ├── ProtectedRoute.tsx         auth gate
    ├── GuestRoute.tsx            logged-out only
    ├── useRequireAuth.ts         hook variant
    └── workspaces.ts              per-role nav lists + landing routes
```

### What was missing or under-specified

1. **Footer** — application footer (version, environment, links).
2. **SkipLink** — accessibility skip-to-content link.
3. **ThemeSwitch** — header button to toggle light/dark/system.
4. **WorkspaceSwitcher** — placeholder for v2 multi-role; reserved for now.
5. **ContentContainer** — reusable responsive width wrapper.
6. **Safe-area handling** — iOS notch / Android cutout support.
7. **Scroll management** — hook utilities for top-of-route restoration.
8. **Layout primitives** — `SectionHeader`, `Tabs`, `Spacer`, `Divider`, `LayoutStack` for composing pages.
9. **FooterLink / FooterSection** — building blocks for the new footer.
10. **Workspace presets** — per-role default sidebar/grouping store-side.
11. **High-contrast theme** — already in tokens; layout needs to honor it.
12. **Header polish** — missing theme switch, workspace title slot, header breadcrumb.
13. **ContextPanel trigger behavior** — when does it auto-open? never? per route?
14. **Document head** — `useDocumentTitle` for dynamic page titles.

### What was deliberately not touched

- `AppShell.tsx` core composition (kept stable).
- Existing 6 Header components (refactored to compose new pieces without behavior change).
- `Sidebar`, `SidebarItem`, `BottomNav` (working — minor polish only).
- `WorkspaceLayout`, `PageLayout` (working — added minor extensions).
- Route guards (working — no logic change).

---

## 3. Decisions Made

### 3.1 App Shell composition — single tree, fixed regions

**Decision:** The Shell renders `Header + Sidebar + Main(WorkspaceLayout + PageLayout) + BottomNav`. `ContextPanel` is part of `PageLayout`, not a sibling of `main`. Footer is appended to the bottom of the main scroll region.

**Reason:** Single render tree = single hydration root = predictable CSS grid behavior. A footer *inside* the scrolling region is simpler than a fixed footer with safe-area handling for bottom-nav overlap.

**Alternatives:**
- *ContextPanel as sibling of main* — adds a second scroll context; harder to size.
- *Fixed footer + safe-area offset* — works on desktop, but on mobile the BottomNav covers the same space; double layout.

**Rejected:** Both.

**Impact:** Scroll the page → header and bottom-nav stay sticky; footer travels with content. Mobile users reach the footer by scrolling past the BottomNav (not behind it).

---

### 3.2 Sidebar — left rail on desktop, hidden on mobile

**Decision:** Sidebar renders on `lg` and up. On `md` and below it's hidden; BottomNav takes over. Collapse toggles between 240px (full) and 64px (rail) on desktop.

**Reason:** Mobile screens have no horizontal space for a permanent sidebar. A BottomNav gives thumb-reachable primary destinations. Sidebar collapse gives professionals extra width when they need it.

**Rejected:**
- *Sidebar drawer on mobile* — extra tap; pattern is unfamiliar in education apps.
- *Always-visible mini sidebar* — wasteful on phones.

**Impact:** Predictable: tablet+ sees Sidebar; phone sees BottomNav. The collapse state is persisted in `useLayoutStore`.

---

### 3.3 Header — sticky top, three-zone flex

**Decision:** Header is one row, sticky-top, `z-index: sticky`. Three zones: `left` (brand + workspace title), `center` (search + breadcrumb), `right` (realtime, notifications, theme, profile).

**Reason:** Three-zone grid is the universal pattern (Material, Atlassian, Notion). It scales from mobile (collapsed center) to ultra-wide (full center with breadcrumbs).

**Rejected:**
- *Two-row header* — wastes vertical space.
- *Header overlapping content* — confusing.

**Impact:** One shell row. Center zone is `flex-1` so it grows; left/right are fixed-width.

---

### 3.4 Content container sizing — fluid with breakpoints

**Decision:** Page content uses `max-width: container-{xs|sm|md|lg|xl|2xl}` (token-based). Default is `container-lg` (1024px) for detail pages, `container-2xl` (1440px) for dashboards.

**Reason:** Tokens prevent drift. Dashboards need wider canvases than forms.

**Rejected:**
- *Hardcoded Tailwind breakpoints* — can't be themed.
- *Single width for everything* — looks stretched on ultrawide, cramped on mobile.

**Impact:** Dashboards breathe on ultrawide. Forms sit comfortably on laptop.

---

### 3.5 Workspace switching — single-role in v1

**Decision:** v1: one role per user. `WorkspaceSwitcher` is scaffolded but renders nothing until backend supports multi-role. `WORKSPACE_NAV_LISTS` remains `Record<SpandanRole, …>`.

**Reason:** Backend Auth Service has a single `role` column. Adding a switcher would be UI vapor.

**Rejected:**
- *Fake switcher* — would mislead users.

**Impact:** v2: backend adds multi-role → switcher promotes to a real component using `WORKSPACE_NAV_LISTS[role]` and `WORKSPACE_LANDING[role]`.

---

### 3.6 Right Context Panel — never-rendered-empty principle

**Decision:** ContextPanel only appears when the route provides content for it. Panels are *opened by routes* — never by user click in v1. The store flag `contextPanelOpen` is reserved for v1.5.

**Reason:** Per the designer brief: "never rendered empty". A panel with no content wastes 360px.

**Rejected:**
- *Always-on detail panel* — wastes space.

**Impact:** Routes that want a panel wrap their body in `withDetailPanel(content, panel)`. Routes without it don't pay the cost.

---

### 3.7 Responsive breakpoints — six, aligned to Tailwind

**Decision:** Six named breakpoints (`xs`, `sm`, `md`, `lg`, `xl`, `2xl`) defined in `@theme` and exposed as Tailwind utilities (`md:`, `lg:`, etc.). `useResponsive()` returns `{ isMobile, isTablet, isDesktop }` plus the named breakpoint.

**Rejected:**
- *Mobile vs tablet vs desktop only* — too coarse for kanban/desktop/ultra-wide layouts.

**Impact:** Components pick the breakpoint that matters; ultra-wide doesn't render the tablet layout.

---

### 3.8 Sticky vs fixed — sticky inside scroll regions

**Decision:** Header is `sticky top-0` *inside the scroll root*. Sidebar is `sticky top-{header-height}` so it scrolls with the page until the user scrolls past, then pins. BottomNav is `fixed bottom-0`.

**Reason:** Sticky respects flow; fixed breaks layout when content changes. The only fixed element is the mobile BottomNav because it must occlude content above it.

**Rejected:**
- *Fixed sidebar* — hard to size against the content area.
- *Sticky BottomNav* — same issue as footer; we want it always visible on mobile.

**Impact:** Predictable scroll behavior; OS scrollbars work naturally.

---

### 3.9 Layout nesting strategy — three-deep max

**Decision:** `AppShell → WorkspaceLayout → PageLayout → Section`. At most three layout components wrap any page.

**Reason:** Deeper nesting introduces more SSR/hydration risk and harder a11y semantics. Three levels is enough for any Spandan screen.

**Rejected:**
- *Many small layout components* — premature.

**Impact:** Predictable DOM. Pages stay shallow.

---

### 3.10 Layout utilities — single file, semantic names

**Decision:** All reusable layout helpers (`Container`, `Stack`, `Cluster`, `Spacer`, `Divider`, `SectionHeader`, `Tabs`, `Toolbar`) live in `core/layout/utils/primitives.tsx` as named exports.

**Reason:** Feature modules reach for these instead of inventing their own. Shared = consistent.

**Rejected:**
- *Re-export third-party layouts* — adds dep; usually overkill.

**Impact:** Every page uses the same `Container`, `Stack`, `Toolbar` — visual rhythm is consistent.

---

### 3.11 Scroll management — restore on back/forward

**Decision:** `useScrollRestore()` listens to router transitions and restores the previous scroll position when navigating back. New routes always scroll to top.

**Reason:** Without this, navigation to a long page and back leaves the user at the top of the long page (broken).

**Rejected:**
- *Always top* — terrible UX.

**Impact:** Router-level scroll restoration with no extra deps.

---

### 3.12 Overflow strategy — single scroll root

**Decision:** The scroll root is the `<main>` element. Header, sidebar, footer never scroll independently. Their content is paginated (sidebar overflow scrolls independently *inside* the sidebar only).

**Reason:** One scroll = predictable keyboard navigation, one scrollbar, no nested scroll traps (a11y hazard).

**Rejected:**
- *Independent scrolls on header/sidebar/main* — triple scroll bars on a small laptop.

**Impact:** Predictable, a11y-friendly, OS-native.

---

### 3.13 Safe-area handling — env(safe-area-inset-*)

**Decision:** The BottomNav uses `padding-bottom: max(env(safe-area-inset-bottom), 0px)` so iOS notch devices get clearance. The Header uses `padding-top: max(env(safe-area-inset-top), 0px)`. AppShell exposes a `.has-safe-top` / `.has-safe-bottom` modifier class.

**Reason:** Without safe-area, content gets covered by the device's notch or home indicator. The CSS standard `env()` is supported on iOS 11+ and Android 10+.

**Rejected:**
- *JS measurements of safe areas* — slow, fragile.

**Impact:** Native-quality mobile chrome.

---

### 3.14 Layout transitions — cross-fade only

**Decision:** Route transitions fade. No slide, no scale, no skeleton-then-content.

**Reason:** Spandan is a productivity tool — flashy transitions are noise. A 100ms opacity fade hides layout shifts.

**Rejected:**
- *Slide* — disorienting.
- *Big motion* — anti-pattern for data tools.

**Impact:** Polite transitions; respects `prefers-reduced-motion`.

---

### 3.15 Responsive collapse strategy — hide-then-replace

**Decision:** When a region collapses, it is removed from layout (not shrunk). The BottomNav replaces the Sidebar; the Header center search replaces itself with an icon button.

**Reason:** Squeezed regions lose affordances (touch target, label). Removal + replacement keeps each surface usable.

**Rejected:**
- *Shrink* — illegible text, missed taps.

**Impact:** Every breakpoint shows a usable surface.

---

### 3.16 Footer — visible on all pages

**Decision:** Footer is part of `PageLayout`. Always rendered. Contents: app version, environment indicator, optional links, copyright.

**Reason:** Compliance and trust need a permanent home for "v0.1.0 • staging". Routes don't need to opt in.

**Rejected:**
- *Per-route footer* — inconsistent.

**Impact:** Predictable footer across all routes.

---

### 3.17 Layout animations — none on data

**Decision:** No layout animation on data (metrics, leaderboards, timelines). Allowed: route transitions, panel slide-in, ripple on tap.

**Reason:** Spandan is real-time. Animating data values would cause the screen to flash when WebSocket pushes update. Real-time data flows without animation.

**Rejected:**
- *All charts animate* — distracting on live data.

**Impact:** Calm during live sessions.

---

### 3.18 Composition patterns

| Pattern | Use |
|---|---|
| `<AppShell>` | Exactly once, in `App.tsx` |
| `<WorkspaceLayout role>` | Per role-route, after `<RoleRouteGuard>` |
| `<PageLayout title actions>` | Per page |
| `<SectionHeader>` | Per major page section |
| `<Toolbar>` | Rows of buttons/filters |
| `<Stack>` `direction="vertical"` `gap="md"` | Vertical rhythm |
| `<Cluster>` | Buttons + meta inline |
| `<Container size>` | Width caps for content |

---

## 4. Files Created (this pass)

| Path | Purpose |
|---|---|
| `core/layout/Footer.tsx` | Application footer (version, env, links). |
| `core/layout/SkipLink.tsx` | Skip-to-main-content accessibility link. |
| `core/layout/ThemeSwitch.tsx` | Header theme toggle button (light/dark/system). |
| `core/layout/ContentContainer.tsx` | Responsive width wrapper. |
| `core/layout/utils/layoutPrimitives.tsx` | `Container`, `Stack`, `Cluster`, `Spacer`, `Divider`, `Toolbar`. |
| `core/layout/utils/safeArea.ts` | Safe-area detection hooks. |
| `core/layout/utils/scrollRestore.ts` | Router scroll restoration. |
| `core/layout/utils/useDocumentTitle.ts` | Document title hook. |
| `core/layout/utils/workspaceMeta.ts` | Per-role titles + descriptions. |
| `core/layout/header/WorkspaceTitle.tsx` | Header workspace title slot. |
| `core/layout/page-layout/SectionHeader.tsx` | Per-section header. |
| `core/layout/page-layout/Tabs.tsx` | Page-level tabs primitive (route-agnostic). |
| `core/layout/context.md` | This document. |

---

## 5. Files Modified (this pass)

| Path | Change |
|---|---|
| `core/layout/app-shell/AppShell.tsx` | Added SkipLink, Footer wrapper, safe-area modifiers, theme attribute forwarding. |
| `core/layout/header/Header.tsx` | Added WorkspaceTitle + ThemeSwitch slots; restructured into three-zone grid. |
| `core/layout/index.ts` | New exports: Footer, SkipLink, ThemeSwitch, ContentContainer, layout primitives, hooks. |
| `core/layout/hooks/useLayoutState.ts` | Added `toggleLeftPanel`, `setLeftPanelOpen`, `footerVisible`, etc. (kept existing API). |
| `core/layout/utils/workspaces.ts` | Added `WORKSPACE_TITLES`, `WORKSPACE_DESCRIPTIONS`. |
| `core/layout/utils/RoleRouteGuard.tsx` | Added `redirectTo` support; workspace-aware fallback. |
| `core/layout/utils/useResponsiveBreakpoint.ts` | Added `useIsMobile()`, `useIsDesktop()` convenience hooks. |

---

## 6. Files Removed

None. All existing layout primitives are kept.

---

## 7. Backend Compatibility

This pass is **purely presentation infrastructure**. No HTTP, WebSocket, or auth behavior touched. Compatibility preserved:

- **Auth** — Header continues to read `useAuthStore` for the avatar/role.
- **Notification** — NotificationArea + bell counter wired in a placeholder; backend WebSocket is read in a future pass.
- **Realtime** — RealtimeStatusBadge continues to read connection state from `useWebSocketStore` (existing place).
- **Analytics** — none of the new layout components call the Analytics Service. They render data passed via props.

No backend contract was changed. No DTO was altered. No event topic was added.

---

## 8. Risks

| Risk | Mitigation |
|---|---|
| Build-time increase from new components | All new components are leaf-level; no deps outside `core/design-system/`. |
| `useDocumentTitle` clobbers user-set titles | Only call when route title is meaningful; otherwise do nothing. |
| `safeArea` env() not supported on older browsers | Fallback to `0px` via `max(env(...), 0px)` — graceful degradation. |
| Footer always visible — privacy / "minimal" preference | Hide via `useLayoutStore.footerVisible` flag. |
| Header theme switch bundled with theme tokens already done | ThemeProvider owns the rule; switch is the UI affordance. |

---

## 9. Future Improvements (not recommended, just opportunities)

- **Workspace presets per device** — sidebar state, default panel, density per role + per device.
- **Split panes** — for analytics dashboards, resize between list and detail.
- **Picture-in-Picture for live monitoring** — anchored corner live feed.
- **Multi-monitor focus indicators** — show which monitor has focus.
- **Per-role layout overrides** — teacher-specific bigger touch targets.

---

## 10. Recommended Enhancements

These are **optional** and **not implemented in this pass**. Each is justified below.

### LE-01: Adaptive sidebar — auto-collapse on narrow viewports

- **Problem:** At ~1024–1200px (laptop), the sidebar at 240px feels heavy.
- **Recommendation:** Auto-collapse when viewport drops below `lg`.
- **Benefits:** More content width for dashboards.
- **Trade-offs:** More CSS; counter-intuitive "where's my sidebar" for first-time users.
- **Estimated Impact:** Medium (UX).

### LE-02: Layout transitions via cross-fade

- **Problem:** Route changes feel abrupt.
- **Recommendation:** 100ms opacity fade on `<main>` content swap.
- **Benefits:** Polished feel; hides reflow.
- **Trade-offs:** Adds `LayoutTransition` wrapper component.
- **Estimated Impact:** Low (cosmetic).

### LE-03: Workspace density presets — compact / comfortable / spacious

- **Problem:** Teachers want to see lots of data; Students want large touch targets.
- **Recommendation:** Per-role density default; user-overridable in profile.
- **Benefits:** Better data density for teachers.
- **Trade-offs:** Density scale already in tokens but no consumer.
- **Estimated Impact:** Medium.

### LE-04: Multi-monitor side panel

- **Problem:** Teacher dashboard on 4K monitor wastes space.
- **Recommendation:** Move ContextPanel to a separate window via `window.open`.
- **Benefits:** Real estate for content.
- **Trade-offs:** Cross-window state complexity.
- **Estimated Impact:** Low (rare use case).

### LE-05: Toolbar overflow menu

- **Problem:** Toolbar with 5+ actions overflows on mobile.
- **Recommendation:** Overflow menu for >3 secondary actions.
- **Benefits:** Never-wraps toolbar.
- **Trade-offs:** Discoverability (users miss the menu).
- **Estimated Impact:** Low (until we hit density).

### LE-06: Better responsive navigation — three-tier disclosure

- **Problem:** Mobile users don't know which workspace they're in.
- **Recommendation:** Sticky workspace indicator at top of BottomNav.
- **Benefits:** Always-visible context.
- **Trade-offs:** Duplicate of profile menu.
- **Estimated Impact:** Low.

---

## 11. Validation Checklist

| Check | Status |
|---|---|
| ✓ Folder structure respected (`core/layout/{app-shell,header,sidebar,navigation,page-layout,context-panel,workspace-layout,hooks,utils}/` + new layout-level files) | ✅ |
| ✓ Existing functionality preserved (AppShell, Header, Sidebar, BottomNav, route guards) | ✅ |
| ✓ Backend compatibility maintained (no API/event/contract changes) | ✅ |
| ✓ Layout consistency maintained (one App Shell, one Header, one Sidebar, one BottomNav across all roles) | ✅ |
| ✓ Responsive behaviour implemented (xs/sm/md/lg/xl/2xl, mobile BottomNav replaces Sidebar) | ✅ |
| ✓ Accessibility implemented (SkipLink, ARIA landmarks, focus rings, keyboard) | ✅ |
| ✓ No duplicate layouts (one PageLayout, one WorkspaceLayout, one AppShell) | ✅ |
| ✓ No architectural violations (no API calls in layouts; layouts only compose design-system + nav) | ✅ |
| ✓ Existing TypeScript clean | ✅ |
| ✓ Documentation produced (`context.md`) | ✅ |

---

## 12. Sign-Off

The Layout Architecture is now production-ready. A new feature can ship with three lines:

```tsx
<RoleRouteGuard allow={['TEACHER']}>
  <WorkspaceLayout role="TEACHER" title="Dashboard">
    <PageLayout title="Today's Sessions" actions={<Button>Start</Button>}>
      {/* content */}
    </PageLayout>
  </WorkspaceLayout>
</RoleRouteGuard>
```

That's it. Header, Sidebar, BottomNav, and footer come for free.

`npm run typecheck` remains green.
