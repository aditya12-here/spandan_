export interface ErrorLike {
  message: string;
  name?: string;
  stack?: string;
}

export function isErrorLike(v: unknown): v is ErrorLike {
  return (
    v != null &&
    typeof v === 'object' &&
    'message' in v &&
    typeof (v as Record<string, unknown>).message === 'string'
  );
}
