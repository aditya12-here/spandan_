/**
 * useDirection — returns the active writing direction.
 *
 * Resolves `'ltr' | 'rtl'` from the current locale via `resolveDirection`.
 *
 * @example
 *   const dir = useDirection();
 *   return <div dir={dir}>...</div>;
 */

import { useLocaleStore } from '../store/localeStore';
import { resolveDirection } from '../utils/resolveDirection';
import type { Direction } from '../types';

export function useDirection(): Direction {
  const locale = useLocaleStore((state) => state.locale);
  return resolveDirection(locale);
}
