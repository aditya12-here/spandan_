import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useCan } from '../hooks/useCan';
import { useAuthStore } from '@/core/state/stores/authStore';

describe('useCan', () => {
  beforeEach(() => {
    useAuthStore.getState().clear();
  });

  it('returns false when no user is authenticated', () => {
    const { result } = renderHook(() => useCan('session:view'));
    expect(result.current).toBe(false);
  });

  it('returns true when authenticated user has the permission', () => {
    useAuthStore.getState().setSessionDemo('fake-token', {
      userId: '1',
      email: 'teacher@test.com',
      role: 'TEACHER',
    });
    const { result } = renderHook(() => useCan('session:create'));
    expect(result.current).toBe(true);
  });

  it('returns false when authenticated user lacks the permission', () => {
    useAuthStore.getState().setSessionDemo('fake-token', {
      userId: '2',
      email: 'student@test.com',
      role: 'STUDENT',
    });
    const { result } = renderHook(() => useCan('session:create'));
    expect(result.current).toBe(false);
  });

  it('re-evaluates when user changes', () => {
    const { result, rerender } = renderHook(() => useCan('session:create'));

    useAuthStore.getState().setSessionDemo('fake-token', {
      userId: '3',
      email: 'admin@test.com',
      role: 'ADMIN',
    });
    rerender();
    expect(result.current).toBe(true);
  });
});
