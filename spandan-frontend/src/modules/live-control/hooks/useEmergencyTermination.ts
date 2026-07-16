import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminEmergencyService } from '../api/emergencyService';
import type { EmergencyTerminationRequest } from '../api/emergencyService';

export function useEmergencyTermination() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: EmergencyTerminationRequest) => adminEmergencyService.terminate(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['live-control', 'sessions'] });
      qc.invalidateQueries({ queryKey: ['live-control', 'audit'] });
    },
  });
}
