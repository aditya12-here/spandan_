import { Search } from 'lucide-react';
import { useLayoutStore } from '../hooks/useLayoutState';

/**
 * GlobalSearch — header-mounted search trigger.
 *
 * Renders as a pressable input. Clicking (or pressing Cmd/Ctrl+K) opens
 * the Command Palette which is the unified search + nav entry point.
 */
export function GlobalSearch() {
  const setOpen = useLayoutStore((s) => s.setCommandPaletteOpen);

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="w-full inline-flex items-center gap-2 h-9 px-3 rounded-md bg-subtle border border-transparent text-text-tertiary text-body-sm hover:border-border-subtle hover:text-text-secondary transition-colors duration-fast"
      aria-label="Search (Cmd/Ctrl+K)"
    >
      <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="flex-1 text-left truncate">Search…</span>
      <kbd className="hidden md:inline text-caption px-1.5 py-0.5 rounded border border-border-subtle bg-surface text-text-tertiary">
        ⌘K
      </kbd>
    </button>
  );
}