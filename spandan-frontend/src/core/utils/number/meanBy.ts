import { sumBy } from './sumBy';

export function meanBy<T>(items: readonly T[], fn: (item: T) => number): number {
  if (items.length === 0) return 0;
  return sumBy(items, fn) / items.length;
}
