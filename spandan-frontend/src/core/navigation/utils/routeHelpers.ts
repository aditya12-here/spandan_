/**
 * Route helpers — path normalization and matching.
 */

export function normalizePath(path: string): string {
  return '/' + path.replace(/^\/+/, '').replace(/\/+$/, '').replace(/\/+/g, '/');
}

export function isPathActive(
  currentPath: string,
  targetPath: string,
  end: boolean = false,
): boolean {
  const cur = normalizePath(currentPath);
  const tgt = normalizePath(targetPath);
  if (end) return cur === tgt;
  if (cur === tgt) return true;
  return cur.startsWith(tgt + '/');
}

export function pathSegments(path: string): string[] {
  return normalizePath(path).split('/').filter(Boolean);
}

export function pathPrefixes(path: string): string[] {
  const segs = pathSegments(path);
  const out: string[] = [];
  let acc = '';
  for (const seg of segs) {
    acc += '/' + seg;
    out.push(acc);
  }
  return out;
}