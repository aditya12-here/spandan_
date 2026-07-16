/**
 * Unit tests for `useStudentPrefetch`.
 *
 * Verifies:
 *   - prefetch is a no-op when no user is authenticated
 *   - prefetch warms the analytics + notifications query keys
 *   - prefetch returns a stable callback (useCallback reference equality)
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import type { ReactNode } from 'react';

import { useAuthStore } from '@/core/state/stores/authStore';

// Mock the queryClient so we can observe prefetchQuery calls.
const mockPrefetchQuery = vi.fn();
const mockFetchQuery = vi.fn();
vi.mock('@/core/state/queryClient', () => ({
  queryClient: {
    prefetchQuery: (...args: unknown[]) => mockPrefetchQuery(...args),
    fetchQuery: (...args: unknown[]) => mockFetchQuery(...args),
  },
}));

// Mock the analytics service so the prefetch doesn't actually call the API.
vi.mock('@/modules/student/api/analyticsService', () => ({
  studentAnalyticsService: {
    metrics: vi.fn().mockResolvedValue({ accuracy: 0, participation: 0 }),
    leaderboard: vi.fn().mockResolvedValue({ items: [], nextCursor: null }),
  },
}));

import { useStudentPrefetch } from '../useStudentPrefetch';

function wrapper({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

function seedAuth() {
  useAuthStore.setState({
    accessToken: 't',
    refreshToken: 'r',
    user: {
      userId: 'u1',
      email: 'u@example.com',
      fullName: 'U',
      role: 'STUDENT',
      accessTokenExpiresAt: null,
      refreshTokenExpiresAt: null,
    },
    lastEmail: null,
    rememberMe: false,
  });
}

describe('useStudentPrefetch', () => {
  beforeEach(() => {
    localStorage.clear();
    mockPrefetchQuery.mockReset();
    mockFetchQuery.mockReset();
    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: null,
      lastEmail: null,
      rememberMe: false,
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('returns a no-op prefetch when no user is authenticated', () => {
    const { result } = renderHook(() => useStudentPrefetch(), { wrapper });
    act(() => {
      result.current.prefetch();
    });
    expect(mockPrefetchQuery).not.toHaveBeenCalled();
    expect(mockFetchQuery).not.toHaveBeenCalled();
  });

  it('warms the analytics and notifications query keys when authenticated', () => {
    seedAuth();
    const { result } = renderHook(() => useStudentPrefetch(), { wrapper });
    act(() => {
      result.current.prefetch();
    });

    // Three calls: two via prefetchQuery (metrics, leaderboard) and one
    // via fetchQuery (unreadCount). The unread count uses fetchQuery
    // so the result is cached for synchronous re-renders.
    expect(mockPrefetchQuery).toHaveBeenCalledTimes(2);
    expect(mockFetchQuery).toHaveBeenCalledTimes(1);

    // Spot-check that the student-metrics call uses the right userId.
    const metricsCall = mockPrefetchQuery.mock.calls.find((call) =>
      Array.isArray(call[0]) &&
      (call[0] as unknown[]).length >= 3 &&
      JSON.stringify(call[0]).includes('analytics'),
    );
    expect(metricsCall).toBeDefined();
    const firstArg = metricsCall?.[0] as { queryKey?: unknown[] };
    expect(firstArg?.queryKey).toContain('u1');
  });

  it('returns a stable callback reference across re-renders', () => {
    seedAuth();
    const { result, rerender } = renderHook(() => useStudentPrefetch(), { wrapper });
    const first = result.current.prefetch;
    rerender();
    const second = result.current.prefetch;
    expect(first).toBe(second);
  });
});
