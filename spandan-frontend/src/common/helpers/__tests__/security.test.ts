import { describe, it, expect } from 'vitest';
import { sanitizeForLog, maskToken, escapeHtml, escapeAttribute } from '../security';

describe('security re-exports', () => {
  it('sanitizeForLog', () => {
    expect(typeof sanitizeForLog('sensitive')).toBe('string');
  });

  it('maskToken', () => {
    const masked = maskToken('abcdef123456');
    expect(masked).toContain('...');
    expect(masked.length).toBeLessThanOrEqual('abcdef123456'.length);
  });

  it('escapeHtml', () => {
    expect(escapeHtml('<script>')).toBe('&lt;script&gt;');
  });

  it('escapeAttribute', () => {
    expect(typeof escapeAttribute('test"value')).toBe('string');
  });
});
