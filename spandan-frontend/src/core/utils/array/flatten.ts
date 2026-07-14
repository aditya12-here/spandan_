export function flatten<T>(arrays: readonly (readonly T[])[]): T[] {
  return ([] as T[]).concat(...arrays);
}
