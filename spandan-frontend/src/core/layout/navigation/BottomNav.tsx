import { NavLink } from 'react-router-dom';
import { Home, Activity, BarChart3, BookOpen, User } from 'lucide-react';
import { cn } from '@/core/design-system/foundation/cn';
import { useAuthStore } from '@/modules/authentication/store';
import { useResponsive } from '../hooks/useResponsiveBreakpoint';

interface MobileNavItem {
  to: string;
  label: string;
  icon: typeof Home;
}

const STUDENT_NAV: MobileNavItem[] = [
  { to: '/student/home', label: 'Home', icon: Home },
  { to: '/student/live-session', label: 'Live', icon: Activity },
  { to: '/student/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/student/learning-support', label: 'Learn', icon: BookOpen },
  { to: '/student/profile', label: 'Profile', icon: User },
];

/**
 * BottomNav — mobile bottom navigation.
 *
 * Only renders on mobile (<lg). Capped at 5 items per the design doc.
 * Per-role nav list is loaded from the auth store's role.
 */
export function BottomNav() {
  const { isMobile } = useResponsive();
  const role = useAuthStore((s) => s.user?.role);
  if (!isMobile) return null;
  if (role !== 'STUDENT') return null;

  return (
    <nav
      aria-label="Bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-border-subtle h-14 grid grid-cols-5"
    >
      {STUDENT_NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to.endsWith('home')}
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center justify-center gap-0.5',
              'text-caption transition-colors duration-fast',
              isActive ? 'text-text-brand font-medium' : 'text-text-tertiary',
            )
          }
        >
          <item.icon className="h-5 w-5" aria-hidden="true" />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}