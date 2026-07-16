import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { questionLibraryService } from './questionLibraryService';
import type { ListParams } from '@/core/api/types';

export function useQuestionsLibrary(params: ListParams = {}) {
  return useQuery({
    queryKey: queryKeys.library.list(params),
    queryFn: ({ signal }) => questionLibraryService.list(params, signal),
    staleTime: 30_000,
  });
}
