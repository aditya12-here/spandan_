import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuditLog } from '../hooks/useAuditLog';

const createWrapper = () => {
  const testQueryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={testQueryClient}>{children}</QueryClientProvider>
  );
};

const mockList = vi.fn();
vi.mock('../api/auditService', () => ({
  adminAuditService: { list: (...args: unknown[]) => mockList(...args) },
}));

describe('useAuditLog', () => {
  beforeEach(() => {
    mockList.mockReset();
  });

  it('returns audit entries on success', async () => {
    const audit = {
      items: [
        { id: '1', action: 'admin_action', actorName: 'Admin', actorId: 'a1', targetType: 'system', targetId: 't1', detail: 'Restarted service', timestamp: new Date().toISOString() },
      ],
      total: 1,
      page: 1,
      pageSize: 20,
    };
    mockList.mockResolvedValue(audit);

    const { result } = renderHook(() => useAuditLog(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(audit);
  });

  it('accepts page parameter', async () => {
    mockList.mockResolvedValue({ items: [], total: 0, page: 2, pageSize: 20 });

    renderHook(() => useAuditLog(2), { wrapper: createWrapper() });

    await waitFor(() => expect(mockList).toHaveBeenCalledWith(2, expect.any(AbortSignal)));
  });

  it('returns error on failure', async () => {
    mockList.mockRejectedValue(new Error('Failed to load'));

    const { result } = renderHook(() => useAuditLog(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });
});
