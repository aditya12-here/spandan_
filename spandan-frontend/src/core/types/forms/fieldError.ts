export interface FieldError {
  field: string;
  message: string;
  code?: string;
  rule?: string;
  params?: Record<string, unknown>;
}

export type FieldErrors<T extends Record<string, unknown>> = Partial<Record<keyof T, FieldError>>;

export interface ValidationResult {
  valid: boolean;
  errors: FieldError[];
  fields: Record<string, FieldError | null>;
}
