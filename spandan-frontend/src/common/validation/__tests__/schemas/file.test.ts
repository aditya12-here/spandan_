import { describe, it, expect } from 'vitest';
import { createFileSchema, imageSchema, validateFile } from '../../schemas/file';

function createMockFile(name: string, type: string, size: number): File {
  const blob = new Blob(['x'.repeat(size)], { type });
  return new File([blob], name, { type });
}

describe('createFileSchema', () => {
  it('accepts valid file', () => {
    const file = createMockFile('test.pdf', 'application/pdf', 1024);
    const schema = createFileSchema();
    expect(schema.safeParse(file).success).toBe(true);
  });

  it('rejects file exceeding max size', () => {
    const file = createMockFile('large.pdf', 'application/pdf', 15 * 1024 * 1024);
    const schema = createFileSchema({ maxSizeMB: 10 });
    const result = schema.safeParse(file);
    expect(result.success).toBe(false);
  });

  it('rejects unsupported file type', () => {
    const file = createMockFile('script.exe', 'application/x-msdownload', 1024);
    const schema = createFileSchema();
    const result = schema.safeParse(file);
    expect(result.success).toBe(false);
  });
});

describe('imageSchema', () => {
  it('accepts valid image', () => {
    const file = createMockFile('photo.jpg', 'image/jpeg', 1024);
    expect(imageSchema.safeParse(file).success).toBe(true);
  });

  it('rejects non-image file', () => {
    const file = createMockFile('doc.pdf', 'application/pdf', 1024);
    expect(imageSchema.safeParse(file).success).toBe(false);
  });

  it('rejects oversized image', () => {
    const file = createMockFile('large.jpg', 'image/jpeg', 10 * 1024 * 1024);
    expect(imageSchema.safeParse(file).success).toBe(false);
  });
});

describe('validateFile', () => {
  it('returns null for valid file', () => {
    const file = createMockFile('test.pdf', 'application/pdf', 1024);
    expect(validateFile(file)).toBeNull();
  });

  it('returns error message for invalid file', () => {
    const file = createMockFile('test.exe', 'application/x-msdownload', 1024);
    expect(validateFile(file)).not.toBeNull();
  });
});
