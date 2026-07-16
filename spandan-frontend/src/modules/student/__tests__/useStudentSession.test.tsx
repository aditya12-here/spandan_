/**
 * Unit tests for `useStudentSession`.
 *
 * Verifies the typed facade:
 *   - returns the expected shape
 *   - derives `isLiveSessionActive` from the current pathname
 *   - exposes `activeSessionId` from the `:sessionId` route param
 *   - returns nulls for an unauthenticated store
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { ReactNode } from 'react';

import { useAuthStore } from '@/core/state/stores/authStore';

import { useStudentSession } from '../useStudentSession';

function wrapper(initialPath: string, routePath?: string) {
  // If a `routePath` is provided, declare it so `useParams` resolves.
  // The hook reads `useLocation().pathname`, which `MemoryRouter`
  // populates from `initialEntries`.
  const Component = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[initialPath]}>
      {routePath ? (
        <Routes>
          <Route path={routePath} element={children} />
        </Routes>
      ) : (
        children
      )}
    </MemoryRouter>
  );
  Component.displayName = 'TestWrapper';
  return Component;
}

function seedAuth(overrides: Partial<{ userId: string; role: 'STUDENT' | 'TEACHER' | 'ADMIN' }> = {}) {
  useAuthStore.setState({
    accessToken: 't',
    refreshToken: 'r',
    user: {
      userId: overrides.userId ?? 'u1',
      email: 'u@example.com',
      fullName: 'U',
      role: overrides.role ?? 'STUDENT',
      accessTokenExpiresAt: null,
      refreshTokenExpiresAt: null,
    },
    lastEmail: null,
    rememberMe: false,
  });
}

describe('useStudentSession', () => {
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
  });

  it('returns the expected shape with nulls for an unauthenticated store', () => {
    const { result } = renderHook(() => useStudentSession(), { wrapper: wrapper('/student/home') });
    expect(result.current).toEqual({
      userId: null,
      role: null,
      fullName: null,
      email: null,
      currentPath: '/student/home',
      isLiveSessionActive: false,
      activeSessionId: null,
    });
  });

  it('returns the userId, role, fullName, and email for an authenticated student', () => {
    seedAuth({ userId: 'u42', role: 'STUDENT' });
    const { result } = renderHook(() => useStudentSession(), { wrapper: wrapper('/student/home') });
    expect(result.current.userId).toBe('u42');
    expect(result.current.role).toBe('STUDENT');
    expect(result.current.fullName).toBe('U');
    expect(result.current.email).toBe('u@example.com');
    expect(result.current.currentPath).toBe('/student/home');
  });

  it('marks the live session as active and exposes the sessionId from the route param', () => {
    seedAuth({ userId: 'u1', role: 'STUDENT' });
    const { result } = renderHook(() => useStudentSession(), {
      wrapper: wrapper('/student/live-session/abc-123', '/student/live-session/:sessionId'),
    });
    expect(result.current.isLiveSessionActive).toBe(true);
    expect(result.current.activeSessionId).toBe('abc-123');
  });

  it('keeps isLiveSessionActive false on non-live paths', () => {
    seedAuth({ userId: 'u1', role: 'STUDENT' });
    const { result } = renderHook(() => useStudentSession(), { wrapper: wrapper('/student/analytics') });
    expect(result.current.isLiveSessionActive).toBe(false);
    expect(result.current.activeSessionId).toBeNull();
  });
});
