import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => cleanup());

// Vitest setup — runs before each test file.
// Ensure localStorage / sessionStorage are usable in jsdom/happy-dom.

// Polyfill matchMedia for happy-dom (older versions miss it).
if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  // @ts-expect-error - jsdom/happy-dom may or may not ship a full matchMedia.
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  });
}