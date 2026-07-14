import { describe, it, expect } from 'vitest';
import { sleep, now } from '../time';

describe('now', () => {
  it('returns a number', () => {
    expect(typeof now()).toBe('number');
  });
});

describe('sleep', () => {
  it('resolves after the specified time', async () => {
    const start = Date.now();
    await sleep(10);
    expect(Date.now() - start).toBeGreaterThanOrEqual(5);
  });
});
