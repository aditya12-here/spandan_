const PII_PATTERNS = [
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/,
  /\b(?:\+?1[-.\s]?)?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}\b/,
  /\b(?:\d{4}[-.\s]?){3}\d{4}\b/,
];

export function containsPii(s: string): boolean {
  return PII_PATTERNS.some((pattern) => pattern.test(s));
}
