import { useAuthStore } from '@/modules/authentication/store';
import { SidebarItem } from './SidebarItem';
import { WORKSPACE_NAV_LISTS } from '../utils/workspaces';
import { useLayoutStore } from '../hooks/useLayoutState';
import { useResponsive } from '../hooks/useResponsiveBreakpoint';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * Sidebar — left navigation rail.
 *
 * Renders role-specific nav items from `WORKSPACE_NAV_LISTS`. Collapses on
 * tablet (rail mode); hidden on mobile (BottomNav takes over).
 *
 * Accessibility:
 *   - `<aside role="navigation" aria-label="Primary">`
 *   - Active route marked with `aria-current="page"`
 */
export function Sidebar() {
  const user = useAuthStore((s) => s.user);
  const collapsed = useLayoutStore((s) => s.sidebarCollapsed);
  const toggle = useLayoutStore((s) => s.toggleSidebar);
  const { isMobile } = useResponsive();

  if (!user) return null;
  if (isMobile) return null;

  const items = WORKSPACE_NAV_LISTS[user.role];

  return (
    <aside
      role="navigation"
      aria-label="Primary"
      className={cn(
        'hidden lg:block',
        'border-r border-border-subtle bg-surface',
        'transition-[width] duration-base ease-standard',
        collapsed ? 'w-16' : 'w-60',
      )}
    >
      <nav className="sticky top-14 h-[calc(100vh-3.5rem)] flex flex-col">
        <ul className="flex-1 overflow-y-auto py-3 px-2 m-0 list-none flex flex-col gap-0.5">
          {items.map((item) => (
            <li key={item.to}>
              <SidebarItem
                to={item.to}
                label={item.label}
                icon={<item.icon className="h-4 w-4" aria-hidden="true" />}
                collapsed={collapsed}
              />
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={toggle}
          className="h-9 mx-2 mb-2 inline-flex items-center justify-center gap-1 rounded-md text-caption text-text-tertiary hover:bg-subtle transition-colors duration-fast"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </nav>
    </aside>
  );
}