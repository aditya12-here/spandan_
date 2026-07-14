import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/core/design-system/foundation/cn';
import { Tooltip } from '@/core/design-system/components/Tooltip/Tooltip';

export interface SidebarItemProps {
  to: string;
  label: string;
  icon: ReactNode;
  collapsed?: boolean;
  end?: boolean;
}

/**
 * SidebarItem — single nav entry in the sidebar.
 *
 * Wraps NavLink with icon + label. Tooltip shows the label when collapsed.
 */
export function SidebarItem({
  to,
  label,
  icon,
  collapsed = false,
  end,
}: SidebarItemProps) {
  const content = (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-md h-9 px-3',
          'text-body-sm text-text-secondary',
          'transition-colors duration-fast',
          'hover:bg-subtle hover:text-text-primary',
          isActive && 'bg-subtle text-text-primary font-medium',
          collapsed && 'justify-center px-0',
        )
      }
    >
      <span className="h-4 w-4 shrink-0" aria-hidden="true">
        {icon}
      </span>
      {!collapsed ? <span className="truncate">{label}</span> : null}
    </NavLink>
  );

  if (!collapsed) return content;

  return (
    <Tooltip content={label} side="right">
      {content}
    </Tooltip>
  );
}