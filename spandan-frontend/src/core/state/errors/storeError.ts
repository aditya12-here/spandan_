/**
 * Shared store error type — uniform error handling for stores that hold errors.
 *
 * Decision D-18. `ApiError` from `core/api/errors.ts` is the source of
 * truth for HTTP errors. Local store errors wrap it.
 */

import { ApiError, normalizeApiError } from '@/core/api/errors';

export type StoreError = ApiError;

export const toStoreError = (err: unknown): StoreError => normalizeApiError(err);

/** True if the given store error is from a network failure (no HTTP response). */
export function isStoreNetworkError(err: StoreError | null | undefined): boolean {
  return !!err && err.isNetwork;
}

/** True if the given store error is rate-limited (HTTP 429). */
export function isStoreRateLimited(err: StoreError | null | undefined): boolean {
  return !!err && err.isRateLimited;
}