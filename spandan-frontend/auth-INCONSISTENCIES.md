# Authentication Components Implementation — Inconsistencies Found

Cross-checked the auth design prompt against:

1. `spandan-auth-service/context.md` (auth service contract)
2. Auth Service DTOs: `LoginRequest`, `RefreshTokenRequest`, `AuthResponse`, `UserProfileResponse`, `LogoutRequest`
3. Auth Service `JwtService`, `RedisTokenBlacklistAdapter`, `AuthService` (revocation mechanics, claim shapes)
4. API Gateway route table: `RoleAuthorizationFilter`, `PublicEndpointPredicate`, `application.yml`
5. Existing shipped code: `src/app/authStore.ts`, `src/app/apiClient.ts`, `src/app/App.tsx`, `src/layout/utils/RoleRouteGuard.tsx`

---

## A-1. Doc treats Auth as a standalone module; existing code lives in `src/app/`

**Where:** Doc §"Code Organization" asks for `/auth/` folder; today the only auth-related code sits in `src/app/` (`authStore.ts`, `apiClient.ts`).

**Resolution:**
- Move auth-only logic out of `src/app/` into a new `src/auth/` folder.
- Keep **state** in `src/auth/store.ts` (was `src/app/authStore.ts`); re-export from `@/app/authStore` for the existing imports that already work — zero breakage.
- Keep `apiClient.ts` in `src/app/` because it serves every feature (not just auth); per the doc it belongs in `src/app/` as "API Layer". Add the auth-specific interceptors (refresh, 401-handling) inside `src/auth/api.ts` that wraps `apiClient`.

---

## A-2. Backend exposes MORE endpoints than the doc lists

The doc §"API Integration" lists: Login, Logout, Refresh, Forgot Password, OTP Verification, Profile.

**What actually exists in the backend (per Auth Service context.md §15 + DTOs):**

| Endpoint | Method | Auth | Doc mentions? |
|---|---|---|---|
| `/api/v1/auth/login` | POST | public | ✓ |
| `/api/v1/auth/logout` | POST | authenticated | ✓ |
| `/api/v1/auth/refresh` | POST | public (refresh token in body) | ✓ |
| `/api/v1/auth/validate` | POST | internal only | ✗ — backend uses this for service-to-service; frontend should NOT call it |
| `/api/v1/auth/me` | GET | authenticated | ✓ (as "Profile") |
| `/api/v1/auth/register` | POST | public | ✗ — **disabled for ADMIN** per §11, but exists for STUDENT/TEACHER self-registration |
| `/api/v1/auth/admin/users` | POST/GET | ADMIN | ✗ — admin provisioning |
| `/api/v1/auth/admin/users/{id}/role` | PATCH | ADMIN | ✗ — admin provisioning |
| `/api/v1/auth/admin/users/{id}/status` | PATCH | ADMIN | ✗ — admin provisioning |

**Two consequences:**
1. **No `/forgot-password` and no `/otp` endpoints exist in the backend.** The doc asks me to design forgot-password + OTP flows, but there's no API to back them. I'll ship the UI shell with a "**Not available in this build**" empty state and a security note pointing to the right place. Wiring these requires backend work the doc itself forbids.
2. **Self-registration (`/api/v1/auth/register`)** is mentioned nowhere in the design doc. The auth service still has it for STUDENT/TEACHER. I'll skip it for v1 — the design doc says implement only Login/Logout/Refresh/Profile.

This is the **biggest gap** in the doc — it's a substantial feature surface the doc invented that the backend never implemented.

---

## A-3. Token refresh is partially implemented, partially not

**Where:** The backend has `/api/v1/auth/refresh` returning a new `AuthResponse` (new access + new refresh token — rotation chain per Auth Service §"Refresh Token Rotation Chain"). The frontend never calls it.

**Existing shipped `apiClient.ts`** clears auth on 401 and lets the next request 401 again. That's a degraded experience — every screen a user clicks after token expiry re-runs the API call once before redirecting.

**Resolution:** add a response interceptor that, on `401` AND a non-empty token, attempts a single refresh:
- If refresh succeeds → replay the original request with the new token, return the new response transparently.
- If refresh fails → call `clear()` and bounce to `/login`.
- Concurrent 401s during a refresh → a single in-flight refresh promise that all 401s wait on (no refresh-storm).

This is the doc's "Token Refresh UX" — and the existing code lacks it. Required Implementation, not Recommended Enhancement.

---

## A-4. `AuthResponse` shape drives the auth store shape

`AuthResponse(accessToken, refreshToken, tokenType, expiresIn, user)`. The current `authStore.ts` only stores `token` + `user`. There's no `refreshToken` field.

**Security note (doc §"Security"):** the doc says "Refresh Token Strategy — needs careful design." Backend rotates refresh tokens — storing the OLD refresh after rotation is safe (server invalidates it), but if we lose the new one we re-login. **I'm storing both** in the auth store, persisted to localStorage alongside the access token. That mirrors backend behavior (the new refresh token is what matters for next refresh).

**Note on storage**: per the Auth Service §7 + §16.5, JWT verification is local (HS256). The existing code already declares the trade-off of localStorage vs httpOnly cookies in a comment — I'll keep that trade-off explicit in the new store too. **We do NOT move to httpOnly cookies in this pass** (it's a Recommended Enhancement, per the doc).

---

## A-5. Roles are exactly `'ADMIN' | 'TEACHER' | 'STUDENT'` — uppercase, single token

**Backend context:**
- Auth Service §3 — three roles, no multi-role accounts.
- Auth Service §"User entity" — single `role` field; no `roles[]`.
- gateway `RoleAuthorizationFilter` — compares against the single `role` claim.

**Code matches:** the existing `SpandanRole` type already is exactly `'ADMIN' | 'TEACHER' | 'STUDENT'`. The new auth store keeps the same shape. No change needed. Just calling it out so it doesn't drift.

---

## A-6. `RoleRouteGuard` already exists, but it's a "guard" — the doc calls it a "guard" too

**Where:** Existing `src/layout/utils/RoleRouteGuard.tsx` is in the `layout/` folder. The doc says guards belong under `/auth/route-guards/`.

**Resolution:**
- Move `RoleRouteGuard` → `src/auth/route-guards/RoleRouteGuard.tsx`.
- Re-export from `@/layout/utils/RoleRouteGuard` so existing imports keep working.
- Add three more guards while we're here:
  - `<ProtectedRoute />` — checks authenticated, no role requirement (any logged-in user)
  - `<GuestRoute />` — inverse; redirects logged-in users away from `/login`
  - `useRequireAuth()` — hook variant for ad-hoc protection

---

## A-7. "Token Expiry Warning" vs Backend's "no warning possible"

**Where:** Doc asks for a "warning dialog" before session expires.

**Reality:** the access token's `exp` claim is encoded in the JWT itself. The frontend can compute `atob(payload).exp * 1000` and warn the user before expiry. **No backend round-trip needed.** This works.

But: the JWT `exp` is based on issuance time. If the user's clock is wrong, warnings are wrong too. We'll use server time when we have it; otherwise we'll trust `exp` and warn 60s before.

**Also:** backend blacklist (`jti` in Redis) can revoke a token before its `exp`. The frontend has no signal for that — the only symptom is a 401 on the next request. So this warning covers `exp`-driven expiry, not `jti`-driven revocation. That's a best-effort UX, which is the right scope.

---

## A-8. "OTP Form", "Email Verification", "Rate Limit UX" — no backend endpoints

**Backend has:** nothing for OTP verification or password reset emails. (Auth Service `LoginRequest` is email+password only.)

**Resolution:** build the **UI shells** but mark them as "**Backend not implemented**" in an empty state. No form submission. No misleading user flow.

If you want, I can build a mock endpoint on the backend scaffold, but the doc explicitly forbids backend code generation.

---

## A-9. Captcha / brute-force lockout — backend has it, frontend has to react

**Auth Service §"Account Lockout":**
- 5 failed attempts → `LOCKED`.
- 30min cooldown OR admin unlock.
- Frontend has no surface for "your account is locked" today.

**Resolution:**
- Translate backend error codes to UI strings. The backend returns structured errors (per the existing `AuthException`); I'll assume a simple `{ code, message }` shape unless I find otherwise, and provide a generic "Account locked — try again in N minutes" string. If the actual error shape differs, this is a Recommended Enhancement to refine.
- Add a `useAccountLockout` hook to expose this cleanly if/when the backend starts sending structured errors.

---

## A-10. Single Sign-On / "support future authentication methods without redesign"

**Where:** Doc §"Design Constraints" says "Support future authentication methods without redesign."

**Reality:** the backend's `AuthController` is hardcoded to `LoginRequest(email, password)`. SSO would require a new backend endpoint family (`/auth/sso/*`). Not in v1.

**Resolution:** build the auth types so adding a new `LoginMethod` is a single-file change:
- `LoginRequest` interface is the only thing the form knows about.
- Adding Google/SSO means adding a new endpoint + a new `LoginRequest` variant. No architecture change.

---

## A-11. The Login screen is referenced by the Layout doc, not the auth doc

**Cross-doc consistency:**
- Layout doc §16 says Profile Menu lists "Logout" as a standard item — already built (`src/layout/header/ProfileMenu.tsx` calls `clear()` and navigates to `/login`).
- Auth doc now demands a polished Login screen. They don't conflict, but the Logout UX needs to come back to a **logged-out** Login screen, not bounce back into the workspace. The existing `ProfileMenu.handleLogout` already does `navigate('/login')`. ✓

---

## A-12. "Multiple Tabs" — backend invalidates per `jti`, not per session

**Auth Service §"Refresh Token Rotation Chain":** reusing an old refresh revokes the entire chain for that user. So opening Tab A + Tab B, then logging out Tab A → Tab B's access token is still valid until `exp`, but its refresh token is revoked. Tab B will work until `exp`, then 401 on refresh.

**Resolution:** honor this — when 401 fires on refresh (chain revoked), force logout ALL tabs by calling `clear()` in the auth store. Zustand's `persist` keeps state synced across tabs (storage event listener), so `clear()` propagates to every open tab. **No special broadcast logic needed.**

---

## A-13. "Guest Route" — the doc asks for it, App.tsx needs it

Currently `LoginPlaceholder` is unauthenticated and exists as a placeholder. The doc wants a real Login screen accessible only when **logged out** (logged-in users should NOT see `/login`).

**Resolution:** add `<GuestRoute />` that bounces any logged-in user to their workspace. Wrap the Login route in it.

---

## Summary of what actually changes in implementation

1. **New `src/auth/` folder** with: `store.ts`, `api.ts`, `types.ts`, `validation.ts`, `endpoints.ts`, `route-guards/`, `hooks/`, `components/`, `views/`.
2. **Real Login form** wired to `/api/v1/auth/login`. Email + password only. Forgot-password and OTP are **shells with "Not available in this build"** state.
3. **Token refresh interceptor** on `apiClient`: on 401, attempt refresh once, retry the original request, fall back to `clear() + redirect /login` on refresh failure.
4. **`ProtectedRoute`**, **`GuestRoute`**, **`RoleRouteGuard` (moved)**, **`useRequireAuth`**.
5. **`SessionExpiredDialog`** mounted in `AppShell` so it's always available.
6. **`AuthLayout`** for Login + Forgot screens (desktop/tablet/mobile responsive).
7. **Password fields** with show/hide, Caps Lock warning, autofill, password manager compat.
8. **`rememberMe`** → persists email only (NOT the token — explicit decision per doc §"Remember Me").
9. **No backend work.** All UI shells for missing backend features show empty state with a clear message.

Proceeding.
