/**
 * useSessionStorage — thin wrapper around useStorage with `kind: 'session'`.
 */
import { useStorage } from './useStorage';

export function useSessionStorage<T>(
  key: string,
  initialValue: T,
  options?: { stringValues?: boolean; serialize?: (v: T) => string; deserialize?: (raw: string) => T },
) {
  return useStorage(key, initialValue, 'session', options);
}