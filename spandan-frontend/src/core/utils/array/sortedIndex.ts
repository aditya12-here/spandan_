export function sortedIndex<T>(
  items: readonly T[],
  key: (item: T) => number,
): T[] {
  return [...items].sort((a, b) => key(a) - key(b));
}
