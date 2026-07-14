/**
 * useFormatNumber — locale-aware number / currency / percent / unit formatting.
 *
 * Returns a closure that formats numeric input using the active locale.
 *
 * @example
 *   const formatNumber = useFormatNumber();
 *   formatNumber(1234.5); // → "1,234.5" (en-US)
 *   formatNumber(0.87, { style: 'percent' }); // → "87%"
 *   formatNumber(99.99, { style: 'currency', currency: 'USD' }); // → "$99.99"
 */

import { useCallback } from 'react';

import { useLocaleStore } from '../store/localeStore';
import { getNumberFormatter } from '../utils/formatCaches';
import type { FormatNumberOptions } from '../types';

export function useFormatNumber() {
  const locale = useLocaleStore((state) => state.locale);

  return useCallback(
    (n: number, options: FormatNumberOptions = {}): string => {
      const style = options.style ?? 'decimal';
      const intlOptions: Intl.NumberFormatOptions = {
        ...(options.intl ?? {}),
      };

      if (style === 'currency') {
        intlOptions.style = 'currency';
        if (options.currency) intlOptions.currency = options.currency;
      } else if (style === 'percent') {
        intlOptions.style = 'percent';
      } else if (style === 'unit') {
        intlOptions.style = 'unit';
      } else {
        intlOptions.style = 'decimal';
      }

      if (options.minimumFractionDigits !== undefined) {
        intlOptions.minimumFractionDigits = options.minimumFractionDigits;
      }
      if (options.maximumFractionDigits !== undefined) {
        intlOptions.maximumFractionDigits = options.maximumFractionDigits;
      }

      return getNumberFormatter(locale, intlOptions).format(n);
    },
    [locale],
  );
}
