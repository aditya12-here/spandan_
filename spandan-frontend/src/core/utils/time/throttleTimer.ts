export interface ThrottleTimer {
  (fn: () => void): void;
  cancel: () => void;
}

export function throttleTimer(ms: number): ThrottleTimer {
  let lastCallTime = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: (() => void) | null = null;

  const throttled = (fn: () => void): void => {
    const now = Date.now();
    const remaining = ms - (now - lastCallTime);

    pending = fn;

    if (remaining <= 0) {
      lastCallTime = now;
      pending = null;
      fn();
    } else if (timer === null) {
      timer = setTimeout(() => {
        timer = null;
        lastCallTime = Date.now();
        const fnToCall = pending;
        pending = null;
        fnToCall?.();
      }, remaining);
    }
  };

  throttled.cancel = (): void => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    pending = null;
  };

  return throttled;
}
