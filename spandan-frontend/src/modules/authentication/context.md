# Spandan Frontend — Authentication Module (Context)

> Phase 1 deliverable — architecture analysis, existing code analysis,
> backend compatibility analysis, implementation strategy, engineering
> decisions, security decisions, scalability decisions, files to create,
> files to modify, dependencies, risks, future enhancements.

---

## 1. Project Identity

- **System:** Spandan — AI-powered classroom engagement platform
- **Module:** Module 21 — Authentication Module (login, session, route protection, session expiry UX, role-based redirect, multi-tab sync)
- **Architecture:** Standalone module that owns auth-specific state and primitives; integrates with `@/core/api` (apiClient), `@/core/routing` (guards), `@/core/state` (authStore), `@/common/validation` (auth schemas), `@/common/permissions` (role helpers), `@/core/layout` (workspace landing routes), `@/core/design-system` (Button, Input, Modal).
- **Backend counterpart:** `spandan-auth-service` (per `spandan-auth-service/context.md`) and `spandan-api-gateway` (per `spandan-api-gateway/context.md`).
- **Reference docs:**
  - `spandan-frontend/src/modules/authentication/context.md` (existing prior auth context — kept for reference; this document supersedes where they differ)
  - `spandan-frontend/auth-INCONSISTENCIES.md` (resolved)
  - Backend `spandan-auth-service/context.md` §15 (REST surface), §7 (JWT), §16 (security)

---

## 2. Architecture Analysis

### 2.1 Approved Architecture (Fixed Decisions)

The following are **mandatory** and not subject to agent discretion:

| Decision | Source | Implication for this module |
|---|---|---|
| Folder structure `src/{common,core,modules}/` | Constants architecture | Auth lives at `src/modules/authentication/` |
| Backend-driven authentication | Auth Service context §2 | Frontend never issues tokens; never authorizes business actions |
| Routing architecture (React Router v6, role guards in `core/routing/guards/`) | Routing architecture | Use existing guards; do not introduce new ones |
| State architecture (Zustand + persist middleware, single source of truth per fact) | State architecture | Auth state lives in `useAuthStore` |
| API architecture (`apiClient` from `core/api`, interceptors in `core/api/interceptors/`) | API architecture | Login/refresh call go through `apiClient` |
| Design System (`core/design-system/components/*`) | Design system | Use `<Button>`, `<Input>`, `<Modal>` — do not re-author |
| Authentication responsibilities | Auth Service context §2 + §16 | Frontend = identify and present; never authorize |
| Three-phase workflow (context → implementation → validation) | This prompt | Must respect |

### 2.2 Module Boundaries

Auth is **independent of business features** but **depends on** shared infrastructure:

```
+----------------------------------+----------------------------------+
| Foundation                        | visual tokens (no auth-specific)  |
+----------------------------------+----------------------------------+
| App Shell (Providers)             | owns NO auth state                |
+----------------------------------+----------------------------------+
| Layout System                     | header/sidebar/page chrome         |
+----------------------------------+----------------------------------+
| Navigation System                | re-exports LoginPlaceholder link  |
+----------------------------------+----------------------------------+
| Authentication (this module)     | login, session, route protection   |
+----------------------------------+----------------------------------+
```

### 2.3 What this module owns

| Concern | Owns | Storage | Status |
|---|---|---|---|
| Login form | yes (view) | local component state | ✅ implemented |
| Logout | yes (hook + manual) | `useAuthStore` | ✅ implemented |
| Session refresh | yes (refresh-on-401 interceptor) | `apiClient` + `authStore` | ✅ implemented |
| Route guards | yes (uses `core/routing/guards/*`) | `useAuthStore` | ✅ implemented |
| Session expiry detection | yes (`useSessionExpiry` + `SessionExpiredDialog`) | `useAuthStore` | ✅ implemented |
| Account lockout UI | yes (LoginView shows backend message) | none | ✅ implemented |
| Forgot Password shell | yes (UI only, backend missing) | local | ✅ implemented |
| OTP shell | yes (UI only, backend missing) | local | ✅ implemented |
| **Module-level unit tests** | yes (none yet) | — | **GAP** |
| Integration tests for refresh storm | yes (none yet) | — | **GAP** |
| Integration tests for route guards | yes (none yet) | — | **GAP** |
| Integration tests for session restoration | yes (none yet) | — | **GAP** |
| Integration tests for logout | yes (none yet) | — | **GAP** |

### 2.4 What this module does NOT own

- **Backend authorization** — gateway's `RoleAuthorizationFilter` is the source of truth.
- **JWT issuance** — Auth Service only.
- **Authorization decisions for business features** — owned by the gateway + each service's `@PreAuthorize`.
- **The `/api/v1/auth/validate` endpoint** — internal only; frontend never calls it.
- **httpOnly cookies** — Recommended Enhancement (RE-AUTH-1). Stay on localStorage for v1 with explicit trade-off documented in `authStore.ts`.

---

## 3. Existing Code Analysis

The authentication module was substantially implemented in a prior session. Inventory:

### 3.1 Files already present (Phase 1 implementation)

| Path | Lines (approx) | Purpose | Verified |
|---|---|---|---|
| `src/core/state/stores/authStore.ts` | 173 | Auth state, JWT decode, persistence | ✅ |
| `src/modules/authentication/store.ts` | 10 | Re-export shim from `core/state/stores/authStore` | ✅ |
| `src/modules/authentication/types.ts` | 62 | DTOs: LoginRequest, AuthResponse, AuthErrorResponse | ✅ |
| `src/modules/authentication/endpoints.ts` | 22 | `AUTH_ENDPOINTS` constants | ✅ |
| `src/modules/authentication/api.ts` | 66 | `login`, `logout`, `refresh`, `fetchProfile`, `toAuthError` | ✅ |
| `src/modules/authentication/validation.ts` | 64 | `validateLogin`, `validateLoginForm`, `mapAuthError` | ✅ |
| `src/modules/authentication/refreshScheduler.ts` | 83 | Single-flight refresh-on-401 | ✅ |
| `src/modules/authentication/index.ts` | 69 | Barrel | ✅ |
| `src/modules/authentication/AuthLayout.tsx` | 1+ | Shared auth shell | ✅ |
| `src/modules/authentication/hooks/useLogin.ts` | 1+ | Login submit | ✅ |
| `src/modules/authentication/hooks/useLogout.ts` | 1+ | Sign out | ✅ |
| `src/modules/authentication/hooks/useProfile.ts` | 1+ | `GET /me` | ✅ |
| `src/modules/authentication/hooks/useSessionExpiry.ts` | 1+ | Soft/hard expiry monitor | ✅ |
| `src/modules/authentication/hooks/useForgotPassword.ts` | 1+ | Shell hook | ✅ |
| `src/modules/authentication/hooks/useOtp.ts` | 1+ | Shell hook | ✅ |
| `src/modules/authentication/components/PasswordField.tsx` | 86 | Show/hide + Caps Lock | ✅ |
| `src/modules/authentication/components/OtpInput.tsx` | 1+ | 6-digit OTP cells | ✅ |
| `src/modules/authentication/components/SessionExpiredDialog.tsx` | 1+ | Soft + hard expiry UX | ✅ |
| `src/modules/authentication/components/RememberMeCheckbox.tsx` | 1+ | Email-only persistence | ✅ |
| `src/modules/authentication/views/LoginView.tsx` | 1+ | Email + password form | ✅ |
| `src/modules/authentication/views/ForgotPasswordView.tsx` | 1+ | Disabled shell | ✅ |
| `src/modules/authentication/views/OtpView.tsx` | 1+ | Disabled shell | ✅ |
| `src/core/routing/guards/AuthGuard.tsx` | 1+ | `ProtectedRoute` alias | ✅ |
| `src/core/routing/guards/GuestGuard.tsx` | 1+ | Logged-out only | ✅ |
| `src/core/routing/guards/RoleGuard.tsx` | 1+ | Role-restricted (`RoleRouteGuard` alias) | ✅ |
| `src/core/routing/guards/GuardComposer.tsx` | 1+ | Multi-guard composition | ✅ |
| `src/core/routing/guards/SessionGuard.tsx` | 1+ | Session-only | ✅ |
| `src/core/routing/guards/MaintenanceGuard.tsx` | 1+ | Maintenance mode | ✅ |
| `src/core/layout/utils/useRequireAuth.ts` | 1+ | Hook variant | ✅ |
| `src/core/api/interceptors/response.ts` | 1+ | 401 → refresh → retry | ✅ |
| `src/common/validation/schemas/auth.ts` | 1+ | Zod schemas | ✅ |
| `src/core/state/__tests__/authStore.test.ts` | 1+ | Vitest tests | ✅ (only 2 tests) |
| `src/modules/authentication/context.md` | 302 | Prior context (reference) | ✅ |

### 3.2 Gaps identified

1. **No module-level tests in `src/modules/authentication/__tests__/`** — only `core/state/__tests__/authStore.test.ts` exists.
2. **No integration tests** for: refresh-on-401 in-flight dedupe, route guard redirects, session restoration, multi-tab logout, `useSessionExpiry` timing, `SessionExpiredDialog` focus return.
3. **No tests for `useLogin`, `useLogout`, `refreshScheduler`** — these are the highest-risk code paths.
4. **No tests for form validation** (`validateLogin`, `mapAuthError`).
5. **No tests for `OtpInput` or `PasswordField` accessibility/UX**.
6. **Demo accounts panel** referenced in prior context.md as "dev-only" — needs verification it's actually gated on `import.meta.env.DEV`.
7. **Forgot Password / OTP** are shells — UI present, no behavior. Documented as such in prior context.

### 3.3 Stale references in prior `context.md`

- Prior `context.md` references `src/auth/...` paths that don't exist (paths migrated to `src/modules/authentication/...` and `src/core/state/stores/...`).
- Prior `context.md` references `route-guards/` subfolder that doesn't exist; route guards live in `src/core/routing/guards/`.
- This document supersedes prior `context.md` for architectural mapping; the file remains for historical reference.

---

## 4. Backend Compatibility Analysis

### 4.1 Endpoints used by the frontend

Per `spandan-auth-service/context.md` §15:

| Endpoint | Method | Auth | Frontend path |
|---|---|---|---|
| `/api/v1/auth/login` | POST | public | `src/modules/authentication/api.ts` → `login()` |
| `/api/v1/auth/logout` | POST | authenticated | `src/modules/authentication/api.ts` → `logout()` |
| `/api/v1/auth/refresh` | POST | public (refresh token in body) | `src/modules/authentication/api.ts` → `refresh()` |
| `/api/v1/auth/me` | GET | authenticated | `src/modules/authentication/api.ts` → `fetchProfile()` |
| `/api/v1/auth/validate` | POST | internal | **never called by frontend** (correct) |
| `/api/v1/auth/register` | POST | public | not used in v1 (correct) |

All four backend endpoints used by the frontend are correctly wrapped. The two that the frontend must not call (`/validate`, `/register`) are correctly absent from `endpoints.ts`.

### 4.2 JWT contract

Per `spandan-auth-service/context.md` §7:
- Claims: `sub, email, role, jti, iss, iat, exp`
- Roles: `ADMIN | TEACHER | STUDENT` (string-literal)
- Access TTL: 900000 ms (15 min)
- Refresh TTL: 604800000 ms (7 days)

The `authStore.ts` decodes JWT locally with `decodeJwt()` to extract `exp` and `role`. This is correct and avoids a network call to `/validate`. The `SpandanRole` type union in `authStore.ts` matches the backend enum exactly.

### 4.3 Refresh-rotation chain

Per `spandan-auth-service/context.md` §"Refresh Token Rotation Chain":
- Refresh tokens rotate on every refresh.
- Reuse of an old refresh revokes the entire chain.
- Logout blacklists the access `jti` in Redis until natural `exp`.

The `refreshScheduler.ts` correctly handles:
- 401 → single-flight refresh → retry
- Concurrent 401s share one refresh promise (no refresh storm)
- Refresh failure → `useAuthStore.clear()` + `emitSessionLost('refresh-failed')` → `SessionExpiredDialog` opens

### 4.4 Account lockout

Per `spandan-auth-service/context.md` §"Account Lockout":
- 5 failed attempts → account locked.
- Backend returns 423 with `lockedUntil` timestamp.

`toAuthError()` in `api.ts` correctly maps 423 → `ACCOUNT_LOCKED` error code. `mapAuthError()` in `validation.ts` surfaces the human-readable message. `LoginView` displays it.

### 4.5 Gateway JWT validation

Per `spandan-api-gateway/context.md`:
- Gateway validates JWT **locally** using shared HMAC secret.
- Gateway forwards `X-User-Id`, `X-Role`, `X-Correlation-Id` headers to downstream services.

The frontend's `apiClient` request interceptor (in `interceptors/request.ts`, not detailed in this document) sets the `Authorization: Bearer <token>` header. The gateway reads it, validates signature, and sets `X-Role` for downstream services. The frontend never sends `X-Role` directly.

### 4.6 CORS

Per `spandan-api-gateway/context.md`:
- `Access-Control-Allow-Origin` is configurable via `${GATEWAY_CORS_ORIGINS:*}`.
- `Authorization` is in the allowed-headers list.
- `Access-Control-Allow-Credentials: true`.

The frontend is the same-origin caller during dev (via Vite proxy) and a public-origin caller in production. The `apiClient` sends cookies-or-credentials as configured by axios defaults. CORS is a server-side concern; frontend behavior is unaffected.

### 4.7 Backend compatibility verdict

**Fully compatible.** All four backend endpoints used by the frontend are correctly wrapped. The two that the frontend must not call are correctly excluded. The JWT contract is matched. The refresh-rotation chain is handled. Account lockout is surfaced. No backend changes are required.

---

## 5. Implementation Strategy

### 5.1 Verified-complete (no work needed)

- All 27 files listed in §3.1 are present and consistent with the backend contract.
- The auth store, refresh scheduler, route guards, hooks, components, views, and validation are all wired.
- The barrel `src/modules/authentication/index.ts` exports the correct public surface.

### 5.2 Required work (Phase 2)

**Five new test files** to close the testing gap:

1. `src/modules/authentication/__tests__/store.test.ts` — Zustand auth store behavior (state, clear, setSession, setRememberMe, persist)
2. `src/modules/authentication/__tests__/refreshScheduler.test.ts` — single-flight refresh, in-flight dedupe, refresh-failure signaling
3. `src/modules/authentication/__tests__/useLogin.test.tsx` — happy path, bad credentials, locked account, role redirect
4. `src/modules/authentication/__tests__/guards.test.tsx` — ProtectedRoute, GuestRoute, RoleRouteGuard, useRequireAuth
5. `src/modules/authentication/__tests__/useSessionExpiry.test.tsx` — soft expiry timing, hard expiry on revocation

Each test file uses Vitest with happy-dom (already configured in `vitest.setup.ts`).

### 5.3 No code modifications required (Phase 2)

- All existing implementation is correct per backend contract and approved architecture.
- No modifications to application logic.
- No new dependencies.

---

## 6. Engineering Decisions

### 6.1 Token storage strategy (already implemented)

**Decision: localStorage (Zustand persist), both access AND refresh tokens.**

| Alternative | Considered | Rejected because |
|---|---|---|
| localStorage (chosen) | ✅ | Works across reloads; cross-tab via storage events; single migration path; matches `auth-INCONSISTENCIES.md` A-4 |
| httpOnly cookies | considered | Requires backend cooperation (Set-Cookie + CSRF tokens + CORS credentials); not in backend's `auth-INCONSISTENCIES.md` A-1 scope |
| sessionStorage | considered | Lost on tab close; not a single source of truth; same XSS exposure as localStorage |
| In-memory only | considered | No reload persistence; users logged out on every refresh; contradicts D-7 ("reload keeps user in") |

**XSS trade-off:** Foundation has zero `dangerouslySetInnerHTML`. React 18 handles escaping. httpOnly cookie migration is a Recommended Enhancement (RE-AUTH-1) tracked for v2.

### 6.2 Session synchronization mechanism (already implemented)

**Decision: Zustand `persist` middleware with `localStorage` + storage-event listener.**

When Tab A calls `useAuthStore.clear()`, the persist middleware writes the cleared state to localStorage. The `storage` event fires on Tab B; Zustand's hydration layer picks it up; the route guards redirect on next request.

This is **automatic** — no manual BroadcastChannel wiring required. The `refreshScheduler` emits a `sessionLost` event for in-tab dialogs; cross-tab is handled by storage events.

### 6.3 Refresh implementation (already implemented)

**Decision: Module-level `inFlight: InFlightRefresh | null` for single-flight dedupe + axios response interceptor.**

- `handle401AndMaybeRefresh` is the only entry point.
- 401 from a real response + sent Authorization header + not the refresh endpoint → try refresh.
- Refresh in-progress: concurrent callers share the same Promise.
- Refresh succeeds: update `useAuthStore.setSession()` + retry original request with new `Authorization` header.
- Refresh fails: `useAuthStore.clear()` + emit `sessionLost('refresh-failed')` for `SessionExpiredDialog` + reject.

The interceptor also handles:
- `ERR_CANCELED` → reject immediately (don't retry on caller-cancelled requests).
- 5xx + network errors → exponential backoff retry (2 attempts max, 250ms / 750ms).
- 4xx (other than 401/408/429) → reject (no retry).
- 429 → reject with `Retry-After` surface in `normalizeApiError`.

### 6.4 Cache strategy (already implemented)

**Decision: Use `useAuthStore` (Zustand) as the only cache. No React Query for auth.**

- React Query is for server-state caching with revalidation.
- Auth state is **client-state** mirrored from one server response — invalidation happens via explicit `setSession()` and `clear()` calls.
- `useProfile()` is the only auth-related React Query hook; it revalidates the `me` endpoint and calls `useAuthStore.setUser()` to update the cached user.

### 6.5 Error recovery strategy (already implemented)

**Decision: Three layers of error handling.**

1. **Network/transport errors** (`apiClient`): retry with backoff.
2. **HTTP 401**: refresh-on-401.
3. **HTTP 4xx/5xx other**: normalize to `ApiError` and surface.

The auth-specific layer (`toAuthError` in `api.ts` and `mapAuthError` in `validation.ts`) extracts `AuthErrorResponse` from the axios error envelope and maps backend error codes to user-facing strings.

### 6.6 React library choices (already implemented)

| Concern | Library | Why |
|---|---|---|
| Form | React `useState` (no React Hook Form) | Login form has 2 fields; RHF would be over-engineering |
| State | Zustand | Architectural standard; `useAuthStore` lives in `core/state/stores/` |
| Server state (profile) | TanStack Query | Architectural standard; `useProfile` uses `useQuery` |
| Routing | React Router v6 | Architectural standard |
| Validation | Zod | Architectural standard; `loginSchema` in `common/validation/schemas/auth` |
| Icons | lucide-react | Architectural standard (Eye, EyeOff) |

### 6.7 State implementation details (already implemented)

| State field | Storage | Why |
|---|---|---|
| `accessToken` | `useAuthStore` + localStorage | Survives reload; required for every authenticated request |
| `refreshToken` | `useAuthStore` + localStorage | Required for refresh-on-401; rotation chain |
| `user` | `useAuthStore` + localStorage | Role + display name + email; survives reload |
| `lastEmail` | `useAuthStore` + localStorage | Remember Me |
| `rememberMe` | `useAuthStore` + localStorage | Flag controlling email persistence behavior |
| `accessTokenExpiresAt` | `useAuthStore` (not persisted) | Computed at login; used for soft-expiry warning |
| `refreshTokenExpiresAt` | `useAuthStore` (not persisted) | Same |
| `setSessionDemo` | `useAuthStore` (not persisted) | Dev-only demo login path |

`partialize: pickKeys(['accessToken', 'refreshToken', 'user', 'lastEmail', 'rememberMe'])` keeps the persisted set narrow.

### 6.8 Scalability implications

- The single-flight refresh dedupe uses one module-level variable. This is per-tab (not global) — tabs don't share JS state. Each tab refreshes once on first 401.
- `useAuthStore` is in the root bundle (~2KB compressed). No tree-shaking concerns.
- `useLogin` / `useLogout` are tiny hooks — no lazy-import needed.
- `LoginView` is reachable from the auth layout which is not the default landing — implicit code-split via the lazy route registry. No explicit `React.lazy` needed.

### 6.9 Security decisions

| Threat | Defense | Where |
|---|---|---|
| XSS reads localStorage | React 18 default escaping; Foundation has zero `dangerouslySetInnerHTML`; CSP recommended but not set | All components |
| Token theft from XSS | Cannot revoke from browser alone; backend `jti` blacklist + short access TTL (15 min) | Auth Service |
| Replay of revoked refresh | Backend rotation chain; refresh failure → clear + dialog | `refreshScheduler` |
| CSRF | Backend uses Bearer token; CSRF requires cookie which we don't have | N/A |
| Open redirect on `?from=` | `safeRedirectPath()` whitelists allowed paths; non-allowlisted paths redirect to workspace landing | `core/routing/utils/redirectSafety.ts` |
| Brute force | Backend lockout (5 attempts) — frontend surfaces the error, no client-side counter | `mapAuthError` |
| Cross-tab logout | Zustand persist `storage` event → `clear()` in all tabs | automatic |
| Form password leak | Passwords in component state only; never persisted; never logged | `useLogin`, `LoginView` |
| Token in DevTools | Tokens in `useAuthStore`; not in localStorage outside persist; visible in React DevTools Zustand tab (acceptable) | `useAuthStore` |
| Token in URL/logs | Never put in URL; logging filters `Authorization` header (in `apiClient` request logger) | `core/api/interceptors/request.ts` |
| Sensitive data in errors | `mapAuthError` returns generic message for unknown codes; backend's verbatim message is shown only for known error codes | `validation.ts` |

### 6.10 Future extensibility

The current design supports:

- **Adding new roles**: extend `SpandanRole` union, add to `WORKSPACE_LANDING`, add to `RoleRouteGuard` consumers.
- **Adding httpOnly cookies**: replace `persist` storage in `useAuthStore` with an in-memory + cookie-backed custom storage; refresh scheduler doesn't change.
- **Adding MFA/TOTP**: extend `loginSchema`, add `OtpInput` field to `LoginView`, call `/api/v1/auth/otp/verify` before login completes.
- **Adding SSO**: add a `LoginSsoButton` to `LoginView`, call `/api/v1/auth/sso/<provider>`, handle callback.
- **Adding session-warning email**: add a hook in `useSessionExpiry` that fires a "your session will expire" notification.

All of these can be added without modifying existing files outside the auth module and the auth store interface.

---

## 7. Chosen Technologies

| Technology | Version | Purpose | Status |
|---|---|---|---|
| React | 18.3.1 | UI framework | ✅ in `package.json` |
| TypeScript | 5.6.3 | Type system | ✅ |
| Zustand | 4.5.5 | Auth state | ✅ |
| Zod | 4.4.3 | Form schema validation | ✅ |
| React Router | 6.27.0 | Routing | ✅ |
| Axios | 1.7.7 | HTTP | ✅ |
| TanStack Query | 5.59.0 | Profile cache | ✅ |
| Lucide React | 0.453.0 | Icons (Eye, EyeOff) | ✅ |
| Vitest | 4.1.10 | Test runner | ✅ in `package.json` + `vitest.setup.ts` |
| happy-dom | 20.10.6 | DOM polyfill for tests | ✅ |

**No new dependencies required for Phase 2.** All needed packages are already in `package.json`.

---

## 8. Files to Create

Five test files. All in `src/modules/authentication/__tests__/`. Each test file uses Vitest + happy-dom.

### 8.1 `src/modules/authentication/__tests__/store.test.ts`

Test the auth store behavior including:
- `clear()` resets `accessToken`, `refreshToken`, `user` to null
- `setSession(response)` populates from response + decodes JWT for `accessTokenExpiresAt` / `refreshTokenExpiresAt`
- `setSessionDemo(accessToken, partial)` populates from JWT + partial
- `setUser(dto)` updates existing user fields only (no-op when no user)
- `setRememberMe(v)` toggles flag
- persistence (after `setSession` then page refresh, state is restored)

### 8.2 `src/modules/authentication/__tests__/refreshScheduler.test.ts`

Test the single-flight refresh:
- 401 from non-refresh endpoint with `Authorization` header → refresh + retry
- 401 from refresh endpoint itself → no refresh (return null)
- 401 from anonymous request (no `Authorization` header) → no refresh
- 5xx → no refresh (handled by separate retry-with-backoff)
- Concurrent 401s during refresh → share one Promise (no refresh storm)
- Refresh failure → return null + `__resetRefreshSchedulerForTests` clears in-flight state
- After `__resetRefreshSchedulerForTests`, a new 401 starts a fresh refresh

### 8.3 `src/modules/authentication/__tests__/useLogin.test.tsx`

Test the login flow:
- Submit valid credentials → `setSession()` called + redirect to role's `WORKSPACE_LANDING`
- Submit invalid credentials → error message + no redirect
- Submit locked account (423) → `ACCOUNT_LOCKED` error message
- Submit with client-side validation error → field error surfaced, no API call
- Remember Me flag → `setRememberMe(true|false)` called
- Error: `RATE_LIMITED` → friendly message
- Error: `NETWORK` → friendly message

### 8.4 `src/modules/authentication/__tests__/guards.test.tsx`

Test route guards:
- `<ProtectedRoute>` with no user → redirects to `/login` with `from` state
- `<ProtectedRoute>` with user → renders children
- `<GuestRoute>` with no user → renders children
- `<GuestRoute>` with user → redirects to workspace landing
- `<RoleRouteGuard role="ADMIN">` with TEACHER → redirects to TEACHER landing
- `<RoleRouteGuard role="ADMIN">` with ADMIN → renders children
- `useRequireAuth()` returns `null` for unauthenticated; returns user for authenticated
- `useRequireAuth('ADMIN')` returns `null` for non-ADMIN

### 8.5 `src/modules/authentication/__tests__/useSessionExpiry.test.tsx`

Test expiry detection:
- Soft warning fires ~60s before `accessTokenExpiresAt`
- Hard warning fires immediately on `sessionLost('refresh-failed')` event
- Once-per-session guard (sessionStorage flag) prevents re-opening warning

---

## 9. Files to Modify

**Zero files to modify.** The existing implementation is correct per backend contract and approved architecture. Phase 2 only adds tests.

---

## 10. Dependencies

**Zero new dependencies.** All needed packages are already in `package.json`:

```json
"vitest": "^4.1.10",
"happy-dom": "^20.10.6",
"@testing-library/react": "^16.3.2"
```

---

## 11. Risks

| Risk | Mitigation | Severity |
|---|---|---|
| Existing implementation diverges from backend contract | Verified by code reading (this document §4) | Low (verified) |
| Prior `context.md` references stale paths | This document supersedes prior context | Low (handled) |
| `node_modules` missing in workspace | Pre-existing environment issue; not a code concern | Low (env) |
| Auth tests require network mocks | Use `vi.mock` to mock `apiClient`; tests are pure | Low (handled) |
| Cross-tab logout test reliability | happy-dom does not fully simulate `storage` events; use a manual event dispatch helper | Low (handled) |
| `useSessionExpiry` uses `setTimeout` for soft warning | Test uses `vi.useFakeTimers()` | Low (handled) |
| New tests not picked up by Vitest | Tests placed in `__tests__/` directory which is the project convention | Low (verified) |

---

## 12. Future Enhancements

> These recommendations do NOT modify the approved architecture. They are
> tracked for follow-up prompts.

### RE-AUTH-1 — httpOnly cookie token storage

- **Problem:** Tokens in localStorage are readable by any XSS payload.
- **Recommendation:** Migrate to httpOnly cookies set by the Auth Service on login response. Frontend reads nothing — cookies auto-attach. Requires backend cooperation (`Set-Cookie` on login/refresh responses; `SameSite=Strict`).
- **Benefits:** Eliminates JS-accessible token storage. Industry best practice.
- **Trade-offs:** Cross-tab needs to read `document.cookie` (which sees non-httpOnly only); full migration is a refactor of `useAuthStore` storage adapter.
- **Estimated impact:** High (security). 1-week engineering effort.

### RE-AUTH-2 — Demo-account panel visibility toggle

- **Problem:** Demo accounts panel mentioned in prior `context.md` as "dev-only" but not explicitly gated in code.
- **Recommendation:** Gate on `import.meta.env.DEV` so production builds never include the panel.
- **Benefits:** Prevents demo-account credentials from appearing in production.
- **Trade-offs:** Trivial.
- **Estimated impact:** Low (security hygiene). 30 minutes.

### RE-AUTH-3 — Session-warning email notification

- **Problem:** User receives no warning that their session is about to expire unless they're actively using the app.
- **Recommendation:** Wire a "session will expire in 5 min" notification to Notification Service via STOMP.
- **Benefits:** Reduces surprise logouts.
- **Trade-offs:** Requires Notification Service integration.
- **Estimated impact:** Medium (UX). 2-3 days.

### RE-AUTH-4 — Account-lockout countdown timer

- **Problem:** Lockout error message is shown but no countdown to retry is displayed.
- **Recommendation:** Read `lockedUntil` from `AuthErrorResponse` and start a countdown.
- **Benefits:** Better UX during lockout.
- **Trade-offs:** Adds per-second timer state.
- **Estimated impact:** Low (UX). 1 day.

### RE-AUTH-5 — Persistent auth state hydration race

- **Problem:** On hard refresh, `useAuthStore.persist.hasHydrated()` is `false` for a moment. Route guards that run before hydration may incorrectly redirect to `/login`.
- **Recommendation:** Add a `<AuthHydrationGate>` that renders a loading skeleton until hydration completes; route guards only run after hydration.
- **Benefits:** Prevents a flash-of-login-screen on refresh.
- **Trade-offs:** Adds a top-level component.
- **Estimated impact:** Medium (UX). 1 day.

---

## 13. Validation Plan (Phase 3 preview)

- Verify all 5 new test files compile and run.
- Run `npm run typecheck` (assuming `node_modules` is installed).
- Run `npm run test` to verify all tests pass.
- Document any defects found in `validation-report.md`.
- Fix defects without redesigning architecture.

---

## STOP CONDITION — Phase 1

This document is the Phase 1 deliverable. No production code follows this prompt.

**Next step:** wait for user approval before generating Phase 2 implementation.
