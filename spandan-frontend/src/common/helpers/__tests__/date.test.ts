import { describe, it, expect } from 'vitest';
import { formatDate, parseIsoDate, isToday, isYesterday, addDays, diffInMinutes } from '../date';

describe('date re-exports', () => {
  it('formatDate returns a string', () => {
    const d = new Date('2026-07-11T12:00:00Z');
    expect(typeof formatDate(d)).toBe('string');
  });

  it('parseIsoDate parses a valid ISO string', () => {
    const result = parseIsoDate('2026-07-11T12:00:00Z');
    expect(result).toBeInstanceOf(Date);
  });

  it('isToday returns boolean', () => {
    expect(typeof isToday(new Date())).toBe('boolean');
  });

  it('isYesterday returns boolean', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    expect(typeof isYesterday(yesterday)).toBe('boolean');
  });

  it('addDays returns a Date', () => {
    const d = new Date('2026-07-11T00:00:00Z');
    const result = addDays(d, 1);
    expect(result).toBeInstanceOf(Date);
  });

  it('diffInMinutes returns a number', () => {
    const a = new Date('2026-07-11T10:00:00Z');
    const b = new Date('2026-07-11T10:30:00Z');
    expect(typeof diffInMinutes(a, b)).toBe('number');
  });
});
