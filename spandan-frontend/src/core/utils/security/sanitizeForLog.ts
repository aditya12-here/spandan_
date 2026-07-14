export function sanitizeForLog(s: string): string {
  return s.replace(/[^ -~]/g, '?').trim();
}
