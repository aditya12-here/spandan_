export function splitFilename(s: string): { name: string; ext: string } {
  const idx = s.lastIndexOf('.');
  if (idx === -1) return { name: s, ext: '' };
  return {
    name: s.slice(0, idx),
    ext: s.slice(idx),
  };
}
