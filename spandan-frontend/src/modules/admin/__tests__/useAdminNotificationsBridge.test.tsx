import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAdminNotificationsBridge } from '../hooks/useAdminNotificationsBridge';
import { queryClient } from '@/core/state/queryClient';

const createWrapper = () => {
  const testQueryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={testQueryClient}>{children}</QueryClientProvider>
  );
};

vi.mock('@/core/websocket', () => ({
  useStompTopic: vi.fn(),
}));

vi.mock('@/modules/authentication/store', () => ({
  useAuthStore: vi.fn(),
}));

vi.mock('react-router-dom', () => ({
  useLocation: vi.fn(),
}));

import { useStompTopic } from '@/core/websocket';
import { useAuthStore } from '@/modules/authentication/store';
import { useLocation } from 'react-router-dom';

describe('useAdminNotificationsBridge', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    queryClient.clear();
  });

  it('subscribes to STOMP topic for admin user', () => {
    const mockUser = { userId: 'admin-123', role: 'ADMIN', fullName: 'Admin', email: 'admin@example.com' };
    (useAuthStore as vi.Mock).mockReturnValue({ user: mockUser });
    (useLocation as vi.Mock).mockReturnValue({ pathname: '/admin/dashboard' });

    renderHook(() => useAdminNotificationsBridge(), { wrapper: createWrapper() });

    expect(useStompTopic).toHaveBeenCalledWith('/user/admin-123/queue/notifications', expect.any(Function));
  });

  it('does not subscribe when userId is null', () => {
    (useAuthStore as vi.Mock).mockReturnValue({ user: null });
    (useLocation as vi.Mock).mockReturnValue({ pathname: '/admin/dashboard' });

    renderHook(() => useAdminNotificationsBridge(), { wrapper: createWrapper() });

    expect(useStompTopic).toHaveBeenCalledWith(null, expect.any(Function));
  });

  it('invalidates notification queries on event', () => {
    const mockUser = { userId: 'admin-123', role: 'ADMIN', fullName: 'Admin', email: 'admin@example.com' };
    (useAuthStore as vi.Mock).mockReturnValue({ user: mockUser });
    (useLocation as vi.Mock).mockReturnValue({ pathname: '/admin/dashboard' });

    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    renderHook(() => useAdminNotificationsBridge(), { wrapper: createWrapper() });

    const callback = (useStompTopic as vi.Mock).mock.calls[0][1];
    callback({ type: 'NOTIFICATION_CREATED', payload: {} });

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['notifications'] });
  });
});