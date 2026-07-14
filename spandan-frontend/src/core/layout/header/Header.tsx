import { cn } from '@/core/design-system/foundation/cn';
import { useReducedMotion } from '@/core/design-system/foundation/useReducedMotion';
import { SpandanWordmark } from './SpandanWordmark';
import { WorkspaceTitle } from './WorkspaceTitle';
import { GlobalSearch } from './GlobalSearch';
import { NotificationArea } from './NotificationArea';
import { ProfileMenu } from './ProfileMenu';
import { RealtimeStatusBadge } from './RealtimeStatusBadge';
import { ThemeSwitch } from '../ThemeSwitch';

/**
 * Header — the top bar.
 *
 * Three zones (responsive):
 *   - Left:   brand + workspace title (workspace title hides on mobile)
 *   - Center: search
 *   - Right:  realtime status, notifications, theme switch, profile
 *
 * Sticky at top with safe-area inset for iOS notch devices.
 */
export function Header() {
  const reduced = useReducedMotion();

  return (
    <header
      role="banner"
      aria-label="App header"
      className={cn(
        'sticky top-0 z-sticky',
        'h-14 px-4 lg:px-6',
        'flex items-center gap-3 lg:gap-4',
        'bg-surface/95 border-b border-border-subtle',
        'backdrop-blur supports-[backdrop-filter]:bg-surface/80',
        'pt-[env(safe-area-inset-top,0px)]',
        reduced ? 'transition-none' : 'transition-colors duration-fast',
      )}
    >
      <SpandanWordmark />
      <WorkspaceTitle className="ml-1" />

      <div className="flex-1 min-w-0 max-w-2xl mx-2">
        <GlobalSearch />
      </div>

      <div className="flex items-center gap-1 lg:gap-2 shrink-0">
        <RealtimeStatusBadge />
        <NotificationArea />
        <ThemeSwitch />
        <ProfileMenu />
      </div>
    </header>
  );
}