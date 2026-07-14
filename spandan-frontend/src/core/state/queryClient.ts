import { QueryClient } from '@tanstack/react-query';

/**
 * Singleton QueryClient. App Shell creates one and threads it via QueryClientProvider.
 *
 * Defaults match the API Architecture context.md (Decision D-19):
 *   - staleTime 30s — most dashboard data is fresh for 30s
 *   - retry 2x with exponential backoff (250ms, 750ms)
 *   - refetch on window focus (chatty for realtime-friendly apps — keep)
 *   - no automatic refetchInterval (real-time is handled by sockets, not polling)
 *
 * 429 / 5xx retry is handled in the response interceptor at the network
 * layer; TanStack Query's `retry` is a fallback for thrown errors.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 2,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30_000),
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 0,
    },
  },
});