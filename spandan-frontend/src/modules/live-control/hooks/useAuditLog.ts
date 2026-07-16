import { useQuery } from '@tanstack/react-query';
import { adminAuditService } from '../api/auditService';

export function useAuditLog(page = 1) {
  return useQuery({
    queryKey: ['live-control', 'audit', page],
    queryFn: ({ signal }) => adminAuditService.list(page, signal),
    staleTime: 30_000,
  });
}
