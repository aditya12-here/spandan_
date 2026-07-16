import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { evaluationProfilesService } from './evaluationProfilesService';

/** Fetch all evaluation profiles for the current teacher. */
export function useEvaluationProfiles() {
  return useQuery({
    queryKey: queryKeys.evaluationProfiles.list(),
    queryFn: ({ signal }) => evaluationProfilesService.list(signal),
    staleTime: 30_000,
  });
}

/** Fetch a single evaluation profile by ID. */
export function useEvaluationProfile(id: string | undefined) {
  return useQuery({
    queryKey: id
      ? queryKeys.evaluationProfiles.detail(id)
      : ['evaluation-profiles', 'detail', 'disabled'],
    queryFn: ({ signal }) => evaluationProfilesService.detail(id as string, signal),
    enabled: !!id,
    staleTime: 30_000,
  });
}

/** Fetch available evaluation metrics. */
export function useEvaluationMetrics() {
  return useQuery({
    queryKey: queryKeys.evaluationProfiles.metrics(),
    queryFn: ({ signal }) => evaluationProfilesService.getMetrics(signal),
    staleTime: 300_000, // 5 minutes — metrics change rarely
  });
}
