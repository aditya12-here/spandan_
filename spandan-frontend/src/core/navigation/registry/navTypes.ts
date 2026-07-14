import type { LucideIcon } from 'lucide-react';
import type { SpandanRole } from '@/modules/authentication/store';

/**
 * Navigation Registry types.
 *
 * Single source of truth for everything that navigates. The Sidebar,
 * the Command Palette, and the Search overlay all derive their items
 * from this registry.
 */

export type NavBadgeKind = 'count' | 'dot' | 'live';

export interface NavBadge {
  /** Display kind — count (number), dot (boolean), or live (animated). */
  kind: NavBadgeKind;
  /** Numeric value for `kind: 'count'`. */
  count?: number;
}

export interface NavItem {
  /** Stable id used as React key and search id. */
  id: string;
  /** Visible label. */
  label: string;
  /** Route path. */
  to: string;
  /** Lucide icon component. */
  icon?: LucideIcon;
  /** Exact match for active state (use on index pages). */
  end?: boolean;
  /** Restrict to roles. Empty/undefined = visible to everyone. */
  roles?: SpandanRole[];
  /** Optional badge (unread count, live indicator). */
  badge?: NavBadge;
  /** One level of children. */
  children?: NavItem[];
  /** Search boost keywords (in addition to label). */
  keywords?: string[];
  /** Hide without removing from the registry. */
  hidden?: boolean;
  /** Optional description (used in palette / tooltip). */
  description?: string;
}

/**
 * NavGroup — section header + items.
 *
 * Groups let us cluster related items (e.g. "Analytics" section
 * inside the Teacher workspace).
 */
export interface NavGroup {
  id: string;
  title: string;
  items: NavItem[];
  /** Roles for the whole group; per-item roles still apply. */
  roles?: SpandanRole[];
  /** Default open state for collapsible groups. */
  defaultOpen?: boolean;
  /** Hide the entire group. */
  hidden?: boolean;
}

export interface WorkspaceNav {
  role: SpandanRole;
  /** Top-level groups for the sidebar. */
  groups: NavGroup[];
  /** Optional flat list of utility items (settings, help). */
  utility?: NavItem[];
}