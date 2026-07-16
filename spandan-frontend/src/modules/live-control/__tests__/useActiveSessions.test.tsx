import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useActiveSessions } from '../hooks/useActiveSessions';

const createWrapper = () => {
  const testQueryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={testQueryClient}>{children}</QueryClientProvider>
  );
};

const mockListActive = vi.fn();
vi.mock('../api/sessionsService', () => ({
  adminSessionsService: { listActive: (...args: unknown[]) => mockListActive(...args) },
}));

describe('useActiveSessions', () => {
  beforeEach(() => {
    mockListActive.mockReset();
  });

  it('returns sessions on success', async () => {
    const sessions = [
      { id: '1', title: 'Quiz A', teacherName: 'Alice', cohortName: 'C1', status: 'live', startedAt: new Date().toISOString(), duration: 15 },
    ];
    mockListActive.mockResolvedValue(sessions);

    const { result } = renderHook(() => useActiveSessions(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(sessions);
  });

  it('returns error on failure', async () => {
    mockListActive.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useActiveSessions(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });
});
