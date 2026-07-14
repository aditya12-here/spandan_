export function safeGet<T, K extends keyof T>(obj: T, key: K, fallback?: T[K]): T[K] {
  if (obj == null) return fallback as T[K];
  return obj[key] ?? (fallback as T[K]);
}

export function safeGetPath<T = unknown>(
  obj: Record<string, unknown>,
  path: string,
  fallback?: T,
): T {
  const keys = path.split('.');
  let current: unknown = obj;
  for (const key of keys) {
    if (current == null || typeof current !== 'object') {
      return fallback as T;
    }
    current = (current as Record<string, unknown>)[key];
  }
  return (current as T) ?? (fallback as T);
}
