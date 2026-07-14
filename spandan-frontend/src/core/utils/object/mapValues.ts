export function mapValues<T extends Record<string, unknown>, V>(
  obj: T,
  fn: (value: T[keyof T], key: keyof T) => V,
): Record<keyof T, V> {
  const result = {} as Record<keyof T, V>;
  for (const key of Object.keys(obj) as Array<keyof T>) {
    result[key] = fn(obj[key], key);
  }
  return result;
}
