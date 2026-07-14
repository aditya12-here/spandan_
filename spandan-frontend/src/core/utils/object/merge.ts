export function merge<T extends Record<string, unknown>, U extends Record<string, unknown>>(
  a: T,
  b: U,
): T & U {
  return { ...a, ...b };
}

export function mergeDeep<T extends Record<string, unknown>>(a: T, b: Partial<T>): T {
  const result = { ...a } as Record<string, unknown>;
  for (const key of Object.keys(b as Record<string, unknown>)) {
    const aVal = a[key];
    const bVal = (b as Record<string, unknown>)[key];
    if (
      aVal != null &&
      bVal != null &&
      typeof aVal === 'object' &&
      typeof bVal === 'object' &&
      !Array.isArray(aVal) &&
      !Array.isArray(bVal)
    ) {
      result[key] = mergeDeep(aVal as Record<string, unknown>, bVal as Record<string, unknown>);
    } else {
      result[key] = bVal;
    }
  }
  return result as T;
}
