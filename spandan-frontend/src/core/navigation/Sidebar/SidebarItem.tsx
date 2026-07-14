import { NavLink } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import type { NavItem } from '../registry/navTypes';
import { isPathActive } from '../utils/routeHelpers';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * SidebarItem — single row inside the sidebar.
 */
interface SidebarItemProps {
  item: NavItem;
  iconSlot?: ReactNode;
  collapsed?: boolean;
  onSelect?: () => void;
}

export function SidebarItem({ item, iconSlot, collapsed, onSelect }: SidebarItemProps) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onSelect}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-3 rounded-md h-9 px-3',
          'text-body-sm transition-colors duration-fast',
          isActive || isPathActive(window.location.pathname, item.to, item.end)
            ? 'bg-subtle text-text-primary font-medium'
            : 'text-text-secondary hover:bg-subtle hover:text-text-primary',
          collapsed && 'justify-center px-0',
        )
      }
    >
      {Icon ? (
        <span className="h-4 w-4 shrink-0" aria-hidden="true">
          {iconSlot ?? <Icon className="h-4 w-4" />}
        </span>
      ) : null}
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{item.label}</span>
          {item.badge ? <SidebarBadge badge={item.badge} /> : null}
          {item.children && item.children.length > 0 ? (
            <ChevronRight className="h-3 w-3 text-text-tertiary shrink-0" aria-hidden="true" />
          ) : null}
        </>
      )}
    </NavLink>
  );
}

function SidebarBadge({ badge }: { badge: NonNullable<NavItem['badge']> }) {
  if (badge.kind === 'dot') {
    return (
      <span
        aria-label="Unread"
        className="h-2 w-2 rounded-full bg-feedback-info shrink-0"
      />
    );
  }
  if (badge.kind === 'live') {
    return (
      <span
        aria-label="Live"
        className="h-2 w-2 rounded-full bg-feedback-success animate-pulse shrink-0"
      />
    );
  }
  if (typeof badge.count !== 'number' || badge.count <= 0) return null;
  return (
    <span
      aria-label={`${badge.count} unread`}
      className="inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-full bg-feedback-info text-text-inverse text-caption font-semibold tnum shrink-0"
    >
      {badge.count > 99 ? '99+' : badge.count}
    </span>
  );
}