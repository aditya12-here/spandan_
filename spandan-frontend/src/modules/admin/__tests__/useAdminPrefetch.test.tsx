import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAdminPrefetch } from '../hooks/useAdminPrefetch';
import { queryClient } from '@/core/state/queryClient';

const createWrapper = () => {
  const testQueryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={testQueryClient}>{children}</QueryClientProvider>
  );
};

vi.mock('@/modules/authentication/store', () => ({
  useAuthStore: vi.fn(),
}));

vi.mock('react-router-dom', () => ({
  useLocation: vi.fn(),
}));

import { useAuthStore } from '@/modules/authentication/store';
import { useLocation } from 'react-router-dom';

describe('useAdminPrefetch', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    queryClient.clear();
  });

  it('prefetches platform metrics, review queue, and unread count when userId exists', async () => {
    const mockUser = { userId: 'admin-123', role: 'ADMIN', fullName: 'Admin', email: 'admin@example.com' };
    (useAuthStore as vi.Mock).mockReturnValue({ user: mockUser });
    (useLocation as vi.Mock).mockReturnValue({ pathname: '/admin/dashboard' });

    const prefetchSpy = vi.spyOn(queryClient, 'prefetchQuery');

    renderHook(() => useAdminPrefetch(), { wrapper: createWrapper() });

    // Wait for effects to run
    await vi.waitFor(() => expect(prefetchSpy).toHaveBeenCalledTimes(3));

    expect(prefetchSpy).toHaveBeenCalledWith(expect.objectContaining({
      queryKey: expect.arrayContaining(['analytics', 'platform']),
    }));
    expect(prefetchSpy).toHaveBeenCalledWith(expect.objectContaining({
      queryKey: ['review', 'queue'],
    }));
    expect(prefetchSpy).toHaveBeenCalledWith(expect.objectContaining({
      queryKey: ['notifications', 'unread-count'],
    }));
  });

  it('does not prefetch when userId is null', () => {
    (useAuthStore as vi.Mock).mockReturnValue({ user: null });
    (useLocation as vi.Mock).mockReturnValue({ pathname: '/admin/dashboard' });

    const prefetchSpy = vi.spyOn(queryClient, 'prefetchQuery');

    renderHook(() => useAdminPrefetch(), { wrapper: createWrapper() });

    expect(prefetchSpy).not.toHaveBeenCalled();
  });
});