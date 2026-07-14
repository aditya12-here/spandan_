import { describe, it, expect } from 'vitest';
import { formatFileSize, mimeTypeFromExtension, splitFilename } from '../file';

describe('formatFileSize', () => {
  it('formats bytes', () => {
    expect(formatFileSize(0)).toBe('0 B');
  });

  it('formats kilobytes', () => {
    expect(formatFileSize(1024)).toBe('1.00 KB');
  });

  it('formats megabytes', () => {
    expect(formatFileSize(1048576)).toBe('1.00 MB');
  });
});

describe('mimeTypeFromExtension', () => {
  it('returns correct MIME type', () => {
    expect(mimeTypeFromExtension('.pdf')).toBe('application/pdf');
    expect(mimeTypeFromExtension('.png')).toBe('image/png');
    expect(mimeTypeFromExtension('.html')).toBe('text/html');
  });

  it('handles extension without dot', () => {
    expect(mimeTypeFromExtension('pdf')).toBe('application/pdf');
  });

  it('returns default for unknown', () => {
    expect(mimeTypeFromExtension('.xyz')).toBe('application/octet-stream');
  });
});

describe('splitFilename', () => {
  it('splits filename and extension', () => {
    expect(splitFilename('file.txt')).toEqual({ name: 'file', ext: '.txt' });
  });

  it('handles file without extension', () => {
    expect(splitFilename('file')).toEqual({ name: 'file', ext: '' });
  });
});
