import { normalizeForSearch } from '@/core/utils/string';
import { sortBy } from '@/core/utils/array';
import type { SortDirection } from '@/core/utils/array';

export function filterItems<T>(items: T[], predicate: (item: T) => boolean): T[] {
  return items.filter(predicate);
}

export function searchItems<T>(items: T[], query: string, fields: (keyof T)[]): T[] {
  if (!query || !query.trim()) return [...items];
  const normalizedQuery = normalizeForSearch(query);
  return items.filter((item) =>
    fields.some((field) => {
      const value = item[field];
      return typeof value === 'string' && normalizeForSearch(value).includes(normalizedQuery);
    }),
  );
}

export function sortItems<T>(
  items: T[],
  key: (item: T) => string | number | boolean,
  dir: SortDirection = 'asc',
): T[] {
  return sortBy(items, key, dir);
}

export function searchAndSort<T>(
  items: T[],
  query: string,
  fields: (keyof T)[],
  sortKey: (item: T) => string | number | boolean,
  sortDir: SortDirection = 'asc',
): T[] {
  const filtered = searchItems(items, query, fields);
  return sortBy(filtered, sortKey, sortDir);
}
