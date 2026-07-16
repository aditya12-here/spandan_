import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { relativeTime } from '../utils/relativeTime';

describe('relativeTime', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-14T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns "just now" for timestamps less than 60s ago', () => {
    expect(relativeTime('2026-07-14T11:59:45Z')).toBe('just now');
  });

  it('returns "just now" for future timestamps', () => {
    expect(relativeTime('2026-07-14T12:00:05Z')).toBe('just now');
  });

  it('returns minutes ago for timestamps within the hour', () => {
    expect(relativeTime('2026-07-14T11:55:00Z')).toBe('5m ago');
    expect(relativeTime('2026-07-14T11:30:00Z')).toBe('30m ago');
  });

  it('returns hours ago for timestamps within the day', () => {
    expect(relativeTime('2026-07-14T09:00:00Z')).toBe('3h ago');
    expect(relativeTime('2026-07-14T06:00:00Z')).toBe('6h ago');
  });

  it('returns days ago for timestamps within the week', () => {
    expect(relativeTime('2026-07-11T12:00:00Z')).toBe('3d ago');
  });

  it('returns weeks ago for timestamps within the month', () => {
    expect(relativeTime('2026-07-01T12:00:00Z')).toBe('1w ago');
    expect(relativeTime('2026-06-20T12:00:00Z')).toBe('3w ago');
  });

  it('returns months ago for timestamps older than a month', () => {
    expect(relativeTime('2026-06-01T12:00:00Z')).toBe('1mo ago');
  });
});
