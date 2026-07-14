import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useAsyncValidation } from '../../hooks/useAsyncValidation';

describe('useAsyncValidation', () => {
  it('resolves with null for valid input', async () => {
    const validator = vi.fn().mockResolvedValue(null);
    const { result } = renderHook(() => useAsyncValidation(validator, { delay: 0 }));

    const error = await result.current.validate('test');
    expect(error).toBeNull();
  });

  it('resolves with error message for invalid input', async () => {
    const validator = vi.fn().mockResolvedValue('Already taken');
    const { result } = renderHook(() => useAsyncValidation(validator, { delay: 0 }));

    const error = await result.current.validate('test');
    expect(error).toBe('Already taken');
  });

  it('cancels previous validation on new call', async () => {
    const validator = vi.fn().mockResolvedValue('Second error');
    const { result } = renderHook(() => useAsyncValidation(validator, { delay: 50 }));

    const firstPromise = result.current.validate('first');
    const secondPromise = result.current.validate('second');

    const firstResult = await firstPromise;
    const secondResult = await secondPromise;

    expect(firstResult).toBeNull();
    expect(secondResult).toBe('Second error');
  });
});
