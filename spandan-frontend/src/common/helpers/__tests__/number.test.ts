import { describe, it, expect } from 'vitest';
import { formatNumber, formatPercent, formatCurrency, formatBytes, clamp, round, sumBy, meanBy, percentageOf } from '../number';

describe('number re-exports', () => {
  it('formatNumber', () => {
    expect(typeof formatNumber(1000)).toBe('string');
  });

  it('formatPercent', () => {
    expect(formatPercent(0.87)).toContain('%');
  });

  it('formatCurrency', () => {
    expect(typeof formatCurrency(100, 'USD')).toBe('string');
  });

  it('formatBytes', () => {
    expect(typeof formatBytes(1024)).toBe('string');
  });

  it('clamp', () => {
    expect(clamp(5, 1, 10)).toBe(5);
    expect(clamp(-1, 1, 10)).toBe(1);
    expect(clamp(15, 1, 10)).toBe(10);
  });

  it('round', () => {
    expect(round(1.234, 2)).toBe(1.23);
  });

  it('sumBy', () => {
    expect(sumBy([{ n: 1 }, { n: 2 }], (x) => x.n)).toBe(3);
  });

  it('meanBy', () => {
    expect(meanBy([{ n: 1 }, { n: 3 }], (x) => x.n)).toBe(2);
  });

  it('percentageOf', () => {
    expect(percentageOf(25, 100)).toBe(25);
  });
});
