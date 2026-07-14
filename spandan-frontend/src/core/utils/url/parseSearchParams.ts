export function parseSearchParams(
  search: string,
): Record<string, string> {
  const params = new URLSearchParams(search);
  const result: Record<string, string> = {};
  for (const [key, value] of params.entries()) {
    result[key] = value;
  }
  return result;
}

export function parseSearchParamsTyped<T extends Record<string, string>>(
  search: string,
): Partial<T> {
  return parseSearchParams(search) as Partial<T>;
}
