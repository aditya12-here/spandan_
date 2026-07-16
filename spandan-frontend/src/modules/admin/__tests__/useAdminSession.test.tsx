import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAdminSession } from '../hooks/useAdminSession';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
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

describe('useAdminSession', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('returns session data from auth store and location', () => {
    const mockUser = {
      userId: 'admin-123',
      role: 'ADMIN',
      fullName: 'Admin User',
      email: 'admin@example.com',
    };
    (useAuthStore as vi.Mock).mockReturnValue({ user: mockUser });
    (useLocation as vi.Mock).mockReturnValue({ pathname: '/admin/dashboard' });

    const { result } = renderHook(() => useAdminSession(), { wrapper: createWrapper() });

    expect(result.current.userId).toBe('admin-123');
    expect(result.current.role).toBe('ADMIN');
    expect(result.current.fullName).toBe('Admin User');
    expect(result.current.email).toBe('admin@example.com');
    expect(result.current.currentPath).toBe('/admin/dashboard');
    expect(result.current.isLiveControlActive).toBe(false);
  });

  it('detects live control active path', () => {
    const mockUser = {
      userId: 'admin-123',
      role: 'ADMIN',
      fullName: 'Admin User',
      email: 'admin@example.com',
    };
    (useAuthStore as vi.Mock).mockReturnValue({ user: mockUser });
    (useLocation as vi.Mock).mockReturnValue({ pathname: '/admin/live-control/123' });

    const { result } = renderHook(() => useAdminSession(), { wrapper: createWrapper() });

    expect(result.current.isLiveControlActive).toBe(true);
  });

  it('handles missing user gracefully', () => {
    (useAuthStore as vi.Mock).mockReturnValue({ user: null });
    (useLocation as vi.Mock).mockReturnValue({ pathname: '/admin/dashboard' });

    const { result } = renderHook(() => useAdminSession(), { wrapper: createWrapper() });

    expect(result.current.userId).toBeNull();
    expect(result.current.role).toBeNull();
    expect(result.current.fullName).toBe('Admin');
    expect(result.current.email).toBeNull();
  });
});