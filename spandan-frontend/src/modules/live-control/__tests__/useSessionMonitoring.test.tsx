import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useSessionMonitoring } from '../hooks/useSessionMonitoring';

const createWrapper = () => {
  const testQueryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={testQueryClient}>{children}</QueryClientProvider>
  );
};

const mockMonitoring = vi.fn();
vi.mock('../api/sessionsService', () => ({
  adminSessionsService: { monitoring: (...args: unknown[]) => mockMonitoring(...args) },
}));

describe('useSessionMonitoring', () => {
  beforeEach(() => {
    mockMonitoring.mockReset();
  });

  it('returns monitoring data when sessionId is provided', async () => {
    const monitoringData = {
      sessionId: 's1',
      connectedStudents: 20,
      totalStudents: 25,
      publishedQuestions: 5,
      answeredQuestions: 3,
      participationRate: 60,
      connectionHealth: 'healthy' as const,
    };
    mockMonitoring.mockResolvedValue(monitoringData);

    const { result } = renderHook(() => useSessionMonitoring('s1'), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(monitoringData);
  });

  it('does not fetch when sessionId is null', () => {
    const { result } = renderHook(() => useSessionMonitoring(null), { wrapper: createWrapper() });

    expect(result.current.isPending).toBe(true);
    expect(mockMonitoring).not.toHaveBeenCalled();
  });
});
