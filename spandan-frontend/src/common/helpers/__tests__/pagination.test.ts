import { describe, it, expect } from 'vitest';
import { offsetFromPage, pageFromOffset, totalPages, pageWindow } from '../pagination';

describe('offsetFromPage', () => {
  it('returns 0 for page 1', () => {
    expect(offsetFromPage(1, 20)).toBe(0);
  });

  it('returns correct offset for later pages', () => {
    expect(offsetFromPage(3, 10)).toBe(20);
  });

  it('clamps negative page to 0', () => {
    expect(offsetFromPage(-1, 10)).toBe(0);
  });
});

describe('pageFromOffset', () => {
  it('returns 1 for offset 0', () => {
    expect(pageFromOffset(0, 20)).toBe(1);
  });

  it('returns correct page for offset', () => {
    expect(pageFromOffset(20, 10)).toBe(3);
  });
});

describe('totalPages', () => {
  it('returns 1 for zero items', () => {
    expect(totalPages(0, 20)).toBe(1);
  });

  it('returns correct page count', () => {
    expect(totalPages(50, 10)).toBe(5);
  });

  it('rounds up', () => {
    expect(totalPages(51, 10)).toBe(6);
  });

  it('returns 0 for zero pageSize', () => {
    expect(totalPages(10, 0)).toBe(0);
  });
});

describe('pageWindow', () => {
  it('returns full range when total fits in window', () => {
    expect(pageWindow(1, 3, 5)).toEqual([1, 2, 3]);
  });

  it('centers window on current page', () => {
    expect(pageWindow(5, 10, 5)).toEqual([3, 4, 5, 6, 7]);
  });

  it('shifts window when current is near start', () => {
    expect(pageWindow(1, 10, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it('shifts window when current is near end', () => {
    expect(pageWindow(10, 10, 5)).toEqual([6, 7, 8, 9, 10]);
  });

  it('returns empty for zero total', () => {
    expect(pageWindow(1, 0, 5)).toEqual([]);
  });
});
