export function invert<K extends string | number | symbol, V extends string | number | symbol>(
  obj: Record<K, V>,
): Record<V, K> {
  const result = {} as Record<V, K>;
  for (const key of Object.keys(obj) as K[]) {
    result[obj[key]] = key;
  }
  return result;
}
