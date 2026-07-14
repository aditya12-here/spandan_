import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { z } from 'zod/v4';
import { useValidatedForm } from '../../integration/rhf';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Too short'),
});

describe('useValidatedForm', () => {
  it('creates form with zod resolver', () => {
    const { result } = renderHook(() =>
      useValidatedForm({
        schema,
        defaultValues: { email: '', password: '' },
      }),
    );

    expect(result.current).toHaveProperty('register');
    expect(result.current).toHaveProperty('handleSubmit');
    expect(result.current).toHaveProperty('formState');
  });

  it('sets field errors on invalid data', async () => {
    const { result } = renderHook(() =>
      useValidatedForm({
        schema,
        defaultValues: { email: 'bad', password: 'sh' },
      }),
    );

    await result.current.trigger();
    const emailState = result.current.getFieldState('email');
    const passwordState = result.current.getFieldState('password');
    expect(emailState.error?.message).toBe('Invalid email');
    expect(passwordState.error?.message).toBe('Too short');
  });

  it('clears errors on valid data', async () => {
    const { result } = renderHook(() =>
      useValidatedForm({
        schema,
        defaultValues: { email: 'test@example.com', password: 'longenough1' },
      }),
    );

    await result.current.trigger();
    const emailState = result.current.getFieldState('email');
    const passwordState = result.current.getFieldState('password');
    expect(emailState.error).toBeUndefined();
    expect(passwordState.error).toBeUndefined();
  });
});
