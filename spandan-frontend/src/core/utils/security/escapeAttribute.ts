export function escapeAttribute(s: string): string {
  return s.replace(/[&<>"'/]/g, (ch) => {
    switch (ch) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      case "'": return '&#x27;';
      case '/': return '&#x2F;';
      default: return ch;
    }
  });
}
