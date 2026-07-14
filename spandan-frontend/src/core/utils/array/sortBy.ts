export type SortDirection = 'asc' | 'desc';

export function sortBy<T>(
  items: readonly T[],
  key: (item: T) => string | number | boolean,
  dir: SortDirection = 'asc',
): T[] {
  const sorted = [...items];
  sorted.sort((a, b) => {
    const aVal = key(a);
    const bVal = key(b);
    if (aVal < bVal) return dir === 'asc' ? -1 : 1;
    if (aVal > bVal) return dir === 'asc' ? 1 : -1;
    return 0;
  });
  return sorted;
}
