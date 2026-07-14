export function parseSearchParams<T extends Record<string, string>>(
  search: string,
  schema: { [K in keyof T]: (raw: string | null) => T[K] | undefined },
): Partial<T> {
  const params = new URLSearchParams(search);
  const out: Partial<T> = {};
  for (const key of Object.keys(schema) as Array<keyof T>) {
    const raw = params.get(String(key));
    const parsed = schema[key](raw);
    if (parsed !== undefined) out[key] = parsed;
  }
  return out;
}

export { buildSearchString } from '../../utils/url';

/** Convenience parsers. */
export const parsers = {
  string: (raw: string | null): string | undefined =>
    raw == null ? undefined : raw,
  int: (raw: string | null): number | undefined => {
    if (raw == null) return undefined;
    const n = parseInt(raw, 10);
    return Number.isFinite(n) ? n : undefined;
  },
  bool: (raw: string | null): boolean | undefined => {
    if (raw == null) return undefined;
    return raw === 'true' || raw === '1';
  },
  oneOf: <T extends string>(...opts: T[]) => (raw: string | null): T | undefined => {
    if (raw == null) return undefined;
    return opts.includes(raw as T) ? (raw as T) : undefined;
  },
};