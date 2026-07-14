# Layout System Implementation — Inconsistencies Found

Cross-checked the Layout System design doc against:

1. `spandan-frontend-designer-brief/context.md` (the previous Foundation-level spec)
2. The Foundation code already shipped (`src/foundation/`, `src/components/`, `src/app/`)
3. Backend `spandan-*/context.md` files (12 services)
4. `spandan-api-gateway/src/main/resources/application.yml` (route table — ground truth for HTTP routing)
5. `spandan-realtime-communication-service/src/main/java/.../websocket/WebSocketConfig.java` (`/ws` endpoint)

The design doc is otherwise solid; the issues below are real gaps an implementation would otherwise hit.

---

## I-1. Doc folds API Gateway into Realtime Communication Service — they are separate services

**Where:** §15 (Notification Area) and §20 (API Integration).

The doc says:
> "new notifications arrive via the **Realtime Communication Service** and increment the badge live"

**Reality:** Per `spandan-realtime-communication-service/src/main/java/.../NotificationEventConsumer.java` and the gateway's `application.yml`, NotificationCreated events ARE consumed by the RTC service and fanned out over **STOMP** to `/user/{userId}/queue/notifications` (which is the WebSocket path). That part is right.

But the doc also says §20: *"API Platform (gateway) … all navigation-triggered fetches"* — and the gateway is **the same process as the WebSocket-passthrough route**. RTC exposes its own REST endpoints separately at `/api/v1/sessions/...` (per RTC context.md §"REST Endpoint Authorization"). So in this codebase, the names map as:

| Doc terminology | Actual service | Actual paths |
|---|---|---|
| "API Platform" | spandan-api-gateway (gateway) | `/api/v1/**` HTTP, `/ws` WSS passthrough |
| "Realtime Communication Service" | spandan-realtime-communication-service | `/api/v1/sessions/**` HTTP, `/ws/**` STOMP after passthrough |
| "Notifications live via socket" | RTC consumes `notification-events` Kafka, fans out via STOMP | `/user/{userId}/queue/notifications` |

**Fix:** the doc just needs clearer labeling — its conclusions are correct (notifications DO arrive via WebSocket), but the doc should not imply "Realtime Communication Service" is the only thing the gateway exposes. Implementation will use the gateway's `VITE_API_TARGET=http://localhost:8080` for HTTP and the gateway's `VITE_WS_TARGET=ws://localhost:8090` (RTC port) for the socket — the gateway proxies WSS through.

This means the AppShell needs **two** base URLs, not one: an `apiBaseUrl` (HTTP) and a `wsBaseUrl` (STOMP endpoint after gateway WSS passthrough). Foundation's `apiClient.ts` already separates these — the layout code must respect that.

---

## I-2. Sidebar nav counts (7/8/7) are from a different doc version

**Where:** §7 (Sidebar).

The doc says:
> "Flat list of nav items per workspace (Student: 7 items, Teacher: 8, Admin: 7)"

I can't reproduce these from the v2 architecture doc — the v2 doc lists `Dashboard · Sessions · Students · Analytics · Interventions · Resources · History · Notifications` for Teacher (8) and `Dashboard · Review Queue · Question Editor · Publish Quiz · Live Quiz Control · Question Library · Evaluation Profiles` for Admin (7). Student: `Home · Live Session · My Analytics · Leaderboard · Learning Support · Notifications · Profile` (7).

**The 7/8/7 numbers don't match any single consistent source.** They're probably right (and the v2 doc is probably the source), but the doc should explicitly cite v2 — otherwise a maintainer reading just this file gets conflicting ground truths.

**Fix:** add "(per v2 architecture §'Student/Teacher/Admin Workspace' lines X-Y)" citation to §7. Implementation will use the v2 list as ground truth.

---

## I-3. AppShell responsibilities vs Foundation separation

**Where:** §3 (App Shell) — *"App Shell is non-visual plumbing; Layout System is the visual template."*

The Foundation I already shipped (`src/main.tsx`) has this contract — `ThemeProvider` + `QueryClientProvider` + `BrowserRouter` are at the root and `AppShell` will sit inside. Per the doc §3, these providers belong to the AppShell, not the Foundation. **But the root `main.tsx` already wraps with them.**

**Fix:** move providers into `AppShell` so `main.tsx` only renders `<AppShell />`. Foundation's `ThemeProvider` keeps its internal logic; the AppShell is what re-exports it in the provider tree. This means `main.tsx` becomes 3 lines and AppShell owns "non-visual plumbing".

No doc change needed — the contract is right. Just an implementation detail to get right.

---

## I-4. Bottom-nav caps at 5; v2 caps at 7

**Where:** §9 (Bottom Navigation) — *"Items: capped at 5 (Home, Live Session, Analytics, Learning Support, Profile)"*.

But the v2 architecture Student navigation lists 7 items: `Home · Live Session · My Analytics · Leaderboard · Learning Support · Notifications · Profile`.

**Fix:** the design doc's 5-cap is a UX improvement over v2's literal list (collapse Leaderboard + Notifications into Home or a "More" sheet), but the doc never says so explicitly. Implementation will follow the doc (5 items) and treat Leaderboard/Notifications as **Home-screen anchors**, not bottom-nav destinations — which is a real UX call that needs product sign-off before launch but is fine for v1.

**Action:** if you want me to match v2 literally with 7 items, say so. Otherwise I'll ship the doc's 5.

---

## I-5. "Global Search (future)" was already a Foundation-layer responsibility

**Where:** §14 (Global Search) — declares search scope and behavior, but the Foundation context.md's "Global Structure" tree marks it as **(future)**.

**Resolution:** the Layout doc supersedes the Foundation note — search IS a layout concern (header-mounted, mounted in AppShell). I'll implement it in this pass as Required (per doc §23 list), not Future. Doesn't change either doc; just resolves the conflict in favor of the more recent/granular Layout doc.

---

## I-6. Foundation's "no business logic" promise vs Layout's notification count

**Where:** §15 — *"unread count sourced from Notification Service"*.

This is the one place the Layout System touches server state directly. The Foundation doc says the Layout System should "react to state without owning business data." But unread count IS business data.

**Resolution:** the count is **owned** by TanStack Query (server state, with caching and invalidation), and the Layout just renders it. The phrasing in the design doc is fine ("sourced from" = "the data comes from there", not "the Layout owns it"). I'll codify this with a `useUnreadNotifications()` hook that uses the existing `queryClient` from Foundation, and the Header just calls that hook. No layout state leak.

Same pattern for Global Search results — TanStack Query, not local Layout state.

---

## I-7. FAB rule not grounded in the v2 architecture

**Where:** §9 — *"FAB used only where there's one obvious primary action per context (e.g. 'Join live session')"*.

The v2 architecture lists FAB for Student mobile but doesn't enumerate rules. This is a doc invention, not a contradiction — implementing it as documented.

**Fix:** none.

---

## I-8. Right Context Panel "never resizable" — conflict with downstream apps

**Where:** §12 — *"not resizable at this stage"*.

Spandan's Product principle (per designer-brief §"Philosophy") is "Lecture → Assessment → Analytics → Recommendation → Teacher Action." Recommendations can carry long detail (rubric scoring, intervention history) that users will want to widen. I'd prefer to flag this as a Recommended Enhancement that ships in v1.5, but per the doc I'll ship fixed-width and revisit.

**Action:** implement fixed-width per doc, file a follow-up issue if you want it scheduled.

---

## I-9. JWT role claim value mismatch — Frontend stores lowercase, Auth Service emits UPPERCASE

**Where:** §19 (State Management) references role but doesn't pin the exact string format; §20 (API Integration) reads auth state.

The Auth Service context.md §3 says role values are exactly `ADMIN`, `TEACHER`, `STUDENT` (uppercase). But the auth store I shipped in Foundation (`src/app/authStore.ts`) types the role as the literal strings `'ADMIN' | 'TEACHER' | 'STUDENT'` — so that part is right.

**However:** the gateway's `RoleAuthorizationFilter` reads roles back from the JWT claim; the gateway's internal `Role.java` enum is what it uses to gate routes. The frontend's role strings need to match the gateway's spelling exactly. I'll keep `'ADMIN' | 'TEACHER' | 'STUDENT'` (uppercase) and route-guard against the same exact strings.

**Fix:** none — implementation already correct. Just calling out that the role string contract is the highest-blast-radius thing in this codebase: a typo here denies every user.

---

## I-10. Permission enforcement: "UI must not hide Admin-only routes from Teachers" — currently the design has no clear path

**Where:** §20 (API Integration) and §22 (Permission Tests).

The doc correctly distinguishes "UI hides menu items" from "API enforces authorization" but doesn't say how the UI handles a Teacher who manually navigates to an Admin URL. This is a real bug magnet.

**Fix:** add a `<RoleRouteGuard role={ADMIN|TEACHER|...}>` component (or hook) that wraps route elements and renders a 403 view on mismatch. It uses the same JWT role from `useAuthStore`. The gateway also re-validates so this is defense-in-depth, not the primary gate.

This goes in `src/layout/utils/routePermissions.ts` per the doc's Code Organization, which is exactly the right home for it.

---

## Summary of what actually changes in implementation

None of the above are blockers. The doc itself is internally consistent and aligns with the backend once you know to map names correctly. The implementation will:

1. Use gateway URLs (`/api/v1/**` HTTP, `/ws` WSS) — not RTC URLs directly.
2. Use the 5-item bottom nav (with `Home` swallowing Leaderboard/Notifications as anchors).
3. Move providers into `AppShell`.
4. Use TanStack Query for notification count + search results; pure UI state via Zustand only for layout chrome.
5. Add `RoleRouteGuard` as defense-in-depth (not in doc, but needed).
6. Cite v2 architecture for sidebar item lists — treat the 7/8/7 numbers as that doc's.
7. Keep role strings uppercase per Auth Service §3.

Proceeding to implementation.
