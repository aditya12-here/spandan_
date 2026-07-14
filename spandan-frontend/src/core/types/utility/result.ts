export type Result<T, E = Error> = Ok<T> | Err<E>;

export interface Ok<T> {
  readonly success: true;
  readonly value: T;
  readonly error?: never;
}

export interface Err<E = Error> {
  readonly success: false;
  readonly value?: never;
  readonly error: E;
}
