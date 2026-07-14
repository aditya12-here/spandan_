import { describe, it, expect } from 'vitest';
import { ariaId, focusFirstFocusable, announceToScreenReader, trapTab } from '../accessibility';

describe('accessibility re-exports', () => {
  it('ariaId returns a string', () => {
    expect(typeof ariaId('test')).toBe('string');
  });

  it('focusFirstFocusable is a function', () => {
    expect(typeof focusFirstFocusable).toBe('function');
  });

  it('announceToScreenReader is a function', () => {
    expect(typeof announceToScreenReader).toBe('function');
  });

  it('trapTab returns a cleanup function', () => {
    const el = document.createElement('div');
    const cleanup = trapTab(el);
    expect(typeof cleanup).toBe('function');
    cleanup();
  });
});
