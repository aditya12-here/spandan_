/**
 * useFormatList — locale-aware list formatting ("A, B, and C").
 *
 * @example
 *   const formatList = useFormatList();
 *   formatList(['Apples', 'Oranges', 'Pears']); // → "Apples, Oranges, and Pears"
 */

import { useCallback } from 'react';

import { useLocaleStore } from '../store/localeStore';
import { getListFormatter } from '../utils/formatCaches';
import type { FormatListOptions } from '../types';

export function useFormatList() {
  const locale = useLocaleStore((state) => state.locale);

  return useCallback(
    (items: ReadonlyArray<string>, options: FormatListOptions = {}): string => {
      const formatter = getListFormatter(locale, {
        style: options.style ?? 'long',
        type: options.type ?? 'conjunction',
      });
      return formatter.format(items as string[]);
    },
    [locale],
  );
}
