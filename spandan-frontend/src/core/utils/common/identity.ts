export function identity<T>(value: T): T {
  return value;
}

export function identityFn<T>(): (value: T) => T {
  return identity;
}
