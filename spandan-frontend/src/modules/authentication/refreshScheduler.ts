import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import type { AuthResponse } from './types';

/**
 * Refresh scheduler — the single shared refresh-on-401 interceptor.
 *
 * Per auth context.md "Session Management — Token refresh strategy":
 *   - Access token still valid: no refresh, reuse until exp - 60s.
 *   - Expired access, refresh valid: refresh + retry the original request.
 *   - Refresh fails: caller decides what to do (typically clear + redirect).
 *   - Concurrent 401s during a refresh: share one in-flight promise (no refresh storm).
 *
 * Design note: we attach to the SHARED apiClient, but the refresh logic itself
 * is independent of axios. If apiClient ever changes (e.g. we add a service worker
 * interceptor), this module keeps working as long as the axios instance is passed in.
 */

interface InFlightRefresh {
  promise: Promise<AuthResponse>;
}

let inFlight: InFlightRefresh | null = null;

/**
 * Run the refresh exactly once; all concurrent callers share the same promise.
 */
function getOrStartRefresh(
  doRefresh: () => Promise<AuthResponse>,
): Promise<AuthResponse> {
  if (inFlight) return inFlight.promise;
  const p = doRefresh().finally(() => {
    inFlight = null;
  });
  inFlight = { promise: p };
  return p;
}

/**
 * Axios response interceptor logic — call from `apiClient.interceptors.response.use`.
 *
 * Returns true if the original request was retried (caller should resolve with the
 * retried response). Returns false if no retry happened (caller should reject the
 * original error as-is).
 */
export async function handle401AndMaybeRefresh(
  err: unknown,
  apiClient: AxiosInstance,
  originalConfig: InternalAxiosRequestConfig,
  doRefresh: () => Promise<AuthResponse>,
  onRefreshed: (res: AuthResponse) => void,
): Promise<unknown | null> {
  // Only attempt refresh on 401 from a real response, not a network error.
  const status = (err as { response?: { status?: number } } | null)?.response?.status;
  if (status !== 401) return null;

  // Don't recurse on the refresh endpoint itself.
  if (originalConfig.url?.includes('/api/v1/auth/refresh')) return null;

  // Don't retry if no Authorization header was sent (the request was anonymous;
  // a 401 here is a real auth failure, not an expired token).
  const sentAuth = Boolean(originalConfig.headers?.Authorization);
  if (!sentAuth) return null;

  try {
    const refreshed = await getOrStartRefresh(doRefresh);
    onRefreshed(refreshed);

    // Retry the original request with the new token.
    originalConfig.headers.set('Authorization', `Bearer ${refreshed.accessToken}`);
    return apiClient.request(originalConfig);
  } catch {
    // Refresh itself failed. Caller decides what to do (clear + redirect).
    return null;
  }
}

/**
 * Helper for tests + future service-worker integration: reset the in-flight cache.
 * Production code never needs this.
 */
export function __resetRefreshSchedulerForTests(): void {
  inFlight = null;
}