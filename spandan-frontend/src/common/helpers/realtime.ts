export type UnsubscribeFn = () => void;

export interface SubscriptionHandlers<T> {
  onMessage: (data: T) => void;
  onError?: (error: unknown) => void;
  onLoading?: (loading: boolean) => void;
}

export interface RealtimeStateWrapper<T> {
  data: T | null;
  error: unknown;
  loading: boolean;
  setData: (data: T) => void;
  setError: (error: unknown) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

export function createRealtimeState<T>(initial?: T): RealtimeStateWrapper<T> {
  let data: T | null = initial ?? null;
  let error: unknown = null;
  let loading = false;

  return {
    get data(): T | null {
      return data;
    },
    get error(): unknown {
      return error;
    },
    get loading(): boolean {
      return loading;
    },
    setData: (newData: T) => {
      data = newData;
      error = null;
      loading = false;
    },
    setError: (newError: unknown) => {
      error = newError;
      loading = false;
    },
    setLoading: (isLoading: boolean) => {
      loading = isLoading;
    },
    reset: () => {
      data = null;
      error = null;
      loading = false;
    },
  };
}

export function subscribeToTopic<T>(
  subscribe: (handlers: SubscriptionHandlers<T>) => UnsubscribeFn,
  handlers: SubscriptionHandlers<T>,
): UnsubscribeFn {
  const wrappedHandlers: SubscriptionHandlers<T> = {
    onMessage: (data: T) => {
      handlers.onMessage(data);
    },
    onError: (error: unknown) => {
      handlers.onError?.(error);
    },
    onLoading: (loading: boolean) => {
      handlers.onLoading?.(loading);
    },
  };

  handlers.onLoading?.(true);
  const unsubscribe = subscribe(wrappedHandlers);
  handlers.onLoading?.(false);

  return unsubscribe;
}

export function withRealtimeState<T>(initial?: T): RealtimeStateWrapper<T> {
  return createRealtimeState(initial);
}
