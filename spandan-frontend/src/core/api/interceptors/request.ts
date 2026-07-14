import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/modules/authentication/store';

/**
 * Request interceptor.
 *
 * Decision D-4 + D-5.
 *   - Synchronously read the access token from `useAuthStore` (no hook context).
 *   - Attach a request id (X-Request-Id) so backend logs can correlate.
 */

let requestCounter = 0;
function nextRequestId(): string {
  requestCounter = (requestCounter + 1) % 1_000_000;
  const rand = Math.random().toString(36).slice(2, 8);
  return `sp-${Date.now().toString(36)}-${requestCounter.toString(36)}-${rand}`;
}

export function installRequestInterceptor(apiClient: AxiosInstance): void {
  apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    if (!config.headers.has('X-Request-Id')) {
      config.headers.set('X-Request-Id', nextRequestId());
    }
    return config;
  });
}