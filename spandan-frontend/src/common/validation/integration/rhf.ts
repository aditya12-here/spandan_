import { useForm, type UseFormProps, type UseFormReturn, type FieldValues } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { ZodType } from 'zod/v4';

export function useValidatedForm<TFieldValues extends FieldValues, TSchema = TFieldValues>({
  schema,
  ...formProps
}: UseFormProps<TFieldValues> & { schema: ZodType<TSchema> }): UseFormReturn<TFieldValues> {
  return useForm<TFieldValues>({
    ...formProps,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema as any) as any,
    mode: formProps.mode ?? 'onTouched',
  });
}
