/**
 * useFormatRelativeTime — locale-aware "X minutes ago" formatting.
 *
 * Internally backed by `Intl.RelativeTimeFormat` via the format cache.
 *
 * @example
 *   const formatRelativeTime = useFormatRelativeTime();
 *   formatRelativeTime(new Date(Date.now() - 60_000)); // → "1 minute ago"
 */

import { useCallback } from 'react';

import { useLocaleStore } from '../store/localeStore';
import { getRelativeTimeFormatter } from '../utils/formatCaches';
import type { FormatRelativeTimeOptions } from '../types';

const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

function chooseUnit(abs: number): Intl.RelativeTimeFormatUnit {
  if (abs < MINUTE) return 'second';
  if (abs < HOUR) return 'minute';
  if (abs < DAY) return 'hour';
  if (abs < WEEK) return 'day';
  if (abs < MONTH) return 'week';
  if (abs < YEAR) return 'month';
  return 'year';
}

function toDate(input: Date | number | string): Date {
  if (input instanceof Date) return input;
  if (typeof input === 'number') return new Date(input);
  return new Date(input);
}

export function useFormatRelativeTime() {
  const locale = useLocaleStore((state) => state.locale);

  return useCallback(
    (input: Date | number | string, options: FormatRelativeTimeOptions = {}): string => {
      const date = toDate(input);
      const diff = date.getTime() - Date.now();
      const abs = Math.abs(diff);
      const unit = chooseUnit(abs);
      const rtf = getRelativeTimeFormatter(locale, {
        numeric: options.numeric ?? 'auto',
        style: options.style ?? 'long',
      });
      const value =
        unit === 'second'
          ? Math.round(diff / SECOND)
          : unit === 'minute'
            ? Math.round(diff / MINUTE)
            : unit === 'hour'
              ? Math.round(diff / HOUR)
              : unit === 'day'
                ? Math.round(diff / DAY)
                : unit === 'week'
                  ? Math.round(diff / WEEK)
                  : unit === 'month'
                    ? Math.round(diff / MONTH)
                    : Math.round(diff / YEAR);
      return rtf.format(value, unit);
    },
    [locale],
  );
}
