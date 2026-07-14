# Common UI Components Implementation — Inconsistencies Found

Cross-checked the Common UI design prompt against:

1. Existing shipped code at `src/components/` (8 base components: Button, Card, Input, Select, Modal, Badge, Avatar, Spinner)
2. `spandan-frontend-designer-brief/context.md` (Foundation doc, lines 31 + 329 — calls the folder `Shared Components` / `shared-components/`)
3. `spandan-frontend/src/foundation/tokens.css` + `tokens.ts` (Foundation design tokens)

---

## C-1. Doc asks for `Common Components` / common-ui; existing code is at `src/components/`

**Where:** Doc §"Code Organization" lists folders like Buttons, Cards, Dialogs, etc. Designer-brief calls it `Shared Components` / `shared-components/`. The code that's already shipped (from the Foundation pass) lives at `src/components/`.

**Conflict:** three different names for the same conceptual layer:
- Designer-brief: `Shared Components` / `shared-components/`
- Existing code: `src/components/`
- This doc: `Common Components` / `common-ui/`

**Resolution (recommended):**
- Treat `src/components/` as the **canonical** location — it's already there with 8 working components, already re-exported from a barrel, and used by every feature, layout, navigation, and auth file. Renaming it would break hundreds of imports.
- Add a **re-export barrel** at `src/common-ui/index.ts` so consumers can write `import { Button } from '@/common-ui'` if they want the doc's preferred name. The path is the public API; the physical location stays put.
- New components (Drawer, Tooltip, Toast, Skeleton, EmptyState, ErrorBanner, Pagination, Dialog) land in `src/components/<Name>/` and re-export from `@/common-ui`.

This is the same "re-export, no move" pattern I applied to the Navigation and Auth passes.

---

## C-2. Doc lists 17+ components; existing code covers 8 of them

Mapping the doc's responsibilities to existing code:

| Doc asks for | Existing? | Status |
|---|---|---|
| Button | ✅ `Button.tsx` | partial — missing `text` and `success` variants, missing icon-only variant |
| Card | ✅ `Card.tsx` | partial — no `MetricCard` / `InformationCard` / `SummaryCard` / `SelectableCard` sub-variants |
| Modal | ✅ `Modal.tsx` | ✅ covers sizes, scroll, header, footer, actions |
| Badge | ✅ `Badge.tsx` | ✅ covers status/count/role/feedback |
| Avatar | ✅ `Avatar.tsx` | partial — no group avatar, no status indicator |
| Loading Spinner | ✅ `Spinner.tsx` | partial — no fullscreen/overlay variants |
| Dialog | ❌ | **missing** |
| Drawer | ❌ | **missing** |
| Toast | ❌ | **missing** |
| Tooltip | ❌ | **missing** |
| Pagination | ❌ | **missing** |
| Skeleton | ❌ | **missing** |
| Empty State | ❌ | **missing** |
| Error Banner | ❌ | **missing** |
| Input | ✅ `Input.tsx` | not in the doc's responsibilities, but Foundation ships it |
| Select | ✅ `Select.tsx` | not in the doc's responsibilities, but Foundation ships it |

**Required Implementation per doc:** the 8 missing components plus the missing variants.

---

## C-3. Doc says Button variants include `success` and `text`; existing Button has neither

Existing `ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'`.

Doc §"BUTTONS" lists: `Primary, Secondary, Outline, Ghost, Text, Icon, Danger, Success, Loading, Disabled, Sizes, Icons, Grouping`.

**Resolution:** extend `ButtonVariant` to add `'text'` (alias for ghost but with no hover background — true text-only) and `'success'` (green confirmation). Keep `ghost` and `outline` as-is. `'icon'` is a SIZE-style variant for icon-only buttons — handled by a separate `iconOnly` prop instead, since it's orthogonal to color/intent.

`'text'` and `'success'` additions are **additive** — no existing call sites break.

---

## C-4. Doc says Cards need `MetricCard`, `InformationCard`, `SummaryCard`, `SelectableCard`

Existing `Card` is a single primitive. The doc wants four named variants.

**Resolution:** add **named compositions** on top of the existing Card primitive, not four new primitives. A `MetricCard` is `<Card><CardTitle>...</CardTitle><span class="text-h1">82%</span>...</Card>` — a recipe, not a new component class. This is the Foundation-doc "Component Inheritance" principle: no new visual language, just composition of the existing one.

This means the new "card variants" are **functional components** in `src/components/Card/variants/` that compose Card. They share Card's tokens, padding, hairline border, and a11y behavior.

---

## C-5. Doc's "Modal vs Dialog vs Drawer" distinction

**Doc says:**
- **Modal** — already in `Modal.tsx`. Sizes, scrolling, header, footer, actions.
- **Dialog** — Confirmation, Warning, Success, Delete, Session Expiry, Permission. So Dialogs are a *kind* of Modal with built-in icon + title + body + actions semantics.
- **Drawer** — side panels (left/right), temporary/persistent.

**Resolution:**
- `Dialog` = thin wrapper over `Modal` that adds the `icon` slot (success/warning/error/permission), preset `aria-describedby`, and an opinionated `variant` for tone. Internal — doesn't replace `Modal`, just composes it.
- `Drawer` = new component. Right/left, temporary (overlay) or persistent. Reuses Modal's dialog primitive for accessibility (focus trap, ESC, click-outside) but positions differently.

The existing `Modal` ships as-is. `Dialog` is a sugar layer on top.

---

## C-6. Doc says Tooltip should have "Rich Tooltip" support

**Doc §"TOOLTIP":** "Position, Trigger, Keyboard Behaviour, Accessibility, Delay, Rich Tooltip, Responsive Behaviour."

**Resolution:** ship a basic Tooltip first (single line of text, hover + focus, top/bottom/left/right). Rich tooltip is a Recommended Enhancement — the underlying primitive can support JSX content, but a content-API contract is enough for v1.

---

## C-7. Toast is "stackable, position-aware, action-supporting"

**Doc §"TOAST":** "Success, Error, Warning, Information, Loading, Position, Duration, Stacking, Actions, Accessibility, Animations."

**Resolution:** ship a `<ToastProvider>` (React Context) + `useToast()` hook + a `<ToastViewport>` (Sonner-style portal) + a `<Toast>` primitive. Variants map to Foundation's feedback tokens. Position is a viewport prop (top-right default — matches enterprise convention). Stack management is internal to the viewport.

This is the only Common Component that requires Context. The rest are pure.

---

## C-8. Empty State — invitations, not apologies

The Foundation context.md §"Empty states" says: "invitations, not apologies. ('Start your first session', not 'Nothing here yet.')"

**Resolution:** `<EmptyState>` with `title`, `description`, `action`, `icon`. Title uses an invitation verb. Description explains what the user can do. Action is an optional Button. Pure presentation — feature layer provides the copy and the action handler.

---

## C-9. Skeleton — multiple named variants

**Doc §"SKELETON":** "Card Skeleton, Table Skeleton, Chart Skeleton, List Skeleton, Profile Skeleton, Dashboard Skeleton."

**Resolution:** ship ONE `<Skeleton>` primitive (rectangular with shimmer) and named **compositions**: `CardSkeleton`, `ListSkeleton`, `ProfileSkeleton`, etc. that compose the primitive. Same pattern as Card variants.

Skeleton uses `aria-busy="true"` on its parent and `aria-hidden="true"` on the placeholder divs so screen readers ignore the visual placeholder.

---

## C-10. Pagination — page numbers vs infinite scroll

**Doc §"PAGINATION":** "Page Numbers, Previous, Next, First, Last, Infinite Scroll Support, Mobile Behaviour."

**Resolution:** ship **page-based pagination** (the doc's first 5 features). Infinite scroll is a Recommended Enhancement — it's a feature-layer concern (which screen scrolls, when to load more), not a common component. We expose a `<DataPagination>` that takes `page`, `pageSize`, `total`, `onPageChange` — feature layer can wrap it in an IntersectionObserver if it wants infinite scroll.

---

## C-11. ErrorBanner — variants per error type

**Doc §"ERROR BANNER":** "Network Error, Server Error, Permission Error, Authentication Error, Realtime Connection Error, Retry Actions, Dismiss."

**Resolution:** single `<ErrorBanner variant="...">` with a `variant` prop matching the doc's listed types. `Retry` and `Dismiss` are optional Button slots. `aria-live="assertive"` so screen readers announce it (per Foundation "realtime updates" guidance: assertive for errors only).

---

## C-12. Avatar Group + Status Indicator — explicitly listed but not in existing code

**Doc §"AVATAR":** "Group Avatar, Status Indicator, Fallback."

**Resolution:** ship `<AvatarGroup>` (stacked overlapping avatars) and `<AvatarBadge>` (small dot inside the avatar, for "online" / "live" / "muted" status). Fallback to initials is already in the existing `Avatar`.

---

## C-13. Performance — bundle size

The existing 8 components + Foundation already produce ~6.8KB gzipped CSS. Adding 9 more components will add roughly 3-4KB more (most of the bulk is utility classes, not component code). That's still well under any meaningful budget.

**The new `Toast` provider is the only one that adds runtime weight** (a context + portal). All others are pure render.

---

## C-14. "Common Components should never directly call backend APIs"

The doc is explicit and the existing 8 components already follow this rule (they take data as props, no `fetch` calls). All new components will follow the same contract. The hooks in `src/auth/hooks/` and elsewhere stay where they are — they're not Common Components.

---

## Summary of what actually changes in implementation

1. **8 new components** in `src/components/`: `Drawer`, `Tooltip`, `Toast`, `Skeleton`, `EmptyState`, `ErrorBanner`, `Pagination`, `Dialog` (composes Modal).
2. **2 new Avatar features**: `AvatarGroup`, `AvatarBadge`.
3. **Button extensions**: add `'text'` and `'success'` variants; add `iconOnly` prop.
4. **Card compositions**: `MetricCard`, `InformationCard`, `SummaryCard`, `SelectableCard` as compositions.
5. **Re-export barrel** at `src/common-ui/index.ts` exposing the doc's preferred public API.
6. **CommonUiShowcase** route at `/common-ui` exercising every component against the Foundation design system.
7. **No breaking changes** — every existing import path continues to work.

Proceeding.
