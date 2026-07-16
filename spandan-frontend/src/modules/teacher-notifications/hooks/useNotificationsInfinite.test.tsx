import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useNotificationsInfinite } from '../hooks/useNotificationsInfinite';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

const mockApiClient = {
  get: vi.fn(),
  delete: vi.fn(),
  patch: vi.fn(),
  post: vi.fn(),
};

vi.mock('@/core/api/client', () => ({
  apiClient: mockApiClient,
}));

vi.mock('@/core/api/errors', () => ({
  normalizeApiError: vi.fn((err) => err),
}));

describe('useNotificationsInfinite', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('returns initial loading state', async () => {
    mockApiClient.get.mockResolvedValue({
      data: { items: [], nextCursor: undefined, hasMore: false },
    });

    const { result } = renderHook(() => useNotificationsInfinite(), {
      wrapper: createWrapper(),
    });

    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeUndefined();

    await waitFor(() => expect(result.current.isLoading).toBe(false));
  });

  it('returns notifications data when fetch succeeds', async () => {
    const mockNotifications = [
      { id: '1', title: 'Test 1', body: 'Body 1', kind: 'info', read: false, createdAt: '2026-07-14T10:00:00Z', category: 'live-session', priority: 'high', actions: [] },
      { id: '2', title: 'Test 2', body: 'Body 2', kind: 'warning', read: true, createdAt: '2026-07-14T09:00:00Z', category: 'student-response', priority: 'medium', actions: [] },
    ];

    mockApiClient.get.mockResolvedValue({
      data: { items: mockNotifications, nextCursor: 'cursor-1', hasMore: true },
    });

    const { result } = renderHook(() => useNotificationsInfinite(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.data?.pages[0].items).toEqual(mockNotifications);
    expect(result.current.hasNextPage).toBe(true);
  });

  it('handles empty response', async () => {
    mockApiClient.get.mockResolvedValue({
      data: { items: [], nextCursor: undefined, hasMore: false },
    });

    const { result } = renderHook(() => useNotificationsInfinite(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.data?.pages[0].items).toEqual([]);
    expect(result.current.hasNextPage).toBe(false);
  });

  it('handles fetch error', async () => {
    mockApiClient.get.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useNotificationsInfinite(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.isError).toBe(true);
    expect(result.current.error).toBeInstanceOf(Error);
  });

  it('fetches next page when fetchNextPage is called', async () => {
    const mockPage1 = [
      { id: '1', title: 'Test 1', body: 'Body 1', kind: 'info', read: false, createdAt: '2026-07-14T10:00:00Z', category: 'live-session', priority: 'high', actions: [] },
    ];
    const mockPage2 = [
      { id: '2', title: 'Test 2', body: 'Body 2', kind: 'warning', read: true, createdAt: '2026-07-14T09:00:00Z', category: 'student-response', priority: 'medium', actions: [] },
    ];

    mockApiClient.get
      .mockResolvedValueOnce({ data: { items: mockPage1, nextCursor: 'cursor-1', hasMore: true } })
      .mockResolvedValueOnce({ data: { items: mockPage2, nextCursor: undefined, hasMore: false } });

    const { result } = renderHook(() => useNotificationsInfinite(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.data?.pages).toHaveLength(1);

    await result.current.fetchNextPage();

    await waitFor(() => expect(result.current.data?.pages).toHaveLength(2));
    expect(result.current.data?.pages[1].items).toEqual(mockPage2);
  });
});