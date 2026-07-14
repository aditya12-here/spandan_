import { describe, it, expect } from 'vitest';
import { parseIsoDate, formatDate, isToday, isYesterday, addDays, diffInMinutes } from '../date';

describe('parseIsoDate', () => {
  it('parses a valid ISO string', () => {
    const result = parseIsoDate('2026-07-11T12:00:00Z');
    expect(result).toBeInstanceOf(Date);
    expect(result!.toISOString()).toBe('2026-07-11T12:00:00.000Z');
  });

  it('returns null for empty string', () => {
    expect(parseIsoDate('')).toBeNull();
  });

  it('returns null for invalid string', () => {
    expect(parseIsoDate('not-a-date')).toBeNull();
  });
});

describe('isToday', () => {
  it('returns true for today', () => {
    expect(isToday(new Date())).toBe(true);
  });

  it('returns false for yesterday', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    expect(isToday(yesterday)).toBe(false);
  });
});

describe('isYesterday', () => {
  it('returns true for yesterday', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    expect(isYesterday(yesterday)).toBe(true);
  });
});

describe('addDays', () => {
  it('adds days to a date', () => {
    const d = new Date('2026-07-11T00:00:00Z');
    const result = addDays(d, 3);
    expect(result.toISOString()).toBe('2026-07-14T00:00:00.000Z');
  });
});

describe('diffInMinutes', () => {
  it('returns positive difference', () => {
    const a = new Date('2026-07-11T10:00:00Z');
    const b = new Date('2026-07-11T10:30:00Z');
    expect(diffInMinutes(a, b)).toBe(30);
  });
});

describe('formatDate', () => {
  it('formats a date', () => {
    const d = new Date('2026-07-11T12:00:00Z');
    const result = formatDate(d);
    expect(result).toBeTruthy();
  });
});
