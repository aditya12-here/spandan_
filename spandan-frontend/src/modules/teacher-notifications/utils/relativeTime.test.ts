import { describe, it, expect } from 'vitest';
import { relativeTime, formatDate } from '../utils/relativeTime';

describe('relativeTime', () => {
  const now = new Date('2026-07-15T12:00:00Z').getTime();

  it('returns "just now" for future dates', () => {
    const future = new Date(now + 60000).toISOString();
    expect(relativeTime(future)).toBe('just now');
  });

  it('returns "just now" for less than a minute ago', () => {
    const past = new Date(now - 30000).toISOString();
    expect(relativeTime(past)).toBe('just now');
  });

  it('returns minutes ago', () => {
    const past = new Date(now - 5 * 60000).toISOString();
    expect(relativeTime(past)).toBe('5m ago');
  });

  it('returns hours ago', () => {
    const past = new Date(now - 3 * 3600000).toISOString();
    expect(relativeTime(past)).toBe('3h ago');
  });

  it('returns days ago', () => {
    const past = new Date(now - 2 * 86400000).toISOString();
    expect(relativeTime(past)).toBe('2d ago');
  });

  it('returns weeks ago', () => {
    const past = new Date(now - 3 * 7 * 86400000).toISOString();
    expect(relativeTime(past)).toBe('3w ago');
  });

  it('returns months ago', () => {
    const past = new Date(now - 2 * 30 * 86400000).toISOString();
    expect(relativeTime(past)).toBe('2mo ago');
  });
});

describe('formatDate', () => {
  it('formats date correctly', () => {
    const date = '2026-07-15T10:30:00Z';
    const formatted = formatDate(date);
    expect(formatted).toContain('Jul');
    expect(formatted).toContain('15');
    expect(formatted).toContain('2026');
    expect(formatted).toContain('10:30');
  });
});