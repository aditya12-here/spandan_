import type { ComponentType, LazyExoticComponent, ReactNode } from 'react';
import type { SpandanRole } from '@/modules/authentication/store';
import type { Permission } from '@/common/permissions/registry';

/**
 * Route registry types — single source of truth for every URL.
 *
 * Phase 2, Decision D-2: typed tree with workspace + permissions.
 */

export type WorkspaceKey = 'public' | 'student' | 'teacher' | 'admin' | 'shared';

export interface RouteMeta {
  /** Document title for the route. Set via `useDocumentRoute`. */
  title: string;
  /** Breadcrumb override. If absent, auto-generated from path. */
  breadcrumb?: string;
  /** Optional icon for Sidebar / Command Palette. */
  icon?: ComponentType<{ className?: string }>;
  /** Whether this route should be cached by the search recents store. */
  trackInRecents?: boolean;
}

export type RouteLoader = () => Promise<{ default: ComponentType }>;

/** A single guard spec; renderer returns children or a redirect. */
export type RouteGuard =
  | { kind: 'auth' }
  | { kind: 'guest' }
  | { kind: 'role'; allow: SpandanRole[] }
  | { kind: 'permission'; permission: Permission }
  | { kind: 'session' }
  | { kind: 'maintenance' };

export interface RouteNode {
  /** Stable id used as React key and analytics id. */
  id: string;
  /** URL path. Supports `:param`. */
  path: string;
  /** Lazy-loaded page element. */
  element: RouteLoader | LazyExoticComponent<ComponentType>;
  /** Workspace ownership. */
  workspace: WorkspaceKey;
  /** Optional explicit role gate (in addition to workspace key). */
  roles?: SpandanRole[];
  /** Ordered list of guards. Run left-to-right. */
  guards?: RouteGuard[];
  /** Page metadata. */
  meta: RouteMeta;
  /** Nested routes. */
  children?: RouteNode[];
  /** Render alongside parent layout (for shared routes like /settings). */
  inline?: boolean;
  /** Skip the workspace layout (for full-bleed pages). */
  bare?: boolean;
}

export interface RouteMatch {
  route: RouteNode;
  params: Record<string, string | undefined>;
  pathname: string;
  search: URLSearchParams;
}

/** Result of resolving a redirect from `state.from`. */
export type RedirectTarget =
  | { kind: 'navigate'; path: string }
  | { kind: 'block' };

/** Optional inline render slot (e.g. workspace chrome). */
export interface RouteSlot {
  name: string;
  render: () => ReactNode;
}