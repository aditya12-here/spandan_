import { describe, it, expect, vi } from 'vitest';
import { getReducedMotion, isHighContrast, uiPreferences } from '../ui';

function createMockWindow(prefersReducedMotion: boolean, prefersHighContrast: boolean): Window {
  return {
    matchMedia: (query: string) => ({
      matches:
        query === '(prefers-reduced-motion: reduce)' ? prefersReducedMotion : prefersHighContrast,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
      onchange: null,
    }),
  } as unknown as Window;
}

describe('getReducedMotion', () => {
  it('returns true when reduced motion is preferred', () => {
    const win = createMockWindow(true, false);
    expect(getReducedMotion(win)).toBe(true);
  });

  it('returns false when reduced motion is not preferred', () => {
    const win = createMockWindow(false, false);
    expect(getReducedMotion(win)).toBe(false);
  });

  it('returns false when no window', () => {
    expect(getReducedMotion(undefined)).toBe(false);
  });
});

describe('isHighContrast', () => {
  it('returns true when high contrast is preferred', () => {
    const win = createMockWindow(false, true);
    expect(isHighContrast(win)).toBe(true);
  });

  it('returns false when high contrast is not preferred', () => {
    const win = createMockWindow(false, false);
    expect(isHighContrast(win)).toBe(false);
  });
});

describe('uiPreferences', () => {
  it('returns aggregated preferences', () => {
    const win = createMockWindow(true, true);
    const prefs = uiPreferences(win);
    expect(prefs.reducedMotion).toBe(true);
    expect(prefs.highContrast).toBe(true);
  });
});
