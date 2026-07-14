import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/modules/authentication/store';
import { handle401AndMaybeRefresh } from '@/modules/authentication/refreshScheduler';
import { refresh as refreshTokens } from '@/modules/authentication/api';
import { normalizeApiError } from '../errors';

/**
 * Response interceptor.
 *
 * Decision D-3 + D-12.
 *   - On 401 (with auth header sent and not the refresh endpoint), try
 *     a single-flight refresh; on success retry, on failure clear.
 *   - 5xx (502/503/504) errors are retried with exponential backoff.
 *   - 4xx (other than 401/408/429) and network failures are normalized
 *     to `ApiError` and rejected.
 *   - 429 surfaces `Retry-After` so the caller can show a backoff.
 *
 * The session-lost event channel is exposed for `SessionExpiredDialog`.
 */

type SessionLostReason = 'refresh-failed' | 'revoked';
type SessionLostListener = (reason: SessionLostReason) => void;

const sessionLostListeners = new Set<SessionLostListener>();

export function onSessionLost(listener: SessionLostListener): () => void {
  sessionLostListeners.add(listener);
  return () => {
    sessionLostListeners.delete(listener);
  };
}

function emitSessionLost(reason: SessionLostReason): void {
  for (const l of sessionLostListeners) l(reason);
}

/** Statuses that should be retried (transient server failures). */
const RETRYABLE_5XX = new Set([502, 503, 504]);

/** Backoff schedule — 2 retries max. */
const BACKOFF_MS = [250, 750] as const;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function shouldRetry(status: number): boolean {
  return status === 0 /* network */ || RETRYABLE_5XX.has(status);
}

export function installResponseInterceptor(apiClient: AxiosInstance): void {
  apiClient.interceptors.response.use(
    (res) => res,
    async (err: AxiosError) => {
      const config = err?.config as
        | (InternalAxiosRequestConfig & {
            metadata?: { __retryCount?: number; __noRetry?: boolean };
          })
        | undefined;

      // Cancel a retry that was aborted by a caller (e.g. component
      // unmount). The request was already in-flight; reject so TanStack
      // Query can clean up.
      if ((err as { code?: string }).code === 'ERR_CANCELED') {
        return Promise.reject(normalizeApiError(err));
      }

      if (!config) {
        if (err?.response?.status === 401) {
          useAuthStore.getState().clear();
          emitSessionLost('refresh-failed');
        }
        return Promise.reject(normalizeApiError(err));
      }

      // Axios's `InternalAxiosRequestConfig` doesn't expose `metadata` by
      // default; we attach it via a cast. This is the standard way to pass
      // arbitrary metadata through Axios request lifecycle.
      const cfg = config as InternalAxiosRequestConfig & {
        metadata?: { __retryCount?: number; __noRetry?: boolean };
      };
      const status = err.response?.status ?? 0;
      const attempt = cfg.metadata?.__retryCount ?? 0;

      // 401 → single-flight refresh + retry (handled by refreshScheduler)
      if (status === 401) {
        const retried = await handle401AndMaybeRefresh(
          err,
          apiClient,
          config,
          async () => {
            const refreshToken = useAuthStore.getState().refreshToken;
            if (!refreshToken) throw new Error('No refresh token available');
            return refreshTokens({ refreshToken });
          },
          (response) => {
            useAuthStore.getState().setSession(response);
          },
        );
        if (retried) return retried;
        useAuthStore.getState().clear();
        emitSessionLost('refresh-failed');
        return Promise.reject(normalizeApiError(err));
      }

      // 5xx (and network) → idempotent retry with backoff
      if (!cfg.metadata?.__noRetry && shouldRetry(status) && attempt < BACKOFF_MS.length) {
        const wait = BACKOFF_MS[attempt] ?? 0;
        await delay(wait);
        try {
          return await apiClient.request({
            ...config,
            metadata: { ...(cfg.metadata ?? {}), __retryCount: attempt + 1 },
          } as InternalAxiosRequestConfig);
        } catch (nextErr) {
          return Promise.reject(normalizeApiError(nextErr));
        }
      }

      return Promise.reject(normalizeApiError(err));
    },
  );
}