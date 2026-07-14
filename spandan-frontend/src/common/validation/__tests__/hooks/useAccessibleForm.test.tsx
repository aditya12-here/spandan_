import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useForm } from 'react-hook-form';
import { z } from 'zod/v4';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAccessibleForm } from '../../hooks/useAccessibleForm';

const schema = z.object({
  email: z.string().email('Invalid email'),
  name: z.string().min(1, 'Required'),
});

type FormData = z.infer<typeof schema>;

describe('useAccessibleForm', () => {
  it('returns no ARIA errors when form is valid', () => {
    const { result } = renderHook(() => {
      const form = useForm<FormData>({
        resolver: zodResolver(schema),
        defaultValues: { email: 'a@b.com', name: 'test' },
      });
      const a11y = useAccessibleForm(form, 'test-form');
      return { form, a11y };
    });

    const props = result.current.a11y.getFieldProps('email');
    expect(props['aria-invalid']).toBeUndefined();
    expect(props['aria-describedby']).toBeUndefined();
  });

  it('returns ARIA error props when field has error', async () => {
    const { result } = renderHook(() => {
      const form = useForm<FormData>({
        resolver: zodResolver(schema),
        defaultValues: { email: 'bad', name: 'test' },
      });
      const a11y = useAccessibleForm(form, 'test-form');
      return { form, a11y };
    });

    await result.current.form.trigger();
    const props = result.current.a11y.getFieldProps('email');
    expect(props['aria-invalid']).toBe(true);
    expect(props['aria-describedby']).toBe('test-form-email-error');
  });

  it('generates correct error id', () => {
    const { result } = renderHook(() => {
      const form = useForm<FormData>({
        resolver: zodResolver(schema),
        defaultValues: { email: '', name: '' },
      });
      const a11y = useAccessibleForm(form, 'test-form');
      return { form, a11y };
    });

    expect(result.current.a11y.getErrorId('email')).toBe('test-form-email-error');
  });

  it('returns empty ariaLiveSummary for no errors', () => {
    const { result } = renderHook(() => {
      const form = useForm<FormData>({
        resolver: zodResolver(schema),
        defaultValues: { email: 'a@b.com', name: 'test' },
      });
      const a11y = useAccessibleForm(form, 'test-form');
      return { form, a11y };
    });

    expect(result.current.a11y.ariaLiveSummary).toBe('');
  });

  it('getFieldProps detects errors after setError', async () => {
    const { result } = renderHook(() => {
      const form = useForm<FormData>({
        resolver: zodResolver(schema),
        defaultValues: { email: '', name: '' },
      });
      const a11y = useAccessibleForm(form, 'test-form');
      return { form, a11y };
    });

    result.current.form.setError('email', { message: 'Invalid email', type: 'validation' });
    result.current.form.setError('name', { message: 'Required', type: 'validation' });

    const emailProps = result.current.a11y.getFieldProps('email');
    const nameProps = result.current.a11y.getFieldProps('name');
    expect(emailProps['aria-invalid']).toBe(true);
    expect(nameProps['aria-invalid']).toBe(true);
  });
});
