import { useCallback, useRef, useEffect } from 'react';

export type AsyncValidatorFn<T> = (value: T) => Promise<string | null>;

export interface UseAsyncValidationOptions {
  delay?: number;
}

interface PendingPromise {
  resolve: (value: string | null) => void;
  reject: () => void;
}

export function useAsyncValidation<T = string>(
  validator: AsyncValidatorFn<T>,
  options: UseAsyncValidationOptions = {},
): {
  validate: (value: T) => Promise<string | null>;
  cancel: () => void;
} {
  const { delay = 300 } = options;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const pendingRef = useRef<PendingPromise | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (abortRef.current) {
        abortRef.current.abort();
      }
      if (pendingRef.current) {
        pendingRef.current.reject();
      }
    };
  }, []);

  const cancel = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (pendingRef.current) {
      pendingRef.current.resolve(null);
      pendingRef.current = null;
    }
  }, []);

  const validate = useCallback(
    (value: T): Promise<string | null> => {
      cancel();

      return new Promise<string | null>((resolve, reject) => {
        pendingRef.current = { resolve, reject };
        timeoutRef.current = setTimeout(async () => {
          abortRef.current = new AbortController();
          if (!pendingRef.current) return;
          try {
            const error = await validator(value);
            if (!abortRef.current?.signal.aborted) {
              pendingRef.current = null;
              resolve(error);
            }
          } catch {
            pendingRef.current = null;
            resolve(null);
          }
        }, delay);
      });
    },
    [validator, delay, cancel],
  );

  return { validate, cancel };
}
