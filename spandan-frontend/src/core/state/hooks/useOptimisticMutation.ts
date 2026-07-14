/**
 * useOptimisticMutation — convenience wrapper for the optimistic-update
 * pattern. Decision D-11.
 *
 * Usage:
 *   const update = useOptimisticMutation({
 *     mutationFn: (id) => sessionsService.end(id),
 *     optimistic: (id) => ({ ...previous, status: 'ended' }),
 *     invalidate: queryKeys.polling.sessions.detail(id),
 *   });
 *   update(id);
 *
 * On error: previous cached value is restored.
 */

import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';
import type { QueryKey as QueryKeyType } from '@tanstack/react-query';

export interface UseOptimisticMutationOptions<TData, TVariables, TOptimistic> {
  mutationFn: (variables: TVariables) => Promise<TData>;
  /** Compute the optimistic value to write into the cache. */
  optimistic: (variables: TVariables) => TOptimistic;
  /** The query key whose data we should snapshot. */
  queryKey: QueryKeyType;
  /** Optional list of additional keys to invalidate on success. */
  invalidate?: readonly QueryKey[];
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (err: unknown, variables: TVariables) => void;
}

/**
 * Return type mirrors `useMutation`.
 */
export function useOptimisticMutation<TData, TVariables, TOptimistic>(
  options: UseOptimisticMutationOptions<TData, TVariables, TOptimistic>,
) {
  const qc = useQueryClient();
  return useMutation<TData, unknown, TVariables>({
    mutationFn: options.mutationFn,
    onMutate: async (variables) => {
      // Cancel any in-flight refetch so the optimistic value isn't clobbered.
      await qc.cancelQueries({ queryKey: options.queryKey });
      const previous = qc.getQueryData<TOptimistic>(options.queryKey);
      const next = options.optimistic(variables);
      qc.setQueryData<TOptimistic>(options.queryKey, next);
      return previous as TOptimistic | undefined;
    },
    onError: (err, variables, context) => {
      // Restore the previous cached value.
      const previous = context as TOptimistic | undefined;
      qc.setQueryData(options.queryKey, previous);
      options.onError?.(err, variables);
    },
    onSuccess: (data, variables) => {
      options.invalidate?.forEach((key) => qc.invalidateQueries({ queryKey: key }));
      qc.invalidateQueries({ queryKey: options.queryKey });
      options.onSuccess?.(data, variables);
    },
  });
}