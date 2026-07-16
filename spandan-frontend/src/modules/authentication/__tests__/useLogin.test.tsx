/**
 * Integration tests for the `useLogin` hook.
 *
 * Covers the four behaviors documented in the auth context:
 *   1. Valid credentials → setSession + setRememberMe + navigate(role landing).
 *   2. Invalid credentials → error message + no redirect.
 *   3. Locked account (423) → ACCOUNT_LOCKED message.
 *   4. Client-side validation failure → field errors, no API call.
 *
 * `apiClient` is mocked so tests are isolated from the network.
 * `useNavigate` is mocked via MemoryRouter.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuthStore } from '@/core/state/stores/authStore';
import type { AuthResponse } from '../types';

// Mock the apiClient used by `src/modules/authentication/api.ts`.
vi.mock('@/core/api/client', () => {
  const post = vi.fn();
  const get = vi.fn();
  return {
    apiClient: {
      __esModule: true,
      default: { post, get },
      post,
      get,
    },
  };
});

// Mock the navigation helper.
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

import { apiClient } from '@/core/api/client';
import { useLogin } from '../hooks/useLogin';

function makeAuthResponse(role: 'STUDENT' | 'TEACHER' | 'ADMIN'): AuthResponse {
  const exp = Math.floor(Date.now() / 1000) + 900;
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const payload = btoa(JSON.stringify({ role, exp, iat: exp - 900 }))
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  return {
    accessToken: `${header}.${payload}.sig`,
    refreshToken: 'r',
    tokenType: 'Bearer',
    expiresIn: 900,
    user: { id: 'u1', fullName: 'U', email: 'u@example.com', role },
  };
}

function getMockApiClient(): { post: ReturnType<typeof vi.fn> } {
  return apiClient as unknown as { post: ReturnType<typeof vi.fn> };
}

function wrapper({ children }: { children: ReactNode }) {
  return <MemoryRouter initialEntries={['/login']}>{children}</MemoryRouter>;
}

describe('useLogin hook', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: null,
      lastEmail: null,
      rememberMe: false,
    });
    mockNavigate.mockReset();
    const api = getMockApiClient();
    api.post.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('submits valid credentials → setSession + navigate to role landing', async () => {
    const api = getMockApiClient();
    api.post.mockResolvedValueOnce({ data: makeAuthResponse('STUDENT') });

    const { result } = renderHook(() => useLogin(), { wrapper });

    await act(async () => {
      await result.current.submit('u@example.com', 'password123', true);
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith('/api/v1/auth/login', {
      email: 'u@example.com',
      password: 'password123',
    });
    expect(useAuthStore.getState().accessToken).toBeTypeOf('string');
    expect(useAuthStore.getState().user?.role).toBe('STUDENT');
    expect(useAuthStore.getState().rememberMe).toBe(true);
    expect(mockNavigate).toHaveBeenCalledWith('/student/home', { replace: true });
    expect(result.current.error).toBeNull();
  });

  it('navigates to teacher landing for TEACHER role', async () => {
    const api = getMockApiClient();
    api.post.mockResolvedValueOnce({ data: makeAuthResponse('TEACHER') });

    const { result } = renderHook(() => useLogin(), { wrapper });

    await act(async () => {
      await result.current.submit('t@example.com', 'password123', false);
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(mockNavigate).toHaveBeenCalledWith('/teacher/dashboard', { replace: true });
    expect(useAuthStore.getState().rememberMe).toBe(false);
  });

  it('navigates to admin landing for ADMIN role', async () => {
    const api = getMockApiClient();
    api.post.mockResolvedValueOnce({ data: makeAuthResponse('ADMIN') });

    const { result } = renderHook(() => useLogin(), { wrapper });

    await act(async () => {
      await result.current.submit('a@example.com', 'password123', true);
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(mockNavigate).toHaveBeenCalledWith('/admin/dashboard', { replace: true });
  });

  it('sets a human-readable error for INVALID_CREDENTIALS', async () => {
    const api = getMockApiClient();
    api.post.mockRejectedValueOnce({
      response: { status: 401, data: { code: 'INVALID_CREDENTIALS', message: 'bad creds' } },
    });

    const { result } = renderHook(() => useLogin(), { wrapper });

    await act(async () => {
      await result.current.submit('u@example.com', 'password123', false);
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBe('Email or password is incorrect.');
    expect(mockNavigate).not.toHaveBeenCalled();
    expect(useAuthStore.getState().accessToken).toBeNull();
  });

  it('sets a human-readable error for ACCOUNT_LOCKED (423)', async () => {
    const api = getMockApiClient();
    api.post.mockRejectedValueOnce({
      response: { status: 423, data: { code: 'ACCOUNT_LOCKED', message: 'locked' } },
    });

    const { result } = renderHook(() => useLogin(), { wrapper });

    await act(async () => {
      await result.current.submit('u@example.com', 'password123', false);
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toMatch(/temporarily locked/i);
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('handles a network error (no response)', async () => {
    const api = getMockApiClient();
    api.post.mockRejectedValueOnce(new Error('Network down'));

    const { result } = renderHook(() => useLogin(), { wrapper });

    await act(async () => {
      await result.current.submit('u@example.com', 'password123', false);
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toMatch(/can't reach the server/i);
  });

  it('surfaces field errors and does not call the API when client validation fails', async () => {
    const api = getMockApiClient();
    const { result } = renderHook(() => useLogin(), { wrapper });

    await act(async () => {
      await result.current.submit('not-an-email', 'short', false);
    });

    expect(api.post).not.toHaveBeenCalled();
    expect(result.current.fieldErrors.email).toBeDefined();
    expect(result.current.fieldErrors.password).toBeDefined();
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  it('toggles isLoading across the request lifecycle', async () => {
    const api = getMockApiClient();
    let resolvePost!: (v: unknown) => void;
    api.post.mockReturnValueOnce(
      new Promise((resolve) => {
        resolvePost = resolve;
      }),
    );

    const { result } = renderHook(() => useLogin(), { wrapper });

    // Kick off the submission. Don't await — we need to observe isLoading=true
    // while the mocked Promise is still pending.
    let submitPromise: Promise<void> = Promise.resolve();
    act(() => {
      submitPromise = result.current.submit('u@example.com', 'password123', false);
    });
    expect(result.current.isLoading).toBe(true);

    // Resolve the mocked POST and let the hook settle.
    await act(async () => {
      resolvePost({ data: makeAuthResponse('STUDENT') });
      await submitPromise;
    });
    expect(result.current.isLoading).toBe(false);
  });
});
