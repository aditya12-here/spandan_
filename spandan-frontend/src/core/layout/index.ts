// Public API for the Layout System (core/layout).
// Route guards have moved to core/routing — re-exported here for backward compat.

// App Shell
export { AppShell } from './app-shell/AppShell';
export { ErrorBoundary } from './app-shell/ErrorBoundary';
export { LoadingBoundary } from './app-shell/LoadingBoundary';

// Header
export { Header } from './header/Header';
export { GlobalSearch } from './header/GlobalSearch';
export { NotificationArea } from './header/NotificationArea';
export { ProfileMenu } from './header/ProfileMenu';
export { RealtimeStatusBadge } from './header/RealtimeStatusBadge';
export { SpandanWordmark } from './header/SpandanWordmark';
export { WorkspaceTitle } from './header/WorkspaceTitle';

// Theme switch + Footer + SkipLink + ContentContainer
export { ThemeSwitch } from './ThemeSwitch';
export { Footer } from './Footer';
export { SkipLink } from './SkipLink';
export { ContentContainer } from './ContentContainer';

// Sidebar
export { Sidebar } from './sidebar/Sidebar';
export { SidebarItem } from './sidebar/SidebarItem';
export type { SidebarItemProps } from './sidebar/SidebarItem';

// Navigation primitives (layout-level)
export { BottomNav } from './navigation/BottomNav';
export { Breadcrumb } from './navigation/Breadcrumb';
export { TopNav } from './navigation/TopNav';

// Page Layout
export { PageLayout } from './page-layout/PageLayout';
export { SectionHeader } from './page-layout/SectionHeader';
export { Tabs as PageTabs, TabPanel as PageTabPanel } from './page-layout/Tabs';

// Context Panel
export { ContextPanel } from './context-panel/ContextPanel';

// Workspace Layout
export { WorkspaceLayout } from './workspace-layout/WorkspaceLayout';

// Layout primitives
export {
  Stack,
  Cluster,
  Spacer,
  Divider,
  Toolbar,
} from './utils/layoutPrimitives';

// Hooks
export { useLayoutStore } from './hooks/useLayoutState';
export {
  useResponsive,
  useIsMobile,
  useIsTablet,
  useIsDesktop,
} from './hooks/useResponsiveBreakpoint';
export type { Breakpoint } from './hooks/useResponsiveBreakpoint';
export { useSafeAreaInsets, useHasSafeArea } from './utils/safeArea';
export { useScrollRestoration } from './utils/scrollRestore';
export { useDocumentTitle } from './utils/useDocumentTitle';

// Route guards (backward-compat re-exports from core/routing)
export {
  AuthGuard as ProtectedRoute,
  RoleGuard as RoleRouteGuard,
  GuestGuard,
  useRequireAuth,
} from '@/core/routing';

// Workspace config
export {
  WORKSPACE_LANDING,
  WORKSPACE_NAV_LISTS,
} from './utils/workspaces';
export type { WorkspaceNavItem } from './utils/workspaces';
export {
  WORKSPACE_META,
  workspaceMetaFor,
} from './utils/workspaceMeta';
export type { WorkspaceMeta } from './utils/workspaceMeta';