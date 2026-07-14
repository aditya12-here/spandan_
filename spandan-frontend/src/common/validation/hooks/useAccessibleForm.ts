import { useCallback, useMemo } from 'react';
import type { UseFormReturn, FieldValues, FieldError } from 'react-hook-form';

export interface AccessibleFieldProps {
  'aria-invalid': boolean | undefined;
  'aria-describedby': string | undefined;
}

export interface UseAccessibleFormReturn<T extends FieldValues> {
  getFieldProps: (name: keyof T & string) => AccessibleFieldProps;
  getErrorId: (name: keyof T & string) => string;
  focusOnError: () => void;
  ariaLiveSummary: string;
}

function getErrorId(formId: string, name: string): string {
  return `${formId}-${name}-error`;
}

export function useAccessibleForm<T extends FieldValues>(
  form: UseFormReturn<T>,
  formId: string,
): UseAccessibleFormReturn<T> {
  const getFieldProps = useCallback(
    (name: keyof T & string): AccessibleFieldProps => {
      const fieldState = form.getFieldState(name as Parameters<typeof form.getFieldState>[0]);
      const error = fieldState.error as FieldError | undefined;
      return {
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? getErrorId(formId, name) : undefined,
      };
    },
    [form, formId],
  );

  const getErrorIdCallback = useCallback(
    (name: keyof T & string): string => getErrorId(formId, name),
    [formId],
  );

  const focusOnError = useCallback(() => {
    const errorKeys = Object.keys(form.formState.errors) as (keyof T & string)[];
    if (errorKeys.length === 0) return;

    const firstKey = errorKeys[0];
    const firstErrorId = getErrorId(formId, firstKey);
    const errorEl = document.getElementById(firstErrorId);
    if (errorEl) {
      errorEl.focus();
      return;
    }

    const fieldEl = document.querySelector<HTMLElement>(`[name="${firstKey}"]`);
    fieldEl?.focus();
  }, [form.formState.errors, formId]);

  const errorCount = Object.keys(form.formState.errors).length;

  const ariaLiveSummary = useMemo(() => {
    if (errorCount === 0) return '';
    if (errorCount === 1) return 'There is 1 validation error.';
    return `There are ${errorCount} validation errors.`;
  }, [errorCount]);

  return {
    getFieldProps,
    getErrorId: getErrorIdCallback,
    focusOnError,
    ariaLiveSummary,
  };
}
