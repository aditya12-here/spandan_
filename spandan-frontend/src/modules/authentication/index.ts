// Public API for the Authentication module.
//
// The module owns:
//   - authStore (tokens, user, last email)
//   - api helpers (login, logout, refresh, fetchProfile)
//   - hooks (useLogin, useLogout, useProfile, useSessionExpiry, etc.)
//   - types + endpoints + validation
//   - LoginView / ForgotPasswordView / OtpView
//   - PasswordField / OtpInput / SessionExpiredDialog / RememberMeCheckbox
//   - Route guards (ProtectedRoute, GuestRoute, RoleRouteGuard)
//
// The module does NOT own:
//   - API calls (delegated to core/api/client)
//   - Layout chrome (provided by core/layout)
//   - Permission helpers (provided by common/permissions)

export { useAuthStore } from './store';
export type { SpandanRole, AuthUser } from './store';

export { AUTH_ENDPOINTS } from './endpoints';
export type { AuthEndpoint } from './endpoints';

export type {
  LoginRequest,
  RefreshTokenRequest,
  LogoutRequest,
  AuthUserDto,
  AuthResponse,
  AuthErrorResponse,
  AuthInterceptorConfig,
} from './types';

export {
  validateLogin,
  validateLoginForm,
  mapAuthError,
} from './validation';
export type { ValidationResult } from './validation';

export { login, logout, refresh, fetchProfile, toAuthError } from './api';

export {
  handle401AndMaybeRefresh,
  __resetRefreshSchedulerForTests,
} from './refreshScheduler';

export { useLogin } from './hooks/useLogin';
export { useLogout } from './hooks/useLogout';
export { useProfile } from './hooks/useProfile';
export { useSessionExpiry } from './hooks/useSessionExpiry';
export { useForgotPassword } from './hooks/useForgotPassword';
export { useOtp } from './hooks/useOtp';

// Route guards — re-exported from core/routing for backward compat.
export { AuthGuard as ProtectedRoute, GuestGuard as GuestRoute, RoleGuard as RoleRouteGuard, useRequireAuth } from '@/core/routing';

// Views
export { LoginView } from './views/LoginView';
export { ForgotPasswordView } from './views/ForgotPasswordView';
export { OtpView } from './views/OtpView';

// Components
export { PasswordField } from './components/PasswordField';
export { OtpInput } from './components/OtpInput';
export { SessionExpiredDialog } from './components/SessionExpiredDialog';
export { RememberMeCheckbox } from './components/RememberMeCheckbox';

// Auth layout
export { AuthLayout } from './AuthLayout';