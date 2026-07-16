import { describe, it, expect } from 'vitest';
import { formatPercent, formatResponseTime, formatDiff, formatCount } from '../utils/formatters';
import { TIME_RANGE_PRESETS, getPeriodLabel } from '../utils/period';

describe('formatPercent', () => {
  it('rounds to nearest integer and appends %', () => {
    expect(formatPercent(85.3)).toBe('85%');
    expect(formatPercent(99.9)).toBe('100%');
  });
});

describe('formatResponseTime', () => {
  it('shows ms for sub-second', () => {
    expect(formatResponseTime(500)).toBe('500ms');
  });

  it('shows seconds for >= 1s', () => {
    expect(formatResponseTime(1500)).toBe('1.5s');
  });
});

describe('formatDiff', () => {
  it('prefixes positive with +', () => {
    expect(formatDiff(5)).toBe('+5%');
  });

  it('prefixes negative with -', () => {
    expect(formatDiff(-3)).toBe('-3%');
  });
});

describe('formatCount', () => {
  it('formats numbers with locale separators', () => {
    expect(formatCount(1000)).toMatch(/1,?000/);
  });
});

describe('period utilities', () => {
  it('has 4 presets', () => {
    expect(TIME_RANGE_PRESETS).toHaveLength(4);
  });

  it('getPeriodLabel returns correct label', () => {
    expect(getPeriodLabel('30d')).toBe('30 days');
    expect(getPeriodLabel('all')).toBe('All time');
  });
});
