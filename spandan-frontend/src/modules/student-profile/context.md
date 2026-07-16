# Spandan Frontend — Student Profile Module (Context)

> Phase 1 deliverable — existing frontend analysis, registry analysis,
> gap analysis, backend compatibility, engineering decisions, files to
> create, files to modify, dependencies, risks, future enhancements.

---

## 1. Existing Frontend Analysis

### 1.1 Student Profile page — current state

| File | Lines | Purpose |
|---|---|---|
| `src/modules/student/pages/Profile.tsx` | 17 | Placeholder `<Card>` — "Profile editor will render here." |
| `src/core/routing/registry/routeRegistry.ts` (line 27) | 1 | Lazy import `@/modules/student/pages/Profile` → `StudentProfile` |

The profile page at `/student/profile` is a **17-line placeholder** — no data fetching, no profile display, no editing.

### 1.2 Existing profile API

| File | Purpose | Status |
|---|---|---|
| `modules/authentication/api/queries.ts` | `useProfile()` — calls `GET /api/v1/auth/me` | ✅ Production-ready |
| `modules/authentication/api/authService.ts` | `authService.me(signal)` | ✅ Production-ready |
| `modules/authentication/endpoints.ts` | `AUTH_ENDPOINTS.me = '/api/v1/auth/me'` | ✅ Exists |

**`useProfile()`** (from `modules/authentication/api/queries.ts`):
```ts
export function useProfile(options?: { enabled?: boolean }) {
  const userId = useAuthStore((s) => s.user?.userId);
  return useQuery({
    queryKey: ['auth', 'profile', userId],
    queryFn: ({ signal }) => authService.me(signal),
    enabled: (options?.enabled ?? true) && !!userId,
    staleTime: 5 * 60 * 1000,
  });
}
```

Returns **`AuthUserDto`** (from `modules/authentication/types.ts`):
```ts
interface AuthUserDto {
  id: string;
  fullName: string;
  email: string;
  role: string;
  lastLoginAt?: string;   // I use '?' here but it's present when logged in from AuthResponse
}
```

### 1.3 Auth service endpoints (complete inventory)

| Endpoint | Method | Exists? | Frontend hook |
|---|---|---|---|
| `/api/v1/auth/login` | POST | ✅ | `useLoginMutation` |
| `/api/v1/auth/logout` | POST | ✅ | `useLogoutMutation` |
| `/api/v1/auth/refresh` | POST | ✅ | `refreshScheduler` |
| `/api/v1/auth/me` | GET | ✅ | `useProfile` |
| `/api/v1/auth/me` | PUT/PATCH | ❌ **MISSING** | No profile update capability |
| `/api/v1/auth/password` | PUT/PATCH | ❌ **MISSING** | No password change capability |
| `/api/v1/auth/avatar` | POST/PUT | ❌ **MISSING** | No avatar upload capability |
| `/api/v1/auth/preferences` | GET/PUT | ❌ **MISSING** | No preferences capability |

**Only 4 of 8+ endpoints exist.** The frontend has zero profile-editing, no password change, no avatar upload, and no preferences functionality because the backend does not expose these endpoints.

### 1.4 Two User type definitions (unreconciled)

| Location | Type | Key fields | Used by |
|---|---|---|---|
| `modules/authentication/types.ts` | `AuthUserDto` | `id, fullName, email, role, lastLoginAt?` | API response (live) |
| `core/state/stores/authStore.ts` | `AuthUser` | `userId, email, fullName, role, accessTokenExpiresAt, refreshTokenExpiresAt` | Zustand store (runtime) |
| `core/types/auth/user.ts` | `AuthUser` | `id, email, name, role, avatarUrl?, isActive` | Aspirational (unused) |
| `core/types/auth/user.ts` | `UserProfile` | extends `AuthUser` + `preferences: UserPreferences` | Aspirational (unused) |
| `core/types/auth/user.ts` | `UserPreferences` | `theme, notifications, language, timezone` | Aspirational (unused) |

The `core/types/auth/user.ts` types (`AuthUser` with `avatarUrl`, `UserProfile` with `UserPreferences`) exist in the type system but are **not connected to any API hook or store**. They appear to be forward-looking type definitions planned for when the backend adds these endpoints.

### 1.5 Change password validation schema (exists, unused)

From `common/validation/schemas/auth.ts`:
```ts
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, getMessage('password.required')),
  newPassword: passwordSchema,
}).refine(
  (data) => data.currentPassword !== data.newPassword,
  { message: getMessage('password.sameAsCurrent'), path: ['newPassword'] },
);
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
```

The `passwordSchema` constraints: 8-100 chars, must contain at least one letter and one number.

**What's missing:** No backend endpoint, no service method, no mutation hook, no UI — only the validation schema.

### 1.6 Existing design system components available

| Component | Import path | Use in profile |
|---|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody`, `CardFooter` | `@/core/design-system/components/Card` | Profile info sections |
| `Avatar` (initials fallback, color-hash) | `@/core/design-system/components/Avatar` | Profile picture (no src yet) |
| `AvatarBadge` | `@/core/design-system/components/Avatar/extras` | Status indicator (future) |
| `Button` (7 variants, 3 sizes, loading state) | `@/core/design-system/components/Button` | Actions |
| `Input` | `@/core/design-system/components/Input` | Form fields (future) |
| `Spinner` (4 sizes, `role="status"`) | `@/core/design-system/components/Spinner` | Loading state |
| `Skeleton`, `CardSkeleton`, `ListSkeleton` | `@/core/design-system/components/Skeleton` | Loading skeleton |
| `Badge` | `@/core/design-system/components/Badge` | Role badge |
| `EmptyState` | `@/core/design-system/components/EmptyState` | Empty/error state |
| `ErrorBanner` | `@/core/design-system/components/ErrorBanner` | Error state |
| `Tabs` | `@/core/design-system/components/Tabs` | Section tabs (info, account, preferences) |
| `PasswordField` | `@/modules/authentication/components/PasswordField` | Password change (future) |
| `Divider` | `@/core/design-system/components/Divider` | Section separation |

### 1.7 Avatar component behavior

The `Avatar` component from `core/design-system/components/Avatar`:
- `name: string` — used for initials and deterministic background color
- `src?: string` — image URL; falls back to initials when absent
- `size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'`
- Background color derived from name hash into an 8-color chart palette
- Has `aria-label={name}` and `title={name}`

Currently, **no `src` prop is available** because the backend `UserProfileResponse` DTO has no `avatarUrl` field. The Avatar will render with initials only.

---

## 2. Registry Analysis

### 2.1 Module Registry (§4 — Student Routes)

| Path | Page Component | Status |
|---|---|---|
| `/student/profile` | `modules/student/pages/Profile` | Active (placeholder) |

**Drift:** The module registry does not yet list a `student-profile` module — it still points to `modules/student/pages/Profile.tsx`. Phase 2 will add `student-profile` to the module inventory.

### 2.2 API Registry (§2 — REST Endpoint Registry)

Auth Service (port 8081) is registered. Only 4 endpoints exist; profile editing, password change, avatar upload, and preferences are absent.

| Method | Path | Exists? | Frontend Hook |
|---|---|---|---|
| GET | `/api/v1/auth/me` | ✅ | `useProfile()` |
| PATCH/PUT | `/api/v1/auth/me` | ❌ | Blocked — no endpoint |
| PUT | `/api/v1/auth/password` | ❌ | Blocked — no endpoint |
| POST | `/api/v1/auth/avatar` | ❌ | Blocked — no endpoint |
| GET/PUT | `/api/v1/auth/preferences` | ❌ | Blocked — no endpoint |

### 2.3 Route Registry

Route is fully wired at `/student/profile` with lazy import from `@/modules/student/pages/Profile`. Guards: `[{ maintenance }, { auth }, { session }, { role, allow: ['STUDENT'] }]`. Icon: `Settings`.

### 2.4 Navigation Registry

Profile is already in the `student-account` nav group alongside Notifications:
```ts
{ id: 'student-account', title: 'Account', items: [notifications, profile] }
```

No navigation changes needed.

---

## 3. Gap Analysis

### 3.1 Current vs Required

| Dimension | Current | Required |
|---|---|---|
| Profile page | 17-line placeholder | Read-only profile view with display of backend data |
| Profile data | No fetch | Display `useProfile()` data (name, email, role, lastLoginAt) |
| Profile editing | No API | **BLOCKED** — no backend PUT/PATCH endpoint |
| Avatar display | No avatar URL | Display initials-only (backend has no `avatarUrl` field) |
| Avatar editing | No API | **BLOCKED** — no backend upload endpoint |
| Password change | No API | **BLOCKED** — no backend endpoint |
| Preferences | No API | **BLOCKED** — no backend endpoint |
| Session info | No API | Login sessions not tracked by backend |
| Loading state | None | Skeleton for profile fetch |
| Error state | None | ErrorBanner with retry |
| Empty state | None | EmptyState if profile fetch returns null (edge case) |

### 3.2 What already exists (no work needed)

| Asset | Status |
|---|---|
| `useProfile()` query hook | ✅ Production-ready |
| `authService.me()` API method | ✅ Production-ready |
| `AUTH_ENDPOINTS.me` | ✅ Exists |
| `AuthUserDto` type | ✅ Exists |
| Route `/student/profile` | ✅ Active |
| Nav item in "Account" group | ✅ Active |
| `Avatar` component (initials fallback) | ✅ Production-ready |
| `PasswordField` component | ✅ Production-ready |
| `changePasswordSchema` (Zod) | ✅ Exists but no backend |
| Design system components (Card, Button, Badge, etc.) | ✅ Production-ready |

### 3.3 What is blocked by missing backend endpoints

| Feature | Backend Required | Status |
|---|---|---|
| Edit name/email/phone/bio | `PUT/PATCH /api/v1/auth/me` | ❌ Not implemented |
| Change password | `PUT /api/v1/auth/password` | ❌ Not implemented |
| Upload profile picture | `POST /api/v1/auth/avatar` | ❌ Not implemented |
| View/manage preferences | `GET/PUT /api/v1/auth/preferences` | ❌ Not implemented |
| Theme preference persistence | Backend preferences endpoint | ❌ Not implemented |
| Language preference persistence | Backend preferences endpoint | ❌ Not implemented |
| Notification preference management | Backend preferences endpoint | ❌ Not implemented |
| Session management/logout-others | Session tracking endpoint | ❌ Not implemented |

### 3.4 What the module CAN deliver (Phase 2)

| Feature | Approach | Why it works |
|---|---|---|
| Profile overview card | Display `useProfile()` data (name, email, role) | Backend returns this via GET /me |
| Account information section | Show email, role, last login timestamp | All available from `AuthUserDto` |
| Profile picture placeholder | `Avatar` component with initials | Backend has no `avatarUrl` — Avatar fallback works |
| Loading state | `Skeleton` cards while `useProfile` loads | Standard pattern |
| Error state | `ErrorBanner` with retry | Standard pattern |
| Empty state | `EmptyState` if no profile data | Edge case guard |
| Section tabs | Info / Account / Preferences tabs | Info and Account have content; Preferences shows "coming soon" |
| Responsive layout | Single-column card layout on all breakpoints | Workspace layout already responsive |

### 3.5 Verdict

**The backend does not yet support profile editing, password change, avatar upload, or preferences.** Phase 2 will create a read-only profile module that displays available data from `GET /api/v1/auth/me` with proper loading/error/empty states and placeholder sections for future editing capabilities. The architecture is designed to accommodate these features when the corresponding backend endpoints are added.

---

## 4. Backend Compatibility Analysis

### 4.1 Available endpoints

| Method | Path | Frontend hook | What it returns |
|---|---|---|---|
| GET | `/api/v1/auth/me` | `useProfile()` | `AuthUserDto` — id, fullName, email, role, lastLoginAt? |

### 4.2 Missing endpoints (future)

| Method | Path | Purpose | Required for |
|---|---|---|---|
| PUT/PATCH | `/api/v1/auth/me` | Update profile fields | Edit name, email, bio, phone |
| PUT | `/api/v1/auth/password` | Change password | Password change form |
| POST | `/api/v1/auth/avatar` | Upload avatar image | Profile picture |
| GET | `/api/v1/auth/preferences` | Read user preferences | Preferences display |
| PUT | `/api/v1/auth/preferences` | Update user preferences | Preferences editing |

### 4.3 Backend compatibility verdict

**Partially compatible.** The existing `GET /api/v1/auth/me` endpoint provides basic profile data that can be displayed. All editing features are blocked by missing backend endpoints. The module will implement read-only display with architecturally-ready placeholders for future editing.

---

## 5. Engineering Decisions

### 5.1 Module location — `src/modules/student-profile/`

**Decision:** New feature module at `src/modules/student-profile/`, peer to `student-home/`, `student-notifications/`, `student-live-session/`.

| Alternative | Considered | Rejected because |
|---|---|---|
| Replace `src/modules/student/pages/Profile.tsx` in-place | considered | Inconsistent with other feature modules (student-home, student-notifications all have dedicated modules) |
| Keep in `src/modules/student/pages/` | considered | Profile has distinct UI (tabs, forms, avatar) that warrants its own module boundary |

The route registry's lazy import for `StudentProfile` will change from `@/modules/student/pages/Profile` to `@/modules/student-profile/StudentProfile`.

### 5.2 Reuse `useProfile()` from auth module

**Decision:** The profile page reuses `useProfile()` from `@/modules/authentication/api/queries.ts`. No new API hooks or queries are created.

| Alternative | Considered | Rejected because |
|---|---|---|
| Wrap `useProfile()` in a student-specific hook | considered | Adds an unnecessary indirection layer; the auth module already owns this hook |
| Create a new profile service in this module | considered | Would duplicate functionality |

**Why:** `useProfile()` is production-ready, returns the correct data, and is already used by the application. Creating wrappers adds no value.

### 5.3 Page structure — tabbed card layout

**Decision:** The profile page uses a tabbed card layout with sections:

```
StudentProfile (page)
├── PageHeader (title "Profile" + role badge)
├── Avatar section (centered card with Avatar + name)
├── Section tabs (Info | Account | Preferences)
├── TabPanel: Info
│   ├── Full Name (read-only display)
│   ├── Email (read-only display)
│   └── Role (badge)
├── TabPanel: Account
│   ├── Member Since (formatted date)
│   ├── Last Login (relative time)
│   ├── Password (disabled "Change Password" action)
│   └── Session Info (placeholder)
├── TabPanel: Preferences
│   └── EmptyState "Preferences coming soon" (with disabled toggles)
├── Loading state → Skeleton cards
├── Error state → ErrorBanner with retry
└── Empty state → EmptyState
```

### 5.4 Read-only display for backend-limited fields

**Decision:** Fields backed by the current API (`fullName`, `email`, `role`, `lastLoginAt`) are displayed as read-only text. Fields without backend support (avatar URL, editable name, password change, preferences) show:
- A disabled/placeholder UI state
- A tooltip or helper text: "Coming in a future update"

Per the prompt: "Display backend-authoritative profile data" and "Allow editing only of fields permitted by backend." Since the backend permits zero fields for editing, everything is read-only.

### 5.5 Profile picture — initials-only

**Decision:** Use the existing `Avatar` component with the `name` prop only (no `src`). The component's built-in initials fallback will render a deterministic colored circle with the user's initials.

| Alternative | Considered | Rejected because |
|---|---|---|
| Build an avatar upload UI | rejected | No backend endpoint — "Never infer or fabricate profile information" |
| Show a generic icon | rejected | `Avatar` with initials is more personal and matches the header pattern |
| Add a "Change Photo" button that does nothing | rejected | Confusing UX — better to show no button than a broken one |

**Why:** The `Avatar` component already handles the missing-URL case gracefully. When the backend adds avatar support (a `src` URL from `GET /me`), the component will render images automatically.

### 5.6 Change password — disabled placeholder

**Decision:** The Account tab shows a "Change Password" section with a descriptive disabled message:
- "Password management is not available yet. You will be able to change your password here in a future update."

The existing `PasswordField` component and `changePasswordSchema` are available for immediate use when the backend endpoint is added.

### 5.7 Preferences — disabled placeholder

**Decision:** The Preferences tab shows an `EmptyState` with a message:
- "Preferences and settings are not available yet. You will be able to customize your experience here in a future update."

The aspirational `UserPreferences` type from `core/types/auth/user.ts` documents the planned shape. When the backend preferences endpoint is added, this tab will be implemented.

### 5.8 No new Zustand stores

**Decision:** All profile state lives in:
- TanStack Query cache (via `useProfile()`)
- React `useState` (for tab selection, UI state)

No Zustand store for profile data.

### 5.9 No new core types

**Decision:** The profile page uses:
- `AuthUserDto` from `@/modules/authentication/types` for profile data
- No new shared types — all types already exist

### 5.10 Zero new npm dependencies

**Decision:** All components use existing design system primitives and existing auth API hooks. No new npm packages.

### 5.11 Responsive layout — inherited workspace layout

**Decision:** The profile page renders inside the existing `StudentWorkspace` layout. Within the page content area, the layout is single-column (cards stack vertically) on all breakpoints. No custom responsive breakpoints needed.

### 5.12 Accessibility — WCAG AA

**Decision:**
- Tab panel uses `role="tablist"`, `role="tab"` (with `aria-selected`), and `role="tabpanel"` (with `aria-labelledby`)
- Avatar has `aria-label` and `role="img"`
- Read-only fields use `aria-readonly="true"` on their containers
- Error states use `role="alert"`
- Loading states use `aria-busy="true"` on section containers
- Disabled placeholders include `aria-disabled="true"` descriptions
- All form elements (future) will follow standard WCAG AA patterns

### 5.13 Form strategy — not applicable (Phase 2)

**Decision:** No form library is needed in Phase 2 because no editing is available. When the backend adds editing endpoints, the recommended approach is:

| Concern | Recommendation | Why |
|---|---|---|
| Form state | React Hook Form | Standardized form state management; aligns with codebase patterns |
| Validation | Zod (existing) | Schemas already exist in `common/validation/schemas/auth.ts` |
| Integration | RHF Zod resolver | Connects Zod schemas to RHF |

### 5.14 Optimistic vs pessimistic updates — not applicable (Phase 2)

**Decision:** No mutations exist in Phase 2 because no editing is available. When backend endpoints are added:

| Mutation | Recommended strategy | Why |
|---|---|---|
| Update profile | Pessimistic (invalidate `queryKeys.auth.profile`) | Profile data is infrequently changed; cache invalidation is sufficient |
| Change password | Pessimistic (force re-login) | Security requirement — user should re-authenticate |
| Update preferences | Optimistic (update cache + invalidate) | Preferences are low-risk and benefit from instant UI feedback |

---

## 6. Files to Create

| Path | Purpose | Lines (est) |
|---|---|---|
| `src/modules/student-profile/context.md` | This file | 200+ |
| `src/modules/student-profile/index.ts` | Barrel | 10 |
| `src/modules/student-profile/StudentProfile.tsx` | Page composition | 150 |
| `src/modules/student-profile/components/ProfileHeader.tsx` | Avatar + name + role badge | 40 |
| `src/modules/student-profile/components/ProfileInfoTab.tsx` | Info panel (name, email, role) | 50 |
| `src/modules/student-profile/components/ProfileAccountTab.tsx` | Account panel (dates, password placeholder) | 60 |
| `src/modules/student-profile/components/ProfilePreferencesTab.tsx` | Preferences placeholder | 30 |
| `src/modules/student-profile/components/ProfileSkeleton.tsx` | Loading skeleton | 35 |
| `src/modules/student-profile/components/ProfileErrorState.tsx` | Error state with retry | 30 |
| `src/modules/student-profile/utils/relativeTime.ts` | Relative time formatting | 20 |
| `src/modules/student-profile/__tests__/StudentProfile.test.tsx` | Page render + tab tests | 80 |
| `src/modules/student-profile/__tests__/ProfileInfoTab.test.tsx` | Info display tests | 40 |
| `src/modules/student-profile/__tests__/ProfileAccountTab.test.tsx` | Account section tests | 40 |

### Files to modify

| Path | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` (line 27) | Change lazy import: `@/modules/student/pages/Profile` → `@/modules/student-profile/StudentProfile` |
| `docs/constitution/06-module-registry.md` | Add `student-profile` to module inventory |
| `docs/constitution/07-api-registry.md` | Document missing endpoints (profile update, password change, avatar, preferences) |

### Files to create at the end (per BARREL FILE RULE)

| Path | Action |
|---|---|
| `src/modules/student-profile/index.ts` | Barrel — export page + components |

The barrel is **created last** after every implementation file is in place.

---

## 7. Dependencies

**Zero new npm dependencies.** All needed packages are already in `package.json`:

```json
"react": "^18.3.1",
"react-dom": "^18.3.1",
"react-router-dom": "^6.27.0",
"@tanstack/react-query": "^5.59.0",
"lucide-react": "^0.453.0",
"tailwindcss": "^4.0.0"
```

All design system components are from `@/core/design-system/components/`. All API hooks are from `@/modules/authentication/api`.

---

## 8. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| Backend adds profile editing but the frontend has no mutation | Architecture is ready — `authService` and `endpoints.ts` can be extended; `useProfile()` already exists | Low |
| `core/types/auth/user.ts` (`UserProfile`, `UserPreferences`) are aspirational — may not match actual backend DTO | Treat as guidance only; actual implementation uses `AuthUserDto` from live API | Low |
| Backend `AuthUserDto` changes shape | TypeScript strict mode catches at compile time | Low |
| User navigates to profile with slow network | Skeleton loading per section; no page-level spinner | Low |
| Route registry import change fails | Single import in `routeRegistry.ts`; verified at build time | Low |
| Profile shows stale data | `useProfile` staleTime is 5 minutes; acceptable for infrequently changed data | Low |
| Two `useProfile` hooks exist (`hooks/useProfile.ts` and `api/queries.ts`) | Import from `@/modules/authentication/api` (the new one); both return the same data | Low |
| Module registry and source differ (Profile still listed as `modules/student/pages/Profile`) | Drift notice will be recorded; registry updated in Phase 2 | Low |

---

## 9. Future Enhancements

> Recommendations only. **Do NOT implement in Phase 2.**

### RE-SP-1 — Profile editing form

When backend adds `PUT/PATCH /api/v1/auth/me`, implement editable fields:
- Form with React Hook Form + Zod schemas
- Editable: full name, phone, bio
- Read-only: email (backend-dependent)
- Pessimistic mutation with success toast

### RE-SP-2 — Avatar upload

When backend adds `POST /api/v1/auth/avatar`:
- Click-to-upload with file picker (accept: image/*)
- Client-side preview before upload
- Cropping/resizing via `Canvas` API (or third-party)
- Loading state during upload
- Optimistic update of `AuthUserDto` cache

### RE-SP-3 — Change password

When backend adds `PUT /api/v1/auth/password`:
- Form with `currentPassword`, `newPassword`, `confirmPassword`
- Zod validation via `changePasswordSchema`
- `PasswordField` component (already exists)
- Pessimistic mutation with force re-login on success
- "Password changed" toast notification

### RE-SP-4 — User preferences

When backend adds `GET/PUT /api/v1/auth/preferences`:
- Toggle cards for each preference (theme, language, notifications, timezone)
- Optimistic updates with undo
- Preferences persisted to backend (not localStorage)
- Using `core/types/auth/user.ts` `UserPreferences` type as reference

### RE-SP-5 — Session management

When backend adds session tracking endpoints:
- "Active sessions" list (device, browser, last active)
- "Logout from all other devices" action
- Session timeline for security audit

### RE-SP-6 — Activity log

When backend adds a user activity endpoint:
- Recent login history
- Account changes timeline
- Security events (password changed, email changed)

---

## 10. Validation Checklist (preview of Phase 3)

- [ ] Architecture compliance: module lives at `src/modules/student-profile/`
- [ ] Route integration: lazy import path updated in `routeRegistry.ts` (line 27)
- [ ] No new API hooks: reuses `useProfile()` from auth module
- [ ] No new core types: uses existing `AuthUserDto`
- [ ] Read-only display: no profile editing, no password change, no avatar upload, no preferences
- [ ] Backend-faithful: only displays data returned by `GET /api/v1/auth/me`
- [ ] Prohibited features absent: no course profile, homework profile, academic planning, AI recommendations, frontend-only preferences, unauthorized editing
- [ ] Page composition: `StudentProfile` with tabbed sections (Info, Account, Preferences)
- [ ] Avatar display: `Avatar` component with initials fallback (no `src`)
- [ ] Change password section: disabled with "coming soon" message
- [ ] Preferences section: disabled with "coming soon" message
- [ ] Loading state: skeleton cards per section
- [ ] Error state: `ErrorBanner` with retry button
- [ ] Empty state: `EmptyState` for missing profile data
- [ ] Tabs: accessible `role="tablist"`, `role="tab"`, `role="tabpanel"`
- [ ] Route guard: maintains existing `[maintenance, auth, session, role(STUDENT)]` guards
- [ ] Testing: per-component tests with mocked queries
- [ ] Dependencies: zero new npm dependencies

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
