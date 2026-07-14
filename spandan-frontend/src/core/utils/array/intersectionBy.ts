export function intersectionBy<T, K>(
  a: readonly T[],
  b: readonly T[],
  key: (item: T) => K,
): T[] {
  const bKeys = new Set(b.map(key));
  return a.filter((item) => bKeys.has(key(item)));
}
