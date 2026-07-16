import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminBroadcastService } from '../api/broadcastService';
import type { BroadcastRequest } from '../api/broadcastService';

export function useBroadcast() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: BroadcastRequest) => adminBroadcastService.send(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['live-control', 'audit'] });
    },
  });
}
