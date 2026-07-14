import { describe, it, expect, vi } from 'vitest';
import { debouncedAsyncValidator } from '../../helpers/async';

describe('debouncedAsyncValidator', () => {
  it('resolves with error message when validator returns one', async () => {
    const validator = vi.fn().mockResolvedValue('Error message');
    const debounced = debouncedAsyncValidator(validator, 50);

    const promise = debounced('test');
    const result = await promise;
    expect(result).toBe('Error message');
    expect(validator).toHaveBeenCalledWith('test', expect.any(AbortSignal));
  });

  it('resolves with null when validator returns null', async () => {
    const validator = vi.fn().mockResolvedValue(null);
    const debounced = debouncedAsyncValidator(validator, 50);

    const result = await debounced('test');
    expect(result).toBeNull();
  });

  it('debounces multiple rapid calls', async () => {
    const validator = vi.fn().mockResolvedValue('Error');
    const debounced = debouncedAsyncValidator(validator, 100);

    debounced('a');
    debounced('ab');
    const promise = debounced('abc');

    const result = await promise;
    expect(result).toBe('Error');
    expect(validator).toHaveBeenCalledTimes(1);
  });
});
