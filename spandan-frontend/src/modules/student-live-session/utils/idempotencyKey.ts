let counter = 0;

export function generateIdempotencyKey(sessionId: string, questionId: string): string {
  counter += 1;
  const unique = `${Date.now()}-${counter}-${crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;
  return `${sessionId}-${questionId}-${unique}`;
}

export function isDuplicate(key: string, seen: Set<string>): boolean {
  if (seen.has(key)) return true;
  seen.add(key);
  return false;
}
