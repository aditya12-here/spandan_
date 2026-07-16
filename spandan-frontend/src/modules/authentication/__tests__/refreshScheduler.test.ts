/**
 * Unit tests for `handle401AndMaybeRefresh` (single-flight refresh-on-401).
 *
 * Verifies the five behaviors documented in the auth context:
 *   1. 401 from a real response + sent Authorization + not the refresh endpoint
 *      → refresh + retry.
 *   2. 401 from the refresh endpoint itself → no refresh (return null).
 *   3. 401 from an anonymous request (no Authorization header) → no refresh.
 *   4. Non-401 statuses → return null (no refresh attempted).
 *   5. Concurrent 401s during a refresh → share one in-flight Promise.
 *   6. Refresh failure → return null.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import {
  handle401AndMaybeRefresh,
  __resetRefreshSchedulerForTests,
} from '../refreshScheduler';
import type { AuthResponse } from '../types';

function makeAxiosError(status: number, hasAuthHeader = true): AxiosError {
  const err = new Error('Request failed') as AxiosError;
  (err as unknown as { response: unknown }).response = { status };
  (err as unknown as { config: unknown }).config = {
    url: '/api/v1/some/endpoint',
    headers: hasAuthHeader ? { Authorization: 'Bearer x' } : {},
  };
  return err;
}

function makeConfig(url: string, hasAuthHeader = true): InternalAxiosRequestConfig {
  return {
    url,
    headers: { ...(hasAuthHeader ? { Authorization: 'Bearer x' } : {}) },
  } as unknown as InternalAxiosRequestConfig;
}

function makeRefreshedResponse(): AuthResponse {
  return {
    accessToken: 'new-access',
    refreshToken: 'new-refresh',
    tokenType: 'Bearer',
    expiresIn: 900,
    user: {
      id: 'u1',
      fullName: 'U',
      email: 'u@example.com',
      role: 'STUDENT',
    },
  };
}

function makeApiClientStub(): AxiosInstance {
  return {
    request: vi.fn().mockResolvedValue({ data: { retried: true } }),
  } as unknown as AxiosInstance;
}

describe('refresh scheduler — handle401AndMaybeRefresh', () => {
  beforeEach(() => {
    __resetRefreshSchedulerForTests();
  });

  afterEach(() => {
    __resetRefreshSchedulerForTests();
    vi.restoreAllMocks();
  });

  it('refreshes + retries on 401 with Authorization and a non-refresh URL', async () => {
    const apiClient = makeApiClientStub();
    const refreshed = makeRefreshedResponse();
    const doRefresh = vi.fn().mockResolvedValue(refreshed);
    const onRefreshed = vi.fn();

    const result = await handle401AndMaybeRefresh(
      makeAxiosError(401, true),
      apiClient,
      makeConfig('/api/v1/sessions'),
      doRefresh,
      onRefreshed,
    );

    expect(doRefresh).toHaveBeenCalledTimes(1);
    expect(onRefreshed).toHaveBeenCalledWith(refreshed);
    expect(apiClient.request).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ data: { retried: true } });
  });

  it('returns null (no retry) when status is not 401', async () => {
    const apiClient = makeApiClientStub();
    const doRefresh = vi.fn();
    const onRefreshed = vi.fn();

    const result = await handle401AndMaybeRefresh(
      makeAxiosError(500, true),
      apiClient,
      makeConfig('/api/v1/sessions'),
      doRefresh,
      onRefreshed,
    );

    expect(doRefresh).not.toHaveBeenCalled();
    expect(onRefreshed).not.toHaveBeenCalled();
    expect(apiClient.request).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });

  it('returns null (no retry) for 401 on the refresh endpoint itself', async () => {
    const apiClient = makeApiClientStub();
    const doRefresh = vi.fn();

    const result = await handle401AndMaybeRefresh(
      makeAxiosError(401, true),
      apiClient,
      makeConfig('/api/v1/auth/refresh'),
      doRefresh,
      vi.fn(),
    );

    expect(doRefresh).not.toHaveBeenCalled();
    expect(apiClient.request).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });

  it('returns null (no retry) for 401 from an anonymous request', async () => {
    const apiClient = makeApiClientStub();
    const doRefresh = vi.fn();

    const result = await handle401AndMaybeRefresh(
      makeAxiosError(401, false),
      apiClient,
      makeConfig('/api/v1/sessions', false),
      doRefresh,
      vi.fn(),
    );

    expect(doRefresh).not.toHaveBeenCalled();
    expect(apiClient.request).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });

  it('returns null (no retry) when refresh itself fails', async () => {
    const apiClient = makeApiClientStub();
    const doRefresh = vi.fn().mockRejectedValue(new Error('refresh failed'));

    const result = await handle401AndMaybeRefresh(
      makeAxiosError(401, true),
      apiClient,
      makeConfig('/api/v1/sessions'),
      doRefresh,
      vi.fn(),
    );

    expect(doRefresh).toHaveBeenCalledTimes(1);
    expect(apiClient.request).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });

  it('shares a single in-flight refresh across concurrent 401s (no refresh storm)', async () => {
    const apiClient = makeApiClientStub();
    const refreshed = makeRefreshedResponse();
    let resolveRefresh: (v: AuthResponse) => void = () => undefined;
    const doRefresh = vi.fn(
      () =>
        new Promise<AuthResponse>((resolve) => {
          resolveRefresh = resolve;
        }),
    );
    const onRefreshed = vi.fn();

    const p1 = handle401AndMaybeRefresh(
      makeAxiosError(401, true),
      apiClient,
      makeConfig('/api/v1/sessions'),
      doRefresh,
      onRefreshed,
    );
    const p2 = handle401AndMaybeRefresh(
      makeAxiosError(401, true),
      apiClient,
      makeConfig('/api/v1/students'),
      doRefresh,
      onRefreshed,
    );
    const p3 = handle401AndMaybeRefresh(
      makeAxiosError(401, true),
      apiClient,
      makeConfig('/api/v1/analytics'),
      doRefresh,
      onRefreshed,
    );

    // Still pending — no refresh has completed.
    expect(doRefresh).toHaveBeenCalledTimes(1);
    expect(apiClient.request).not.toHaveBeenCalled();

    // Resolve the single shared refresh.
    resolveRefresh(refreshed);
    const results = await Promise.all([p1, p2, p3]);

    expect(onRefreshed).toHaveBeenCalledTimes(1);
    expect(apiClient.request).toHaveBeenCalledTimes(3);
    expect(results[0]).toEqual({ data: { retried: true } });
    expect(results[1]).toEqual({ data: { retried: true } });
    expect(results[2]).toEqual({ data: { retried: true } });
  });

  it('after a failed refresh, a subsequent 401 starts a new refresh', async () => {
    const apiClient = makeApiClientStub();
    const refreshed = makeRefreshedResponse();
    const doRefresh = vi
      .fn<() => Promise<AuthResponse>>()
      .mockRejectedValueOnce(new Error('first refresh failed'))
      .mockResolvedValueOnce(refreshed);

    // First 401: refresh fails, no retry.
    const r1 = await handle401AndMaybeRefresh(
      makeAxiosError(401, true),
      apiClient,
      makeConfig('/api/v1/sessions'),
      doRefresh,
      vi.fn(),
    );
    expect(r1).toBeNull();

    // Second 401 (after the first refresh's finally cleared in-flight): new refresh.
    const r2 = await handle401AndMaybeRefresh(
      makeAxiosError(401, true),
      apiClient,
      makeConfig('/api/v1/sessions'),
      doRefresh,
      vi.fn(),
    );
    expect(doRefresh).toHaveBeenCalledTimes(2);
    expect(r2).toEqual({ data: { retried: true } });
  });
});
