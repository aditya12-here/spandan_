/**
 * useStorage — shared primitive for `useLocalStorage` / `useSessionStorage`.
 *
 * Returns `[value, setValue, remove]`. The stored value is JSON-encoded
 * unless `stringValues` is true.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

type Setter<T> = (next: T | ((prev: T) => T)) => void;
type Remover = () => void;

interface UseStorageResult<T> {
  value: T;
  setValue: Setter<T>;
  remove: Remover;
}

interface UseStorageOptions<T> {
  /** When true, skip JSON encoding (faster, used for primitive strings). */
  stringValues?: boolean;
  /** Custom serializer (default: JSON.stringify). */
  serialize?: (v: T) => string;
  /** Custom deserializer (default: JSON.parse). */
  deserialize?: (raw: string) => T;
}

function getStorage(kind: 'local' | 'session'): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function useStorage<T>(
  key: string,
  initialValue: T,
  kind: 'local' | 'session',
  options: UseStorageOptions<T> = {},
): UseStorageResult<T> {
  const {
    stringValues = false,
    serialize = JSON.stringify,
    deserialize = JSON.parse,
  } = options;
  const storage = getStorage(kind);
  const isMounted = useRef(false);

  const read = useCallback((): T => {
    if (!storage) return initialValue;
    try {
      const raw = storage.getItem(key);
      if (raw === null) return initialValue;
      return stringValues ? ((raw as unknown) as T) : deserialize(raw);
    } catch {
      return initialValue;
    }
  }, [storage, key, initialValue, stringValues, deserialize]);

  const [value, setValueState] = useState<T>(read);

  const setValue: Setter<T> = useCallback(
    (next) => {
      setValueState((prev) => {
        const resolved =
          typeof next === 'function'
            ? (next as (p: T) => T)(prev)
            : next;
        if (storage) {
          try {
            const raw = stringValues
              ? String(resolved)
              : serialize(resolved);
            storage.setItem(key, raw);
          } catch {
            // Quota or privacy mode — ignore.
          }
        }
        return resolved;
      });
    },
    [storage, key, stringValues, serialize],
  );

  const remove: Remover = useCallback(() => {
    setValueState(initialValue);
    if (storage) {
      try {
        storage.removeItem(key);
      } catch {
        /* ignore */
      }
    }
  }, [storage, key, initialValue]);

  // Sync across tabs / other storage events.
  useEffect(() => {
    isMounted.current = true;
    if (!storage || typeof window === 'undefined') return;
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) return;
      setValueState(read());
    };
    window.addEventListener('storage', onStorage);
    return () => {
      isMounted.current = false;
      window.removeEventListener('storage', onStorage);
    };
  }, [key, read, storage]);

  return { value, setValue, remove };
}