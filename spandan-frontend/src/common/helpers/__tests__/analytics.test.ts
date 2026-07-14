import { describe, it, expect } from 'vitest';
import { formatMetric, formatStat } from '../analytics';
import type { Metric, Stat } from '@/core/types/analytics';

describe('formatMetric', () => {
  it('formats a metric with unit', () => {
    const metric: Metric = {
      id: '1',
      name: 'Students',
      value: 1234,
      unit: 'students',
      category: 'engagement',
      timestamp: '2026-07-11T00:00:00Z',
    };
    const result = formatMetric(metric);
    expect(result).toContain('1,234');
    expect(result).toContain('students');
  });

  it('formats a metric without unit', () => {
    const metric: Metric = {
      id: '2',
      name: 'Score',
      value: 95,
      category: 'performance',
      timestamp: '2026-07-11T00:00:00Z',
    };
    const result = formatMetric(metric);
    expect(result).toBe('95');
  });

  it('respects decimal places option', () => {
    const metric: Metric = {
      id: '3',
      name: 'Rate',
      value: 87.456,
      unit: '%',
      category: 'performance',
      timestamp: '2026-07-11T00:00:00Z',
    };
    const result = formatMetric(metric, { decimals: 1 });
    expect(result).toContain('87.5');
    expect(result).toContain('%');
  });
});

describe('formatStat', () => {
  it('formats number stat', () => {
    const stat: Stat = { label: 'Users', value: 500, trend: 'up', format: 'number' };
    const result = formatStat(stat);
    expect(result).toBe('500');
  });

  it('formats percent stat', () => {
    const stat: Stat = { label: 'Rate', value: 0.875, trend: 'up', format: 'percent' };
    const result = formatStat(stat);
    expect(result).toContain('87');
    expect(result).toContain('%');
  });

  it('defaults to number format when format is not set', () => {
    const stat: Stat = { label: 'Count', value: 42, trend: 'stable' };
    const result = formatStat(stat);
    expect(result).toBe('42');
  });
});
