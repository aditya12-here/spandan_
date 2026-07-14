/**
 * Cancellation helpers.
 *
 * Decision D-11. AbortController per request; TanStack Query forwards
 * its `signal` automatically. We expose a small set of helpers for
 * non-React use cases.
 */

import type { AxiosRequestConfig } from 'axios';

/** A no-op signal used when a request shouldn't be cancellable. */
const NOOP_SIGNAL: AbortSignal = new AbortController().signal;

/** Returns a fresh AbortController. Caller is responsible for aborting. */
export function newAbortController(): AbortController {
  return new AbortController();
}

/**
 * Returns a signal that aborts after `ms` milliseconds. Useful for
 * capping the time a request can hang.
 */
export function timeoutSignal(ms: number): AbortSignal {
  const ctrl = new AbortController();
  setTimeout(() => ctrl.abort(), ms);
  return ctrl.signal;
}

/** Compose a request's existing signal with a timeout. */
export function withTimeout(
  baseSignal: AbortSignal | undefined,
  ms: number,
): { signal: AbortSignal; cancel: () => void } {
  const ctrl = new AbortController();
  const timeout = setTimeout(() => ctrl.abort(), ms);
  const onAbort = () => {
    clearTimeout(timeout);
    ctrl.abort();
  };
  if (baseSignal) {
    if (baseSignal.aborted) onAbort();
    else baseSignal.addEventListener('abort', onAbort, { once: true });
  }
  return {
    signal: ctrl.signal,
    cancel: () => {
      clearTimeout(timeout);
      ctrl.abort();
      if (baseSignal) baseSignal.removeEventListener('abort', onAbort);
    },
  };
}

/**
 * Merge a signal into an AxiosRequestConfig. Use this when a query/mutation
 * receives a `signal` from TanStack Query and we need to pass it down
 * to the underlying axios call.
 */
export function withSignal(
  config: AxiosRequestConfig | undefined,
  signal: AbortSignal | undefined,
): AxiosRequestConfig {
  if (!signal) return config ?? {};
  return {
    ...(config ?? {}),
    signal: signal === NOOP_SIGNAL ? undefined : signal,
  };
}