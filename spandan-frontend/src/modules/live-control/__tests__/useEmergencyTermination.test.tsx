import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEmergencyTermination } from '../hooks/useEmergencyTermination';

const createWrapper = () => {
  const testQueryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={testQueryClient}>{children}</QueryClientProvider>
  );
};

const mockTerminate = vi.fn();
vi.mock('../api/emergencyService', () => ({
  adminEmergencyService: { terminate: (...args: unknown[]) => mockTerminate(...args) },
}));

describe('useEmergencyTermination', () => {
  beforeEach(() => {
    mockTerminate.mockReset();
  });

  it('terminates session on success', async () => {
    const response = { sessionId: 's1', terminatedAt: new Date().toISOString() };
    mockTerminate.mockResolvedValue(response);

    const { result } = renderHook(() => useEmergencyTermination(), { wrapper: createWrapper() });

    result.current.mutate({ sessionId: 's1', reason: 'PLATFORM_FAILURE' });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(response);
  });

  it('handles termination failure', async () => {
    mockTerminate.mockRejectedValue(new Error('Termination failed'));

    const { result } = renderHook(() => useEmergencyTermination(), { wrapper: createWrapper() });

    result.current.mutate({ sessionId: 's1', reason: 'SECURITY_INCIDENT' });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });
});
