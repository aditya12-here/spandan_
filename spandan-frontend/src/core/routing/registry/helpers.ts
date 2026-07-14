import type { RouteMatch, RouteNode } from './types';
import { normalizePath } from '@/core/navigation/utils/routeHelpers';

/**
 * Registry helpers — read-only queries over the route tree.
 *
 * Phase 2: helpers implement the lookup primitives used by Sidebar,
 * Breadcrumbs, Command Palette, and useFocusRoute.
 */

function flatten(nodes: RouteNode[], parents: string[] = []): RouteNode[] {
  const out: RouteNode[] = [];
  for (const node of nodes) {
    out.push(node);
    if (node.children) out.push(...flatten(node.children, [...parents, node.id]));
  }
  return out;
}

export function getRouteByPath(
  registry: RouteNode[],
  targetPath: string,
): RouteNode | null {
  const normalized = normalizePath(targetPath);
  for (const node of flatten(registry)) {
    if (node.path === normalized) return node;
    // Match prefix routes (workspace wildcards).
    if (node.path.endsWith('/*')) {
      const prefix = node.path.slice(0, -2);
      if (normalized === prefix || normalized.startsWith(prefix + '/')) return node;
    }
  }
  return null;
}

export function listRoutesForWorkspace(
  registry: RouteNode[],
  workspace: 'student' | 'teacher' | 'admin' | 'shared' | 'public',
): RouteNode[] {
  return flatten(registry).filter((n) => n.workspace === workspace);
}

/**
 * Match a pathname against the registry. Returns the deepest matching route
 * (children take precedence over parents).
 */
export function matchRoute(
  registry: RouteNode[],
  pathname: string,
  search: URLSearchParams = new URLSearchParams(),
): RouteMatch | null {
  const normalized = normalizePath(pathname);
  const params: Record<string, string | undefined> = {};

  function visit(node: RouteNode): RouteMatch | null {
    const matched = matchPath(node.path, normalized, params);
    if (!matched) return null;
    if (node.children && node.children.length > 0) {
      for (const child of node.children) {
        const childMatch = visit(child);
        if (childMatch) return childMatch;
      }
    }
    return { route: node, params: { ...params }, pathname: normalized, search };
  }

  for (const node of registry) {
    const match = visit(node);
    if (match) return match;
  }
  return null;
}

/** Minimal path matcher that supports `:param` and `*`. */
function matchPath(
  pattern: string,
  pathname: string,
  out: Record<string, string | undefined>,
): boolean {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = pathname.split('/').filter(Boolean);
  // Allow wildcard patterns ending with `*`.
  const isWildcard = pattern.endsWith('/*');
  const patternStem = isWildcard ? patternParts.slice(0, -1) : patternParts;
  const stemMatch = matchStem(patternStem, pathParts, out);
  if (!stemMatch) return false;
  if (isWildcard) return true;
  return pathParts.length === patternStem.length;
}

function matchStem(
  patternParts: string[],
  pathParts: string[],
  out: Record<string, string | undefined>,
): boolean {
  if (patternParts.length > pathParts.length) return false;
  for (let i = 0; i < patternParts.length; i++) {
    const p = patternParts[i];
    const v = pathParts[i];
    if (p.startsWith(':')) {
      out[p.slice(1)] = decodeURIComponent(v);
    } else if (p !== v) {
      return false;
    }
  }
  return true;
}