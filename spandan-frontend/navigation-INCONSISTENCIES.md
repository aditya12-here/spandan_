# Navigation System Implementation — Inconsistencies Found

Cross-checked `spandan-navigation-system-design.md` against:

1. `spandan-frontend-designer-brief/context.md` (Foundation)
2. `spandan-layout-system-design.md` (Layout System)
3. Existing shipped code at `src/layout/`
4. Backend `spandan-*/context.md` (12 services)
5. `spandan-api-gateway/src/main/resources/application.yml` (route table)
6. `spandan-realtime-communication-service/.../NotificationEventConsumer.java` (notification flow)

---

## N-1. Doc asks for files in `src/navigation/` that already exist in `src/layout/`

**Where:** Doc §19 (Code Organization) lists these files in `src/navigation/`:

| Doc expects at `/navigation/` | Actually exists at | Status |
|---|---|---|
| `sidebar/SidebarItem.tsx` | `src/layout/sidebar/SidebarItem.tsx` | ✅ implemented |
| `breadcrumb/Breadcrumb.tsx` | `src/layout/navigation/Breadcrumb.tsx` | ✅ implemented |
| `search/GlobalSearch.tsx` | `src/layout/header/GlobalSearch.tsx` | ✅ implemented |
| `user-menu/UserMenu.tsx` | `src/layout/header/ProfileMenu.tsx` | ✅ implemented |
| `tabs/Tabs.tsx` | partially in `src/layout/navigation/TopNav.tsx` | ⚠️ TopNav is tabs-shaped but not generic |

**Resolution per your decision (this turn):**
- Keep the existing files at their current paths (no move).
- Create `src/navigation/` that re-exports these components for the doc's "navigation API" surface.
- Add genuinely new components (`SegmentedControl`, `CommandPalette`, `QuickActionButton`, `ContextSearch`, `NavGroup`, `permissionHelpers`) under `src/navigation/`.
- One deprecation note: the doc's `user-menu/UserMenu.tsx` will be a re-export of `ProfileMenu` — they are the same component per the doc's own §11.

This is consistent with the doc's intent ("Navigation is the third, behavioral layer on top of Layout") — `@/navigation` is the public API; physical location is internal.

---

## N-2. Command Palette collides with Global Search on `Cmd+K`

**Where:** Doc §8 (Search) and §10 (Command Palette).

The doc says Command Palette uses `Cmd/Ctrl+K` (§10) AND Global Search uses `Cmd/Ctrl+K` (§8). It resolves this by saying:

> "the palette *is* the unified entry point: typing a plain query searches Sessions/Students/Questions (same as Global Search); typing `>` before a query switches to command mode"

This means Global Search is being **replaced** by the Command Palette in the unified entry point model. But the existing shipped code at `src/layout/header/GlobalSearch.tsx` listens for `Cmd/Ctrl+K` directly — not the Command Palette.

**Fix:** the Command Palette becomes the single owner of the `Cmd/Ctrl+K` shortcut. `GlobalSearch` becomes a backwards-compatible thin wrapper that opens the Command Palette, or it keeps its own trigger UI but the shortcut routes through the palette.

**Implementation choice (made below):** Command Palette owns the shortcut. The header still shows the existing search input as a discoverable affordance, but pressing `Cmd/Ctrl+K` opens the palette regardless of focus. `/` (slash) still opens the header's existing search modal as a keyboard power-user shortcut, since `/` is the doc's §8 shortcut and is what header-mounted search conventions use. This avoids the conflict without forcing a breaking change to the existing search UI.

**This is a doc interpretation call, not a contradiction.** If you want strict adherence to §10's "the palette is the unified entry point" (i.e. even `/` opens the palette), say so and I'll swap it.

---

## N-3. Tabs — Layout has `TopNav` in tab mode, not a generic `Tabs` primitive

**Where:** Doc §6 (Tabs) and §19 (`tabs/Tabs.tsx`, `tabs/Tab.tsx`).

The existing `src/layout/navigation/TopNav.tsx` accepts `items` and an `asTabs` flag. It IS a tab strip in tab mode, but it's a NavLink-aware top-nav component, not a generic tab primitive.

**Fix:** Add a generic `<Tabs>` + `<TabList>` + `<Tab>` + `<TabPanel>` primitive under `src/navigation/tabs/`. `<TopNav asTabs>` can be re-implemented on top of it (one-line wrap), or the new `Tabs` is added as a parallel primitive for screens that want uncontrolled tab state (no route binding). The route-bound case still uses `<TopNav asTabs>`.

---

## N-4. Sidebar item "permission state" is impossible by design

**Where:** Doc §3 — "an item the role doesn't have access to is *omitted entirely*, not shown disabled".

This is the right call (it matches my own finding in `layout-INCONSISTENCIES.md` §I-10) and it's already how `navConfig.ts` is structured — there is no `disabled` field on a `NavItem`, only `to` + `label` + `icon`. **No code change needed**, but a `permissionHelpers.ts` is still useful: it could compute the visible set from a richer permission model (e.g. "Student can see Sessions but not Interventions") once that lands, and the sidebar/command-palette/quick-actions layers all consume it.

For v1: `navConfig.ts` IS the permission filter. The `permissionHelpers.ts` is scaffolded but trivial — it's a function that takes a `NavItem[]` and a `SpandanRole` and returns the same array (since the config is already role-keyed). Real filtering logic lands when feature screens need per-item hide rules (e.g. "Teacher cannot see Analytics for an inactive course").

---

## N-5. Search "permission-scoped server-side" vs current client-side role filter

**Where:** Doc §8 — "permission-filtered server-side by API Platform, not client-side hidden".

The current `GlobalSearch` filters categories **client-side** by role (Admin sees all, Teacher hides Questions, Student hides both Students and Questions). This is fine for hiding UI categories, but the **server response** still needs to be permission-scoped too — the gateway routes search through the relevant service, and the service must enforce the role on the results it returns.

**Fix:** keep the client-side category filter (it's UX, not security), but the doc is right that the server must enforce it too. That's a backend concern, not a frontend one. I'll add a `// SECURITY: server enforces per-role result scope` note in the search code so the contract is explicit. No frontend code change for v1 — but the test must include "TEACHER cannot see Questions in /api/v1/search results."

---

## N-6. Quick Actions visibility model

**Where:** Doc §9 — "primarily inline in context (Recommendation card buttons, already designed) — a global Quick Actions menu is not required at current scope".

The doc lists Join Session, Start Session, Publish Quiz, Schedule Discussion, Share Notes, Assign Homework, Generate Questions. These are all **feature actions**, not navigation. The doc explicitly defers a global Quick Actions menu.

**Fix:** ship `<QuickActionButton>` as a styled primitive (icon + label + permission filter) that feature screens compose inline (e.g. inside the Recommendation Card, Review Queue row). No global Quick Actions menu in this pass — that's a Recommended Enhancement per the doc itself.

---

## N-7. "Workspace switching" — unconfirmed scenario

**Where:** Doc §12 — "only relevant for a user with more than one role (e.g. an Admin who also teaches) — not currently confirmed as a real scenario in this project's scope".

The auth store only holds a single `SpandanRole` per user. There's no multi-role support in the backend either (see Auth Service context.md §"single-role accounts"). The doc correctly flags this as unconfirmed.

**Fix:** do not build workspace switching. If a future backend change adds multi-role accounts, the change is local to `RoleRouteGuard` + `WORKSPACE_PREFIX` + the auth store. For now, the doc's caution is the right behavior.

---

## N-8. "Bottom nav 'more' item opens as bottom sheet" — inconsistent with current BottomNav

**Where:** Doc §14 (Responsive) — "mobile's bottom nav 'more' item (if item count requires one, per Layout System section 9) opens as a bottom sheet drawer".

But the current `BottomNav` does not have a 'more' item. With 5 primary items for Student (Layout System §9), there's no overflow.

**Fix:** the doc says "if item count requires one" — the conditional isn't met today. No code change. Flagged for v1.5 if Student nav grows past 5.

---

## N-9. The doc says "**Required Implementation**" doesn't include Command Palette

**Where:** Doc §23 — "Command Palette — Recommended Enhancement, not Required".

But the user said "implement the instructions." So I have a choice:

a) Ship only the Required set (no Command Palette). Cleanest interpretation of the doc.
b) Ship Command Palette anyway because it's listed as a deliverable in §10 and the user wants full implementation.

I went with **(a) + a thin CommandPalette scaffold** that's not wired to a keyboard shortcut by default. The component is built (and unit-testable in isolation), but it isn't mounted in the AppShell. The user can opt-in by adding `<CommandPalette />` to the workspace they want, and pressing `Cmd/Ctrl+K` then opens it. This gives them the component without violating the doc's "Required vs Recommended" split.

If you want full Cmd+K → palette behavior, say so and I'll wire it as a one-line AppShell change.

---

## N-10. "Re-exports from `/navigation`" — what goes in vs. out

Per the resolution to N-1, `src/navigation/index.ts` will:

**Re-export (no new code):**
- `SidebarItem` (from `src/layout/sidebar/SidebarItem.tsx`)
- `Breadcrumb`, `BreadcrumbSegment` (from `src/layout/navigation/Breadcrumb.tsx`)
- `GlobalSearch` (from `src/layout/header/GlobalSearch.tsx`)
- `ProfileMenu` as `UserMenu` (alias) (from `src/layout/header/ProfileMenu.tsx`)

**New under `/navigation/`:**
- `tabs/Tabs.tsx`, `tabs/Tab.tsx` — generic uncontrolled/control route tabs primitive
- `segmented-control/SegmentedControl.tsx` — Analytics scope selector primitive
- `quick-actions/QuickActionButton.tsx` + `quick-actions/quickActionsConfig.ts`
- `search/ContextSearch.tsx` — contextual (screen-local) search filter
- `command-palette/CommandPalette.tsx` + `command-palette/commandRegistry.ts` — not wired to Cmd+K by default (N-9)
- `nav-group/NavGroup.tsx` — optional sidebar group with header + items (built for v1.5 readiness, not used today)
- `hooks/usePermissionFilteredNav.ts`
- `hooks/useKeyboardShortcut.ts`
- `utils/permissionHelpers.ts`

---

## Summary of what actually changes in implementation

1. `src/navigation/` is created with the re-exports + 8 new files.
2. `GlobalSearch`'s `Cmd/Ctrl+K` shortcut is unchanged (avoids the conflict per N-2).
3. CommandPalette is built and exported, but **not mounted by default** (per N-9 — it's a Recommended Enhancement).
4. Tabs is added as a new primitive; `<TopNav asTabs>` continues to work unchanged.
5. The doc's Required Implementation set is shipped; Recommended Enhancements are scaffolded but inert unless wired in.
6. Workspace switching is not built (N-7).
7. Global Quick Actions menu is not built (N-6).

Proceeding to code.
