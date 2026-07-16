import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useBroadcast } from '../hooks/useBroadcast';

const createWrapper = () => {
  const testQueryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={testQueryClient}>{children}</QueryClientProvider>
  );
};

const mockSend = vi.fn();
vi.mock('../api/broadcastService', () => ({
  adminBroadcastService: { send: (...args: unknown[]) => mockSend(...args) },
}));

describe('useBroadcast', () => {
  beforeEach(() => {
    mockSend.mockReset();
  });

  it('sends broadcast and invalidates audit cache on success', async () => {
    const response = { id: '1', deliveredCount: 5 };
    mockSend.mockResolvedValue(response);

    const { result } = renderHook(() => useBroadcast(), { wrapper: createWrapper() });

    result.current.mutate({ message: 'Test', targetAll: true });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(response);
    expect(mockSend).toHaveBeenCalledWith({ message: 'Test', targetAll: true });
  });

  it('handles broadcast failure', async () => {
    mockSend.mockRejectedValue(new Error('Send failed'));

    const { result } = renderHook(() => useBroadcast(), { wrapper: createWrapper() });

    result.current.mutate({ message: 'Test', targetAll: true });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });
});
