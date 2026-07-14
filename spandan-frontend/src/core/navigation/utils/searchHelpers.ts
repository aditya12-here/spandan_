import type { NavItem } from '../registry/navTypes';
import { flattenAllNavItems } from '../registry/workspaceNavRegistry';
import type { SpandanRole } from '@/modules/authentication/store';

/**
 * Search scoring — match a query against nav items.
 *
 * Scoring (higher = better):
 *   - exact label match: 1000
 *   - label prefix: 500
 *   - label contains: 250
 *   - keyword exact: 200
 *   - keyword contains: 100
 *   - path match: 50
 *
 * Tie-breaker: alphabetical label.
 */

export interface SearchHit<T = NavItem> {
  item: T;
  role: SpandanRole;
  score: number;
}

function scoreItem(item: NavItem, q: string): number {
  const label = item.label.toLowerCase();
  const query = q.toLowerCase();
  if (label === query) return 1000;
  if (label.startsWith(query)) return 500;
  if (label.includes(query)) return 250;

  let best = 0;
  for (const kw of item.keywords ?? []) {
    const k = kw.toLowerCase();
    if (k === query) best = Math.max(best, 200);
    else if (k.includes(query)) best = Math.max(best, 100);
  }

  const path = item.to.toLowerCase();
  if (path.includes(query)) best = Math.max(best, 50);

  return best;
}

function visibleTo(item: NavItem, role: SpandanRole | null): boolean {
  if (item.hidden) return false;
  if (!item.roles || item.roles.length === 0) return true;
  if (!role) return false;
  return item.roles.includes(role);
}

export function searchNavItems(
  query: string,
  role: SpandanRole | null,
  limit = 25,
): SearchHit[] {
  if (!query.trim()) return [];
  const items = flattenAllNavItems();
  const hits: SearchHit[] = [];

  for (const { role: r, item } of items) {
    if (!visibleTo(item, role)) continue;
    const score = scoreItem(item, query.trim());
    if (score > 0) {
      hits.push({ item, role: r, score });
    }
  }

  hits.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.item.label.localeCompare(b.item.label);
  });

  return hits.slice(0, limit);
}

export function quickJump(query: string, role: SpandanRole | null): SearchHit | null {
  const hits = searchNavItems(query, role, 1);
  return hits[0] ?? null;
}