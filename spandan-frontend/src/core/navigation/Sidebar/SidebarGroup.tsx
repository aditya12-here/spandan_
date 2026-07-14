import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { NavGroup as NavGroupType } from '../registry/navTypes';
import { SidebarItem } from './SidebarItem';
import { NestedMenu } from './NestedMenu';
import { filterByRole } from '../utils/permissionHelpers';
import { cn } from '@/core/design-system/foundation/cn';
import type { SpandanRole } from '@/modules/authentication/store';

interface SidebarGroupProps {
  group: NavGroupType;
  role: SpandanRole | null;
  collapsed?: boolean;
  onItemSelect?: () => void;
}

export function SidebarGroup({ group, role, collapsed, onItemSelect }: SidebarGroupProps) {
  const [open, setOpen] = useState(group.defaultOpen ?? true);

  const visibleItems = filterByRole(group.items, role);
  if (group.hidden || visibleItems.length === 0) return null;

  return (
    <section aria-label={group.title} className="flex flex-col gap-0.5">
      {!collapsed && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={`group-${group.id}`}
          className="inline-flex items-center gap-1 h-7 px-2 rounded text-caption uppercase tracking-wide text-text-tertiary hover:text-text-secondary transition-colors duration-fast"
        >
          {open ? (
            <ChevronDown className="h-3 w-3" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-3 w-3" aria-hidden="true" />
          )}
          {group.title}
        </button>
      )}
      {(open || collapsed) && (
        <ul
          id={`group-${group.id}`}
          className={cn(
            'm-0 p-0 list-none flex flex-col gap-0.5',
            !collapsed && 'pl-1',
          )}
        >
          {visibleItems.map((item) => (
            <li key={item.id}>
              {item.children && item.children.length > 0 && !collapsed ? (
                <NestedMenu item={item} role={role} onSelect={onItemSelect} />
              ) : (
                <SidebarItem item={item} collapsed={collapsed} onSelect={onItemSelect} />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}