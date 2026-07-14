import type { NavItem } from '../registry/navTypes';
import type { SpandanRole } from '@/modules/authentication/store';
import { findNavItemByPath } from '../registry/workspaceNavRegistry';
import { pathPrefixes } from './routeHelpers';

export interface BreadcrumbCrumb {
  path: string;
  label: string;
  icon?: NavItem['icon'];
}

export function autoBreadcrumbs(
  currentPath: string,
  role: SpandanRole | null,
): BreadcrumbCrumb[] {
  const prefixes = pathPrefixes(currentPath);
  const crumbs: BreadcrumbCrumb[] = [];

  for (const prefix of prefixes) {
    const match = findNavItemByPath(prefix);
    if (match && !match.item.hidden) {
      crumbs.push({ path: prefix, label: match.item.label, icon: match.item.icon });
    } else if (!match) {
      crumbs.push({
        path: prefix,
        label: titleCase(prefix.split('/').pop() ?? ''),
      });
    }
  }

  void role;
  return crumbs;
}

function titleCase(s: string): string {
  return s.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}