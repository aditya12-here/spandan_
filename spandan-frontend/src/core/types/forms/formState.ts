export interface FormState<T extends Record<string, unknown>> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isDirty: boolean;
  isValid: boolean;
  isSubmitting: boolean;
  submitCount: number;
}

export interface FormField<T = unknown> {
  name: string;
  value: T;
  error: string | null;
  touched: boolean;
  dirty: boolean;
  disabled: boolean;
  required: boolean;
}

export interface FormSection {
  id: string;
  label: string;
  fields: string[];
  isComplete: boolean;
  hasErrors: boolean;
}
