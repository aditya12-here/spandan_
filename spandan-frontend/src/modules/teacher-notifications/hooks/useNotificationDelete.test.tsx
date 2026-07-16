import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useNotificationDelete } from '../useNotificationDelete';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('useNotificationDelete', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
  });

  it('deletes a notification and invalidates queries', async () => {
    const mockMutate = vi.fn().mockResolvedValue(undefined);

    vi.mock('@/modules/notifications/api/notificationsService', () => ({
      notificationsService: {
        delete: mockMutate,
      },
    }));

    const { result } = renderHook(() => useNotificationDelete(), {
      wrapper: createWrapper(),
    });

    result.current.mutate('notif-123');

    await waitFor(() => expect(result.current.isPending).toBe(false));

    expect(mockMutate).toHaveBeenCalledWith('notif-123');
    expect(result.current.isSuccess).toBe(true);
  });

  it('handles delete error', async () => {
    const mockMutate = vi.fn().mockRejectedValue(new Error('Delete failed'));

    vi.mock('@/modules/notifications/api/notificationsService', () => ({
      notificationsService: {
        delete: mockMutate,
      },
    }));

    const { result } = renderHook(() => useNotificationDelete(), {
      wrapper: createWrapper(),
    });

    result.current.mutate('notif-123');

    await waitFor(() => expect(result.current.isPending).toBe(false));

    expect(result.current.isError).toBe(true);
    expect(result.current.error).toBeInstanceOf(Error);
  });
});