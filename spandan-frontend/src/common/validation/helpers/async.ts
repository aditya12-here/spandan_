export type AsyncValidator<T> = (value: T, signal: AbortSignal) => Promise<string | null>;

export function debouncedAsyncValidator<T>(
  validator: AsyncValidator<T>,
  delayMs = 300,
): (value: T) => Promise<string | null> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let abortController: AbortController | null = null;

  return (value: T): Promise<string | null> => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    if (abortController) {
      abortController.abort();
    }

    return new Promise((resolve) => {
      timeoutId = setTimeout(async () => {
        abortController = new AbortController();
        try {
          const error = await validator(value, abortController.signal);
          resolve(error);
        } catch {
          if (!abortController?.signal.aborted) {
            resolve(null);
          }
        }
      }, delayMs);
    });
  };
}

export function withAbort<T>(
  fn: (signal: AbortSignal) => Promise<T>,
): { execute: (signal: AbortSignal) => Promise<T>; abort: () => void } {
  const controller = new AbortController();

  return {
    execute: async (signal: AbortSignal) => {
      const combinedSignal = combineAbortSignals(controller.signal, signal);
      if (combinedSignal.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      return fn(combinedSignal);
    },
    abort: () => {
      controller.abort();
    },
  };
}

function combineAbortSignals(...signals: AbortSignal[]): AbortSignal {
  if (signals.length === 1) return signals[0];

  const controller = new AbortController();
  for (const signal of signals) {
    if (signal.aborted) {
      controller.abort(signal.reason);
      return controller.signal;
    }
    signal.addEventListener('abort', () => controller.abort(signal.reason), { once: true });
  }
  return controller.signal;
}
