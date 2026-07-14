export type Optional<T> = Some<T> | None;

export interface Some<T> {
  readonly hasValue: true;
  readonly value: T;
}

export interface None {
  readonly hasValue: false;
  readonly value?: never;
}
