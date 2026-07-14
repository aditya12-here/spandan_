# Spandan Frontend — Authentication Components (Context)

## Project Identity
- **System:** Spandan — AI-powered classroom engagement platform
- **Component:** Authentication Module (login, session, route protection, session expiry UX)
- **Architecture:** Standalone module that owns auth-specific state and primitives; integrates with `@/foundation`, `@/app` (apiClient), and the existing routing.
- **Backend counterpart:** `spandan-auth-service`. Contract is documented in `spandan-auth-service/context.md` and the live DTOs.
- **Reference docs:** Auth Components Design Prompt (this turn). Inconsistencies resolved in `auth-INCONSISTENCIES.md`.

## Layering (where Auth sits)

```
Foundation              — visual tokens (no auth-specific styling)
App Shell               — providers, error boundary, theme (owns no auth state)
Layout System           — header, sidebar, page chrome (no auth state)
Navigation System       — re-exports LoginPlaceholder link from ProfileMenu via Layout
Auth (this module)      — login, session lifecycle, route protection, expiry UX
```

Auth is **independent of business features** but **depends on** the `@/app/apiClient` for HTTP and `@/app/authStore` re-export shim for backward compatibility.

## Backend contract (pinned)

Per `spandan-auth-service/context.md` §15 + the live DTOs:

| Endpoint | Method | Auth | Payload | Response |
|---|---|---|---|---|
| `/api/v1/auth/login` | POST | public | `{ email, password }` (min 8 chars) | `AuthResponse { accessToken, refreshToken, tokenType, expiresIn, user }` |
| `/api/v1/auth/logout` | POST | authenticated | `LogoutRequest { ... }` | nothing |
| `/api/v1/auth/refresh` | POST | public (refresh token in body) | `{ refreshToken }` | `AuthResponse` (new tokens) |
| `/api/v1/auth/me` | GET | authenticated | — | `UserProfileResponse { id, fullName, email, role, lastLoginAt }` |
| `/api/v1/auth/validate` | POST | internal only | `{ token? }` | `TokenValidationResponse` — **frontend never calls this** |
| `/api/v1/auth/register` | POST | public | `{ fullName, email, password }` | not used by this frontend (future STUDENT/TEACHER signup flow) |

**JWT claims** (per §7): `sub, email, role, jti, iss, iat, exp` — `role` is exactly `'ADMIN' | 'TEACHER' | 'STUDENT'`.

**Token lifetimes** (per `application.yml`):
- Access: 900000 ms (15 min)
- Refresh: 604800000 ms (7 days)

**Revocation** (per Auth Service §"Refresh Token Rotation Chain"):
- Refresh tokens rotate on every refresh. Reuse of an old refresh revokes the entire chain.
- Logout blacklists the access `jti` in Redis until its natural `exp`.

## What this module owns

| Concern | Owns | Storage |
|---|---|---|
| Login screen | yes | view (`LoginView` in `views/`) |
| Logout | yes (triggered by Layout's ProfileMenu) | `authStore.setSignOut()` |
| Session refresh | yes (interceptor on apiClient) | `apiClient.ts` (in `@/app/`) + `src/auth/api.ts` helpers |
| Route guards | yes (moved from Layout; re-exported for backward compat) | `route-guards/` |
| Session expiry detection | yes | `src/auth/hooks/useSessionExpiry.ts` |
| Account lockout UI surface | yes | `LoginView` shows backend error message |
| Forgot Password shell | yes (UI only — backend missing, see A-2 / A-8) | `views/ForgotPasswordView.tsx` |
| OTP shell | yes (UI only — backend missing) | `views/OtpView.tsx` |

## What this module does NOT own

- **Backend authorization** — gateway's `RoleAuthorizationFilter` is the source of truth.
- **JWT issuance** — Auth Service only.
- **Authorization decisions for business features** — owned by the gateway + each service's `@PreAuthorize`.
- **The `/api/v1/auth/validate` endpoint** — internal only; frontend never calls it.
- **httpOnly cookies** — Recommended Enhancement. Stay on localStorage for v1 (with explicit trade-off in code comments).

## Re-exports / backward compatibility

The existing `src/app/authStore.ts` and `src/layout/utils/RoleRouteGuard.tsx` already exist and are imported elsewhere. Per `auth-INCONSISTENCIES.md` §A-1 + §A-6:

- `src/app/authStore.ts` becomes a **re-export** of `src/auth/store.ts`. No consumer has to migrate.
- `src/layout/utils/RoleRouteGuard.tsx` becomes a **re-export** of `src/auth/route-guards/RoleRouteGuard.tsx`.

This means **zero breaking changes** for existing code (`useAuthStore`, `RoleRouteGuard` imports continue to work).

## Design Decisions

### Login Form
- Email + password only. Server validates: email format, password ≥ 8 chars.
- Autosubmit on Enter, submit button disabled until valid + not loading.
- Show inline field errors below each input (server message if code maps, generic "Invalid credentials" otherwise).
- **Demo accounts**: show a dev-only panel listing the role demo logins. This is purely a frontend affordance and disappears in production builds (env-flagged).
- Real example placeholder ("you@school.com"), not generic "Enter email…" (matches doc content-voice guidance).

### Password Field
- Show / hide toggle button (eye icon), keyboard-accessible, defaults to hidden.
- Caps Lock warning shown when `event.getModifierState('CapsLock')` is true on focus/blur/keydown.
- `autoComplete="current-password"`. Password manager support inherited.
- Min-height 44px (matches Foundation tokens).
- No strength meter — this is a **login** form, not a signup form. Signup is out of v1 scope.

### Remember Me
- **Decision: persist email only.** NOT the token. Reasoning per doc §"Remember Me":
  - Token + refresh both go in the auth store regardless (because we restore session across reloads already).
  - "Remember Me" semantics in product speak means "remember this device/login." We already do that at the auth-store level via `zustand/persist`.
  - At v1, "Remember Me" = "remember my email so I don't retype." Local-only. No security trade-off.
- If checkbox is unchecked: don't pre-fill email on next visit.

### Forgot Password
- **Backend has no endpoint for this.** Per A-2 and A-8.
- We ship a UI shell (`ForgotPasswordView`) with the form rendered, **disabled**, and an explanatory empty state pointing users to contact their admin.
- This is the honest shipping of the doc's "Forgot Password" requirement given the backend reality.

### OTP Form
- Same as forgot password: backend has no OTP endpoint. UI shell only.
- Component `<OtpInput>` is implemented and exported so when the backend adds an OTP endpoint, the component is ready to plug in.

### Session Expired Dialog
- Two cases the dialog must distinguish:
  1. **Soft expiry (close to `exp`)**: compute `exp - 60s`, warn via dialog, offer "Stay signed in" → forces a refresh.
  2. **Hard expiry (403 / revocation)**: refresh failed or token was revoked. Show dialog with "Sign in again" → redirect to `/login`.
- Component is mounted globally in `AppShell` so it's always available regardless of route.

### Role Redirect
- After successful login: navigate to the role's workspace landing page.
- STUDENT → `/student/home`, TEACHER → `/teacher/dashboard`, ADMIN → `/admin/dashboard`.
- Single source of truth: `WORKSPACE_LANDING` (already in `src/layout/utils/workspaces.ts`) is reused.

### Protected Route
- Authentication required → redirect to `/login?from=<current>` so post-login we can bounce back.
- Role-restricted → redirect to that role's landing page (defense-in-depth, per `layout-INCONSISTENCIES.md` §I-10).

### Role Guard
- Existing `RoleRouteGuard` is preserved and moved to `src/auth/route-guards/`. Same API.
- Added: `<ProtectedRoute />` (any logged-in user), `<GuestRoute />` (logged-out only).
- Added: `useRequireAuth()` hook variant for ad-hoc protection.

### Authentication Layout
- Centered card layout matching Foundation cards (`rounded-lg`, hairline border, no shadow).
- Brand wordmark above the title.
- Footer with Terms / Privacy / Help (links are placeholders — feature layer fills these in).
- Mobile: card fills the screen with safe-area padding.

### Authentication State Management

| State | Storage | Lives in |
|---|---|---|
| Access token | Global state (Zustand + localStorage) | `authStore` |
| Refresh token | Global state (Zustand + localStorage) | `authStore` |
| User profile | Global state | `authStore` |
| Auth status (idle/loading) | Local component state | Login form / hooks |
| Form errors (per field) | Local component state | Login form |
| Session expiry warning | Local component state | `SessionExpiredDialog` |
| Last-used email (Remember Me) | Global state (Zustand + localStorage) | `authStore` |
| Account-lockout backoff remaining | Local state inside Login form | Login view |

Per `auth-INCONSISTENCIES.md` A-4, BOTH access and refresh tokens live in `authStore` (and are persisted). This matches the backend's rotation-chain model.

### Session Management

**Single-tab and multi-tab behavior is the same** because Zustand's `persist` middleware uses `localStorage`, which fires `storage` events across tabs. Logging out in Tab A clears storage → Tab B's storage listener fires `clear()` on its auth store → Tab B redirects to `/login` on its next request.

**Token refresh strategy** (the doc asks for `Token Refresh UX`):

| Scenario | Behavior |
|---|---|
| Access token still valid | No refresh. Reuse until `exp - 60s`. |
| Expired access token, refresh still valid | Automatic — interceptor calls `/api/v1/auth/refresh`, retries the original request with the new token. User sees nothing. |
| Refresh token also revoked | Refresh endpoint returns 401/403. Interceptor calls `clear()`, redirects to `/login?from=<original>`. |
| Refresh in-flight from another 401 in the same render | Single in-flight `Promise` shared across the concurrent 401s (no refresh storm). |

**Multiple in-flight refreshes**: implemented with a module-level `Map<originalRequestSignature, Promise<Token>>` so concurrent 401s share one refresh.

### API Integration

| Concern | Endpoint | Hook |
|---|---|---|
| Login | `POST /api/v1/auth/login` | `useLogin()` |
| Logout | `POST /api/v1/auth/logout` | `useLogout()` |
| Refresh | `POST /api/v1/auth/refresh` | `apiClient` response interceptor |
| Profile refresh | `GET /api/v1/auth/me` | `useRefreshProfile()` (after token refresh) |
| Validate | never called by frontend | — |
| Register | not used in v1 (shell only) | — |
| Admin user management | not in v1 (out of scope) | — |

**Retry strategy:**
- Login: zero retries (user types fast; retrying is the user's job).
- Refresh: one retry only after a 5s backoff (covers transient backend hiccups).
- Other authenticated calls: zero retries (TanStack Query handles caching).

### Security Architecture

| Threat | Defense |
|---|---|
| XSS reads localStorage | Foundation has no dangerouslySetInnerHTML anywhere; React handles escaping. CSP would close the door entirely but isn't set yet. |
| Token theft → impossible to revoke from browser alone | Backend has the `jti` blacklist; logout sets it. Frontend clears storage on logout. |
| Replay of revoked refresh | Backend revocation chain detection (`AuthService.refresh` throws `TokenRevokedException`). |
| CSRF | Backend uses Bearer token (not cookie). CSRF requires the cookie, which we don't have. |
| Open redirect on `?from=` | Whitelist allowed paths only; non-allowlisted paths redirect to workspace landing instead. |
| Brute force | Backend lockout after 5 failed attempts. Frontend surfaces the error (no client-side counter — backend authoritative). |
| Open tab logged-out by another tab | `zustand/persist` `storage` event handler. Storage cleared → all tabs receive `clear()` event → all tabs redirect. |

**Sensitive data handling:**
- Form passwords live in component state only. Never persisted. Never logged. Never round-tripped through React DevTools (React 18+ avoids this for state owned by forms, but it's worth stating).
- Tokens: localStorage (with the trade-off explicit in the authStore comments). httpOnly cookie migration is a Recommended Enhancement.

**Remember-Me email storage** is **non-sensitive** (email is not a secret), so it's fine to persist.

### Accessibility
- All form fields have visible `<label>`s paired via `htmlFor` / `id`.
- Inline errors use `aria-invalid` + `aria-describedby`.
- Submit button shows a visible loading state with `aria-busy="true"`.
- Caps Lock warning uses `role="status"` + `aria-live="polite"` so screen readers announce it without interrupting the typing flow.
- All interactive controls ≥44px (Foundation tokens).
- `prefers-reduced-motion` already respected globally via `tokens.css`.
- Session expired dialog: focus traps inside it; on dismiss focus returns to the page that triggered it.

### Performance
- Login form is a single lazy-imported chunk (separate `login.ts` bundle) — not loaded on first paint.
- Auth store is in the root bundle (small — token + user + last-email).
- Token refresh never blocks the UI thread (network-only operation).
- Form submission is debounced — second click on Submit while loading is a no-op.
- Session warning dialog doesn't open proactively more than once per session (`sessionStorage`-keyed flag).

### Code Organization

```
src/auth/
├── store.ts                  authStore (Zustand) — token, refreshToken, user, lastEmail
├── api.ts                    auth-only API helpers (login, logout, refresh, me)
├── endpoints.ts              endpoint URL constants (single source of truth)
├── types.ts                  request/response types matching backend DTOs
├── validation.ts             client-side form validation (defense-in-depth; server is authoritative)
├── refreshScheduler.ts       the singleton refresh-on-401 interceptor logic
├── route-guards/
│   ├── ProtectedRoute.tsx    any-logged-in required
│   ├── GuestRoute.tsx        only when logged-out
│   ├── RoleRouteGuard.tsx    role-restricted (moved from layout, re-exported)
│   └── useRequireAuth.ts     hook variant
├── hooks/
│   ├── useLogin.ts           submit login form
│   ├── useLogout.ts          sign out
│   ├── useSessionExpiry.ts   monitor exp → emit warning before access-token expires
│   ├── useProfile.ts         GET /me wrapped
│   ├── useForgotPassword.ts  shell hook — currently a no-op until backend adds endpoint
│   └── useOtp.ts             shell hook — same story
├── components/
│   ├── PasswordField.tsx      show/hide + caps lock + autofill
│   ├── OtpInput.tsx          6-digit OTP cells with auto-focus + paste
│   ├── SessionExpiredDialog.tsx  soft + hard expiry
│   └── RememberMeCheckbox.tsx uncontrolled checkbox bound to lastEmail
├── views/
│   ├── LoginView.tsx         auth layout + login form + forgot-password link
│   ├── ForgotPasswordView.tsx shell with disabled form + explanatory empty state
│   └── OtpView.tsx           shell like ForgotPassword
├── AuthLayout.tsx            shared shell for auth views (split layout on desktop, full-screen on mobile)
└── index.ts                  barrel: components, hooks, guards, store
```

### Testing Strategy

| Test | Verifies |
|---|---|
| Login form validation | client-side rules match backend rules |
| Login submit + token persist | end-to-end happy path |
| Login with bad credentials | error surface |
| Login with locked account (after 5 failures) | error message rendered |
| Logout → token cleared, redirect to `/login` | session lifecycle |
| Token refresh — 401 → refresh → retry | invisible UX |
| Token refresh — refresh fails → clear() + redirect | hard expiry |
| Refresh in-flight dedupe | no refresh storm |
| `ProtectedRoute` redirect | unauthenticated user → `/login?from=...` |
| `GuestRoute` redirect | authenticated user → workspace |
| `RoleRouteGuard` allow/deny | role enforcement |
| Session expiry warning timing | 60s before `exp` |
| Session expired dialog focus return | keyboard a11y |
| Password show/hide + Caps Lock | form UX |
| Remember Me email prefilled on next visit | localStorage persistence |
| Cross-tab logout | storage event propagates |

## Required Implementation (shipped this pass)

- Login form (email + password) wired to `/api/v1/auth/login`
- Password field with show/hide + Caps Lock warning + autofill
- Remember Me email-only persistence
- Forgot Password + OTP UI shells with "Not available in this build" empty states
- Session expired dialog (soft warning + hard failure)
- `ProtectedRoute`, `GuestRoute`, `RoleRouteGuard` (moved), `useRequireAuth`
- Token refresh-on-401 interceptor with in-flight dedupe
- AuthLayout (desktop / tablet / mobile)
- Auth store with both tokens persisted
- Re-exports for backward compat

## Recommended Enhancements (scaffolded, not built)

- httpOnly cookie token storage (replaces localStorage; requires backend cooperation or same-site cookies)
- Refresh-token rotation chain visualization (admin feature; not in scope per `Auth Service §"Out of Scope"`)
- SSO / Google login (new backend endpoints required)
- MFA / TOTP (Backend already acknowledges this as future work — Auth Service §"Out of Scope")
- Account-lockout countdown timer (UI shell exists; real backoff time depends on backend response shape we don't have)
- "Remember this device" toggle (separate from Remember Me email)

## Backend Coupling Notes

| Concern | Backend source | Frontend surface |
|---|---|---|
| Authentication | `spandan-auth-service` `/api/v1/auth/login` | Login form |
| Authorization | API Gateway `RoleAuthorizationFilter` | Backend only — frontend never re-checks |
| JWT shape | Auth Service `JwtService` claims (`sub`, `role`, `jti`, `exp`) | Auth store reads `role` and `exp` |
| Refresh rotation chain | Auth Service `refresh` throws `TokenRevokedException` | Frontend treats refresh-failure as hard expiry |
| Account lockout | Auth Service §"Account Lockout" | Login form shows backend error message verbatim |
| Future SSO/MFA | none today | UI shells only |
| Password reset / OTP | none today | UI shells only |
