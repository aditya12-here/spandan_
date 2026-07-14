/**
 * Reconnect backoff schedule with jitter.
 *
 * Decision D-4. Exponential backoff capped at 30s; random jitter prevents
 * thundering herd on backend recovery.
 */

const MAX_DELAY_MS = 30_000;
const BASE_DELAY_MS = 1_000;
const JITTER_MS = 250;

/**
 * Compute the delay (ms) before the next reconnect attempt.
 */
export function backoffMs(attempt: number): number {
  const base = Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** Math.max(0, attempt));
  const jitter = Math.random() * JITTER_MS;
  return base + jitter;
}

/**
 * Decide whether another reconnect should be attempted.
 *
 * Returns `false` after `maxAttempts` to avoid infinite loops on
 * permanent 401s / 403s. (Caller is responsible for surfacing 'error' state.)
 */
export function shouldRetry(attempt: number, maxAttempts = 10): boolean {
  return attempt < maxAttempts;
}