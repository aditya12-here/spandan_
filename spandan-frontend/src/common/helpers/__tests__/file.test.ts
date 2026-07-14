import { describe, it, expect, vi } from 'vitest';
import { exportCsv, exportJson } from '../file';

describe('exportCsv', () => {
  it('creates a CSV string for the given rows', () => {
    const rows = [
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 },
    ];

    const originalCreateObjectURL = URL.createObjectURL;
    const originalRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:test');
    URL.revokeObjectURL = vi.fn();

    const anchor = { href: '', download: '', click: vi.fn() };
    const originalCreateElement = document.createElement.bind(document);
    document.createElement = vi.fn((tag: string) => {
      if (tag === 'a') return anchor as unknown as HTMLAnchorElement;
      return originalCreateElement(tag);
    });

    document.body.appendChild = vi.fn();
    document.body.removeChild = vi.fn();

    exportCsv(rows, 'test.csv');

    expect(anchor.download).toBe('test.csv');
    expect(URL.createObjectURL).toHaveBeenCalled();
    expect(anchor.click).toHaveBeenCalled();

    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  });

  it('handles empty rows', () => {
    const originalCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:empty');

    const anchor = { href: '', download: '', click: vi.fn() };
    const originalCreateElement = document.createElement.bind(document);
    document.createElement = vi.fn((tag: string) => {
      if (tag === 'a') return anchor as unknown as HTMLAnchorElement;
      return originalCreateElement(tag);
    });

    document.body.appendChild = vi.fn();
    document.body.removeChild = vi.fn();

    exportCsv([], 'empty.csv');

    expect(URL.createObjectURL).toHaveBeenCalled();

    URL.createObjectURL = originalCreateObjectURL;
  });
});

describe('exportJson', () => {
  it('creates a JSON blob for the given data', () => {
    const data = { key: 'value' };

    const originalCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:json');

    const anchor = { href: '', download: '', click: vi.fn() };
    const originalCreateElement = document.createElement.bind(document);
    document.createElement = vi.fn((tag: string) => {
      if (tag === 'a') return anchor as unknown as HTMLAnchorElement;
      return originalCreateElement(tag);
    });

    document.body.appendChild = vi.fn();
    document.body.removeChild = vi.fn();

    exportJson(data, 'data.json');

    expect(anchor.download).toBe('data.json');
    expect(anchor.click).toHaveBeenCalled();

    URL.createObjectURL = originalCreateObjectURL;
  });
});
