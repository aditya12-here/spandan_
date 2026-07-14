const KEY = 'spandan:search:recents';
const LIMIT = 10;

export interface RecentSearch {
  query: string;
  timestamp: number;
}

function readRecents(): RecentSearch[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecentSearch[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeRecents(items: RecentSearch[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(items.slice(0, LIMIT)));
  } catch {
    // ignore
  }
}

export function getRecents(): RecentSearch[] {
  return readRecents();
}

export function addRecent(query: string): RecentSearch[] {
  const trimmed = query.trim();
  if (!trimmed) return getRecents();
  const current = readRecents().filter((r) => r.query !== trimmed);
  const next = [{ query: trimmed, timestamp: Date.now() }, ...current].slice(0, LIMIT);
  writeRecents(next);
  return next;
}

export function clearRecents(): void {
  writeRecents([]);
}