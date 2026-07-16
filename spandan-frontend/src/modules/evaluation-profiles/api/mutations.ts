import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { evaluationProfilesService } from './evaluationProfilesService';
import type { CreateProfileRequest } from '../types';

/** Invalidate all evaluation profile queries after a mutation. */
function invalidateAll(qc: ReturnType<typeof useQueryClient>) {
  return qc.invalidateQueries({ queryKey: queryKeys.evaluationProfiles.all });
}

/** Create a new evaluation profile. */
export function useCreateProfileMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateProfileRequest) => evaluationProfilesService.create(body),
    onSuccess: () => {
      void invalidateAll(qc);
    },
  });
}

/** Update an existing evaluation profile. */
export function useUpdateProfileMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: CreateProfileRequest }) =>
      evaluationProfilesService.update(id, body),
    onSuccess: (_data, variables) => {
      qc.setQueryData(queryKeys.evaluationProfiles.detail(variables.id), _data);
      void invalidateAll(qc);
    },
  });
}

/** Delete an evaluation profile. */
export function useDeleteProfileMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => evaluationProfilesService.remove(id),
    onSuccess: () => {
      void invalidateAll(qc);
    },
  });
}

/** Duplicate an evaluation profile (server-side copy). */
export function useDuplicateProfileMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => evaluationProfilesService.duplicate(id),
    onSuccess: () => {
      void invalidateAll(qc);
    },
  });
}
