/**
 * useLocalStorage — thin wrapper around useStorage with `kind: 'local'`.
 */
import { useStorage } from './useStorage';

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  options?: { stringValues?: boolean; serialize?: (v: T) => string; deserialize?: (raw: string) => T },
) {
  return useStorage(key, initialValue, 'local', options);
}