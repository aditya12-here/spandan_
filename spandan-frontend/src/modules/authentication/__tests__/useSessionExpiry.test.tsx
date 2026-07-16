/**
 * Integration tests for the `useSessionExpiry` hook.
 *
 * Covers the three behaviors documented in the auth context:
 *   1. Soft warning fires when access token expiry is within 60 seconds.
 *   2. Soft warning does not fire when expiry is far in the future.
 *   3. No warning state when no user is present.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAuthStore } from '@/core/state/stores/authStore';
import { useSessionExpiry } from '../hooks/useSessionExpiry';

beforeEach(() => {
  localStorage.clear();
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
  vi.useRealTimers();
});

describe('useSessionExpiry', () => {
  it('returns null when no user is present', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useSessionExpiry());
    expect(result.current).toBeNull();
  });

  it('returns null when user has no accessTokenExpiresAt', () => {
    vi.useFakeTimers();
    useAuthStore.setState({
      user: {
        userId: 'u1',
        email: 'u@example.com',
        fullName: 'U',
        role: 'STUDENT',
        accessTokenExpiresAt: null,
        refreshTokenExpiresAt: null,
      },
    });
    const { result } = renderHook(() => useSessionExpiry());
    expect(result.current).toBeNull();
  });

  it('returns "soft" immediately when access token already expired (< 60s remaining)', () => {
    const now = new Date('2026-07-14T10:00:00Z').getTime();
    vi.useFakeTimers();
    vi.setSystemTime(now);

    useAuthStore.setState({
      user: {
        userId: 'u1',
        email: 'u@example.com',
        fullName: 'U',
        role: 'STUDENT',
        accessTokenExpiresAt: now + 5_000, // expires in 5 seconds
        refreshTokenExpiresAt: now + 7 * 24 * 60 * 60 * 1000,
      },
    });

    const { result } = renderHook(() => useSessionExpiry());
    expect(result.current).toBe('soft');
  });

  it('does not warn when expiry is far in the future (> 60s)', () => {
    const now = new Date('2026-07-14T10:00:00Z').getTime();
    vi.useFakeTimers();
    vi.setSystemTime(now);

    useAuthStore.setState({
      user: {
        userId: 'u1',
        email: 'u@example.com',
        fullName: 'U',
        role: 'STUDENT',
        accessTokenExpiresAt: now + 60 * 60 * 1000, // expires in 1 hour
        refreshTokenExpiresAt: now + 7 * 24 * 60 * 60 * 1000,
      },
    });

    const { result } = renderHook(() => useSessionExpiry());
    expect(result.current).toBeNull();
  });

  it('transitions to "soft" when the 60-second threshold passes', () => {
    const now = new Date('2026-07-14T10:00:00Z').getTime();
    const expiresAt = now + 120_000; // expires in 120s
    vi.useFakeTimers();
    vi.setSystemTime(now);

    useAuthStore.setState({
      user: {
        userId: 'u1',
        email: 'u@example.com',
        fullName: 'U',
        role: 'STUDENT',
        accessTokenExpiresAt: expiresAt,
        refreshTokenExpiresAt: expiresAt - 900_000 + 7 * 24 * 60 * 60 * 1000,
      },
    });

    const { result } = renderHook(() => useSessionExpiry());
    expect(result.current).toBeNull();

    // The hook schedules a setTimeout(msUntilWarn, ...). Advance fake
    // time by 60s+ so the timer fires and setWarning('soft') is called.
    act(() => {
      vi.advanceTimersByTime(60_001);
    });

    expect(result.current).toBe('soft');
  });

  it('clears the warning when the user logs out (user becomes null)', () => {
    const now = new Date('2026-07-14T10:00:00Z').getTime();
    vi.useFakeTimers();
    vi.setSystemTime(now);

    useAuthStore.setState({
      user: {
        userId: 'u1',
        email: 'u@example.com',
        fullName: 'U',
        role: 'STUDENT',
        accessTokenExpiresAt: now + 5_000,
        refreshTokenExpiresAt: null,
      },
    });

    const { result } = renderHook(() => useSessionExpiry());
    expect(result.current).toBe('soft');

    act(() => {
      useAuthStore.setState({ user: null });
    });
    expect(result.current).toBeNull();
  });
});
