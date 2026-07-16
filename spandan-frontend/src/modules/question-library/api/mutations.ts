import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { questionLibraryService } from './questionLibraryService';

export function useDeleteQuestionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => questionLibraryService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.library.all });
    },
  });
}
