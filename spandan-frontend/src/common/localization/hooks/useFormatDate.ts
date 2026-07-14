/**
 * useFormatDate — locale-aware date/time formatting.
 *
 * Returns a closure that formats any date input using the active locale.
 * Internally backed by a memoized `Intl.DateTimeFormat` instance.
 *
 * @example
 *   const formatDate = useFormatDate();
 *   formatDate(new Date()); // → "Apr 14, 2026"
 *   formatDate(new Date(), { style: 'time' }); // → "10:30 AM"
 */

import { useCallback } from 'react';

import { useLocaleStore } from '../store/localeStore';
import { getDateTimeFormatter } from '../utils/formatCaches';
import type { DateStyle, FormatDateOptions } from '../types';

const STYLE_OPTIONS: Record<DateStyle, Intl.DateTimeFormatOptions> = {
  short: { year: 'numeric', month: 'short', day: 'numeric' },
  medium: { year: 'numeric', month: 'short', day: 'numeric' },
  long: { year: 'numeric', month: 'long', day: 'numeric' },
  full: { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' },
  time: { hour: '2-digit', minute: '2-digit' },
  datetime: {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  },
};

function toDate(input: Date | number | string): Date {
  if (input instanceof Date) return input;
  if (typeof input === 'number') return new Date(input);
  return new Date(input);
}

export function useFormatDate() {
  const locale = useLocaleStore((state) => state.locale);

  return useCallback(
    (input: Date | number | string, options: FormatDateOptions = {}): string => {
      const date = toDate(input);
      const intlOptions =
        options.intl ?? STYLE_OPTIONS[options.style ?? 'medium'];
      return getDateTimeFormatter(locale, intlOptions).format(date);
    },
    [locale],
  );
}
