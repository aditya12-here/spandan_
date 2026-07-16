/**
 * Unit tests for `useStudentNotificationsBridge`.
 *
 * Verifies:
 *   - subscribes to the per-user notification topic when authenticated
 *   - invalidates `queryKeys.notifications.all` when a message arrives
 *   - does not invalidate when no user is present
 *   - does not invalidate on the initial render (no message yet)
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';

import { useAuthStore } from '@/core/state/stores/authStore';

// Mock the websocket hook so we can drive `lastMessage` from tests.
let capturedTopic: string | null = null;
let lastMessageRef: { current: unknown } = { current: null };
const useStompTopicMock = vi.fn((topic: string) => {
  capturedTopic = topic;
  return {
    lastMessage: lastMessageRef.current,
    receivedAt: null,
    connection: 'connected' as const,
  };
});
vi.mock('@/core/websocket', () => ({
  useStompTopic: useStompTopicMock,
}));

// Mock queryClient.
const mockInvalidateQueries = vi.fn();
vi.mock('@/core/state/queryClient', () => ({
  queryClient: {
    invalidateQueries: (...args: unknown[]) => mockInvalidateQueries(...args),
  },
}));

import { useStudentNotificationsBridge } from '../useStudentNotificationsBridge';
import { queryKeys } from '@/core/api/queryKeys';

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

describe('useStudentNotificationsBridge', () => {
  beforeEach(() => {
    localStorage.clear();
    capturedTopic = null;
    lastMessageRef = { current: null };
    mockInvalidateQueries.mockReset();
    useStompTopicMock.mockClear();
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

  it('subscribes to /user/{userId}/queue/notifications when authenticated', () => {
    seedAuth();
    renderHook(() => useStudentNotificationsBridge());
    expect(capturedTopic).toBe('/user/u1/queue/notifications');
  });

  it('does not call invalidate on initial render (no message yet)', () => {
    seedAuth();
    renderHook(() => useStudentNotificationsBridge());
    expect(mockInvalidateQueries).not.toHaveBeenCalled();
  });

  it('invalidates the notifications query key when a STOMP message arrives', () => {
    seedAuth();
    const { rerender } = renderHook(() => useStudentNotificationsBridge());

    // Simulate a new STOMP message arriving.
    lastMessageRef = { current: { id: 'n1', title: 'hi' } };
    rerender();

    expect(mockInvalidateQueries).toHaveBeenCalledTimes(1);
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: queryKeys.notifications.all,
    });
  });

  it('passes a disabled sentinel topic when no user is present', () => {
    renderHook(() => useStudentNotificationsBridge());
    expect(capturedTopic).toBe('__disabled__');
  });
});
