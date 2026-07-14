export interface DebounceTimer {
  (fn: () => void): void;
  cancel: () => void;
  flush: () => void;
}

export function debounceTimer(ms: number): DebounceTimer {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: (() => void) | null = null;

  const debounced = (fn: () => void): void => {
    pending = fn;
    if (timer !== null) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      timer = null;
      const fnToCall = pending;
      pending = null;
      fnToCall?.();
    }, ms);
  };

  debounced.cancel = (): void => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    pending = null;
  };

  debounced.flush = (): void => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    const fnToCall = pending;
    pending = null;
    fnToCall?.();
  };

  return debounced;
}
