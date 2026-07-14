import { NavLink } from 'react-router-dom';
import { cn } from '@/core/design-system/foundation/cn';

interface TabItem {
  to: string;
  label: string;
  end?: boolean;
}

interface TopNavProps {
  items: TabItem[];
  className?: string;
}

/**
 * TopNav — desktop horizontal tabs.
 *
 * Route-bound tabs (NavLink). For non-route tabs, use Tabs from Navigation.
 */
export function TopNav({ items, className }: TopNavProps) {
  return (
    <nav
      aria-label="Page tabs"
      className={cn(
        'flex items-center gap-1 border-b border-border-subtle overflow-x-auto',
        className,
      )}
    >
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cn(
              'inline-flex items-center h-10 px-4 text-body-sm whitespace-nowrap',
              'transition-colors duration-fast',
              isActive
                ? 'text-text-primary font-medium border-b-2 border-brand-primary -mb-px'
                : 'text-text-secondary hover:text-text-primary',
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}