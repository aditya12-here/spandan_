import { describe, it, expect } from 'vitest';
import { formatNumber, clamp, sumBy, meanBy, round, percentageOf } from '../number';

describe('formatNumber', () => {
  it('formats a number', () => {
    expect(formatNumber(1234.5)).toBe('1,234.5');
  });
});

describe('clamp', () => {
  it('clamps within range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
  });
});

describe('sumBy', () => {
  it('sums values from a function', () => {
    expect(sumBy([1, 2, 3], (x) => x)).toBe(6);
  });
});

describe('meanBy', () => {
  it('calculates mean', () => {
    expect(meanBy([1, 2, 3], (x) => x)).toBe(2);
  });

  it('returns 0 for empty array', () => {
    expect(meanBy([], (x) => x)).toBe(0);
  });
});

describe('round', () => {
  it('rounds to decimal places', () => {
    expect(round(1.234, 2)).toBe(1.23);
  });
});

describe('percentageOf', () => {
  it('calculates percentage', () => {
    expect(percentageOf(25, 100)).toBe(25);
  });

  it('returns 0 when total is 0', () => {
    expect(percentageOf(25, 0)).toBe(0);
  });
});
