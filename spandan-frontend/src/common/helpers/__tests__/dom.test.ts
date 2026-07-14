import { describe, it, expect } from 'vitest';
import { copyToClipboard, scrollIntoViewIfNeeded, viewport } from '../dom';

describe('dom re-exports', () => {
  it('copyToClipboard returns a Promise<boolean>', () => {
    const result = copyToClipboard('text');
    expect(result).toBeInstanceOf(Promise);
  });

  it('scrollIntoViewIfNeeded is a function', () => {
    expect(typeof scrollIntoViewIfNeeded).toBe('function');
  });

  it('viewport returns ViewportSize', () => {
    const vp = viewport();
    expect(vp).toHaveProperty('width');
    expect(vp).toHaveProperty('height');
  });
});
