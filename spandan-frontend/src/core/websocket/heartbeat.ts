/**
 * Heartbeat watchdog.
 *
 * Decision D-16. If no incoming frame for `2 * negotiated incoming interval`,
 * mark the connection as 'reconnecting'. STOMP library handles ping/pong
 * automatically; we just observe the last-frame timestamp.
 */

import type { ConnectionState } from './types';

const DEFAULT_INCOMING_INTERVAL_MS = 10_000;

/**
 * Start a watchdog that checks the connection liveness every `pollMs` ms.
 * Calls `onStateChange` when the connection goes stale.
 *
 * Returns a stop function.
 */
export function startHeartbeat(
  getLastFrameAt: () => number,
  onStateChange: (state: ConnectionState) => void,
  options: {
    pollMs?: number;
    incomingIntervalMs?: number;
  } = {},
): () => void {
  const pollMs = options.pollMs ?? 5_000;
  const incomingIntervalMs = options.incomingIntervalMs ?? DEFAULT_INCOMING_INTERVAL_MS;

  const handle = setInterval(() => {
    const lastFrameAt = getLastFrameAt();
    if (lastFrameAt === 0) return; // never connected
    const staleFor = Date.now() - lastFrameAt;
    if (staleFor > incomingIntervalMs * 2) {
      onStateChange('reconnecting');
    }
  }, pollMs);

  return () => clearInterval(handle);
}