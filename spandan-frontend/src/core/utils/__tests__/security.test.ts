import { describe, it, expect } from 'vitest';
import { maskToken, escapeHtml, escapeAttribute, sanitizeForLog, containsPii } from '../security';

describe('maskToken', () => {
  it('masks a long token', () => {
    const token = 'abcdefghijklmnop';
    expect(maskToken(token)).toBe('abcd...mnop');
  });

  it('masks a short token', () => {
    expect(maskToken('abcd')).toBe('abcd');
  });
});

describe('escapeHtml', () => {
  it('escapes HTML special chars', () => {
    expect(escapeHtml('<script>alert("xss")</script>')).toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
  });
});

describe('escapeAttribute', () => {
  it('escapes attribute chars', () => {
    expect(escapeAttribute('test"onclick')).toContain('&quot;');
  });
});

describe('sanitizeForLog', () => {
  it('removes non-printable chars', () => {
    expect(sanitizeForLog('hello\x00world')).toBe('hello?world');
  });
});

describe('containsPii', () => {
  it('detects email', () => {
    expect(containsPii('my email is user@example.com')).toBe(true);
  });

  it('returns false for clean text', () => {
    expect(containsPii('just some text')).toBe(false);
  });
});
