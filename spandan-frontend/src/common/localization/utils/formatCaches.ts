/**
 * formatCaches — memoized `Intl.*` formatter factory.
 *
 * `Intl.DateTimeFormat` and `Intl.NumberFormat` construction is expensive.
 * This module caches one instance per `(locale, optionsKey)` so repeated
 * formatting with the same options is allocation-free.
 *
 * Each cache is bounded (LRU-by-last-write); for typical localization usage,
 * the cache size is effectively tiny (one entry per locale × options).
 */

export type IntlDateTimeFormat = Intl.DateTimeFormat;
export type IntlNumberFormat = Intl.NumberFormat;
export type IntlRelativeTimeFormat = Intl.RelativeTimeFormat;
export type IntlListFormat = Intl.ListFormat;

const MAX_CACHE_SIZE = 64;

class FormatterCache<T> {
  private readonly entries = new Map<string, T>();

  private buildKey(locale: string | undefined, optionsKey: string): string {
    return `${locale ?? ''}\u0000${optionsKey}`;
  }

  get(locale: string | undefined, optionsKey: string, build: () => T): T {
    const key = this.buildKey(locale, optionsKey);
    const existing = this.entries.get(key);
    if (existing) {
      // Refresh insertion order to mimic LRU.
      this.entries.delete(key);
      this.entries.set(key, existing);
      return existing;
    }
    const built = build();
    if (this.entries.size >= MAX_CACHE_SIZE) {
      const oldest = this.entries.keys().next().value;
      if (oldest !== undefined) this.entries.delete(oldest);
    }
    this.entries.set(key, built);
    return built;
  }

  clear(): void {
    this.entries.clear();
  }

  size(): number {
    return this.entries.size;
  }
}

const dateTimeCache = new FormatterCache<IntlDateTimeFormat>();
const numberCache = new FormatterCache<IntlNumberFormat>();
const relativeTimeCache = new FormatterCache<IntlRelativeTimeFormat>();
const listCache = new FormatterCache<IntlListFormat>();

function stableStringify(value: unknown): string {
  if (value === undefined) return '';
  if (value === null) return 'null';
  if (typeof value !== 'object') return String(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  const keys = Object.keys(value as Record<string, unknown>).sort();
  return `{${keys.map((k) => `${k}:${stableStringify((value as Record<string, unknown>)[k])}`).join(',')}}`;
}

export function getDateTimeFormatter(
  locale: string | undefined,
  options?: Intl.DateTimeFormatOptions,
): IntlDateTimeFormat {
  return dateTimeCache.get(locale, stableStringify(options ?? {}), () =>
    new Intl.DateTimeFormat(locale, options),
  );
}

export function getNumberFormatter(
  locale: string | undefined,
  options?: Intl.NumberFormatOptions,
): IntlNumberFormat {
  return numberCache.get(locale, stableStringify(options ?? {}), () =>
    new Intl.NumberFormat(locale, options),
  );
}

export function getRelativeTimeFormatter(
  locale: string | undefined,
  options?: Intl.RelativeTimeFormatOptions,
): IntlRelativeTimeFormat {
  return relativeTimeCache.get(locale, stableStringify(options ?? {}), () =>
    new Intl.RelativeTimeFormat(locale, options),
  );
}

export function getListFormatter(
  locale: string | undefined,
  options?: Intl.ListFormatOptions,
): IntlListFormat {
  return listCache.get(locale, stableStringify(options ?? {}), () =>
    new Intl.ListFormat(locale, options),
  );
}

/** Clear all caches. Useful for tests and locale changes that force rebuild. */
export function clearAllFormatterCaches(): void {
  dateTimeCache.clear();
  numberCache.clear();
  relativeTimeCache.clear();
  listCache.clear();
}
