import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { NavItem } from '../registry/navTypes';
import { SidebarItem } from './SidebarItem';
import { filterByRole } from '../utils/permissionHelpers';
import { isPathActive } from '../utils/routeHelpers';
import { cn } from '@/core/design-system/foundation/cn';
import type { SpandanRole } from '@/modules/authentication/store';

interface NestedMenuProps {
  item: NavItem;
  role: SpandanRole | null;
  onSelect?: () => void;
}

export function NestedMenu({ item, role, onSelect }: NestedMenuProps) {
  const children = filterByRole(item.children ?? [], role);
  const [open, setOpen] = useState(() =>
    isPathActive(window.location.pathname, item.to, false) ||
    children.some((c) => isPathActive(window.location.pathname, c.to, c.end)),
  );
  const Icon = item.icon;

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={`nested-${item.id}`}
        className={cn(
          'w-full inline-flex items-center gap-3 rounded-md h-9 px-3',
          'text-body-sm transition-colors duration-fast',
          isPathActive(window.location.pathname, item.to, item.end)
            ? 'bg-subtle text-text-primary font-medium'
            : 'text-text-secondary hover:bg-subtle hover:text-text-primary',
        )}
      >
        {Icon ? (
          <span className="h-4 w-4 shrink-0" aria-hidden="true">
            <Icon className="h-4 w-4" />
          </span>
        ) : null}
        <span className="flex-1 text-left truncate">{item.label}</span>
        <ChevronDown
          className={cn(
            'h-3 w-3 text-text-tertiary shrink-0 transition-transform duration-fast',
            open && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>
      {open && children.length > 0 && (
        <ul id={`nested-${item.id}`} className="m-0 p-0 list-none flex flex-col gap-0.5 pl-6 mt-0.5">
          {children.map((child) => (
            <li key={child.id}>
              <SidebarItem item={child} onSelect={onSelect} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}