// Public API for the Navigation System (core/navigation).
// Cross-cutting navigation primitives used by every module.

export { Tabs, TabList, Tab, TabPanel } from './tabs/Tabs';
export { SegmentedControl } from './segmented-control/SegmentedControl';
export type {
  SegmentedControlProps,
  SegmentedOption,
} from './segmented-control/SegmentedControl';

export { ContextSearch } from './search/ContextSearch';
export type { ContextSearchProps } from './search/ContextSearch';

export { NavGroup } from './nav-group/NavGroup';
export type { NavGroupProps } from './nav-group/NavGroup';

export { QuickActionButton, QuickActionList } from './quick-actions/QuickActionButton';
export type { QuickAction } from './quick-actions/QuickActionButton';
export {
  QUICK_ACTIONS_REGISTRY,
  actionsForContext,
} from './quick-actions/quickActionsConfig';

export { CommandPalette } from './command-palette/CommandPalette';
export { registerCommands, getCommands } from './command-palette/commandRegistry';
export type { PaletteItem } from './command-palette/CommandPalette';

export { useKeyboardShortcut } from './hooks/useKeyboardShortcut';
export { useBreadcrumbLabels } from './hooks/useBreadcrumbLabels';
export {
  usePermissionFilteredNav,
  filterByRole,
  isVisibleTo,
  withRoleCheck,
} from './utils/permissionHelpers';
export type { PermissibleItem } from './utils/permissionHelpers';