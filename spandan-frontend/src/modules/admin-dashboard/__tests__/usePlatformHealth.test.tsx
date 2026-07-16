import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { usePlatformHealth } from '../hooks/usePlatformHealth';

const createWrapper = () => {
  const testQueryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={testQueryClient}>{children}</QueryClientProvider>
  );
};

const mockHealth = vi.fn();
vi.mock('../api/healthService', () => ({
  adminHealthService: { health: (...args: unknown[]) => mockHealth(...args) },
}));

describe('usePlatformHealth', () => {
  beforeEach(() => {
    mockHealth.mockReset();
  });

  it('returns health data on success', async () => {
    const healthData = {
      services: [
        { name: 'Auth Service', status: 'UP', lastUpdated: new Date().toISOString() },
        { name: 'Polling Service', status: 'UP', lastUpdated: new Date().toISOString() },
      ],
      summary: 'UP' as const,
    };
    mockHealth.mockResolvedValue(healthData);

    const { result } = renderHook(() => usePlatformHealth(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(healthData);
  });

  it('returns error on failure', async () => {
    mockHealth.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => usePlatformHealth(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });

});
