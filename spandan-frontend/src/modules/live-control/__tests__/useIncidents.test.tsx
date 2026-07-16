import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useIncidents } from '../hooks/useIncidents';

const createWrapper = () => {
  const testQueryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={testQueryClient}>{children}</QueryClientProvider>
  );
};

const mockList = vi.fn();
vi.mock('../api/incidentsService', () => ({
  adminIncidentsService: { list: (...args: unknown[]) => mockList(...args) },
}));

describe('useIncidents', () => {
  beforeEach(() => {
    mockList.mockReset();
  });

  it('returns incidents on success', async () => {
    const incidents = {
      items: [
        { id: '1', type: 'service_failure', message: 'Auth down', service: 'Auth', severity: 'critical', timestamp: new Date().toISOString(), resolvedAt: null },
      ],
      total: 1,
    };
    mockList.mockResolvedValue(incidents);

    const { result } = renderHook(() => useIncidents(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(incidents);
  });

  it('returns error on failure', async () => {
    mockList.mockRejectedValue(new Error('Failed to load'));

    const { result } = renderHook(() => useIncidents(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });
});
