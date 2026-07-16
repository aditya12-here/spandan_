import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { transcriptService } from './transcriptService';

export function useTranscript(sessionId: string | undefined) {
  return useQuery({
    queryKey: sessionId
      ? queryKeys.transcript.segments(sessionId)
      : ['transcript', 'segments', 'disabled'],
    queryFn: ({ signal }) => transcriptService.fetch(sessionId as string, signal),
    enabled: !!sessionId,
    staleTime: 0,
  });
}
