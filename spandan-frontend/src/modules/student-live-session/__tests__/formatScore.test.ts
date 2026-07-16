import { describe, it, expect } from 'vitest';
import { formatScore, formatAccuracy } from '../utils/formatScore';

describe('formatScore', () => {
  it('returns integer as string without decimals', () => {
    expect(formatScore(42)).toBe('42');
  });

  it('formats with specified decimals', () => {
    expect(formatScore(42.567, 2)).toBe('42.57');
  });
});

describe('formatAccuracy', () => {
  it('formats percentage', () => {
    expect(formatAccuracy(85.3)).toBe('85.3%');
  });

  it('clamps to 0–100', () => {
    expect(formatAccuracy(-5)).toBe('0.0%');
    expect(formatAccuracy(150)).toBe('100.0%');
  });
});
