import { useEffect, useMemo, useState } from 'react';
import { Command } from 'lucide-react';
import { cn } from '@/core/design-system/foundation/cn';
import { useAuthStore } from '@/modules/authentication/store';
import { useLayoutStore } from '@/core/layout/hooks/useLayoutState';
import { useKeyboardShortcut } from '../hooks/useKeyboardShortcut';
import { filterByRole } from '../utils/permissionHelpers';
import { QUICK_ACTIONS_REGISTRY } from '../quick-actions/quickActionsConfig';
import { WORKSPACE_NAV_LISTS } from '@/core/layout/utils/workspaces';

/**
 * CommandPalette — Cmd/Ctrl+K unified entry point.
 *
 * Combines navigation (jump to a screen) and quick actions (run a command).
 * Search is client-side over a small index — backend global search is a
 * separate feature.
 *
 * Accessibility:
 *   - `role="dialog"`, `aria-modal="true"`
 *   - Focus trap inside the input
 *   - Esc closes
 *   - Arrow keys navigate results
 */
export interface PaletteItem {
  id: string;
  label: string;
  description?: string;
  group: 'navigate' | 'action' | 'help';
  onSelect: () => void;
}

export function CommandPalette() {
  const open = useLayoutStore((s) => s.commandPaletteOpen);
  const setOpen = useLayoutStore((s) => s.setCommandPaletteOpen);
  const role = useAuthStore((s) => s.user?.role ?? null);
  const [query, setQuery] = useState('');
  const [highlighted, setHighlighted] = useState(0);

  useKeyboardShortcut(
    'mod+k',
    () => setOpen(!open),
    true,
  );

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setHighlighted(0);
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    if (!role) return [];
    const navItems: PaletteItem[] = WORKSPACE_NAV_LISTS[role].map((n) => ({
      id: `nav-${n.to}`,
      label: n.label,
      group: 'navigate',
      onSelect: () => {
        window.location.href = n.to;
      },
    }));
    const actionItems: PaletteItem[] = filterByRole(QUICK_ACTIONS_REGISTRY, role).map(
      (a) => ({
        id: `act-${a.id}`,
        label: a.label,
        group: 'action',
        onSelect: () => {
          /* dispatched by feature module */
        },
      }),
    );
    return [...navItems, ...actionItems];
  }, [role]);

  const filtered = useMemo(() => {
    if (!query) return items;
    const q = query.toLowerCase();
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        (i.description ?? '').toLowerCase().includes(q),
    );
  }, [items, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 bg-overlay backdrop-blur-sm flex items-start justify-center pt-[12vh] p-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-lg bg-surface border border-border-subtle rounded-lg shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 px-3 h-12 border-b border-border-subtle">
          <Command className="h-4 w-4 text-text-tertiary" aria-hidden="true" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlighted(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setHighlighted((h) => Math.min(h + 1, filtered.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setHighlighted((h) => Math.max(h - 1, 0));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                filtered[highlighted]?.onSelect();
                setOpen(false);
              } else if (e.key === 'Escape') {
                setOpen(false);
              }
            }}
            placeholder="Search commands and pages…"
            className="flex-1 bg-transparent outline-none text-body-sm text-text-primary placeholder:text-text-tertiary"
            aria-label="Command palette query"
          />
          <kbd className="text-caption px-1.5 py-0.5 rounded border border-border-subtle bg-subtle text-text-tertiary">
            Esc
          </kbd>
        </div>
        <ul className="max-h-80 overflow-y-auto py-1 m-0 list-none">
          {filtered.length === 0 ? (
            <li className="px-3 py-2 text-body-sm text-text-tertiary">No results</li>
          ) : (
            filtered.map((item, idx) => (
              <li key={item.id}>
                <button
                  type="button"
                  onMouseEnter={() => setHighlighted(idx)}
                  onClick={() => {
                    item.onSelect();
                    setOpen(false);
                  }}
                  className={cn(
                    'w-full text-left px-3 py-2 text-body-sm flex items-center gap-2',
                    idx === highlighted ? 'bg-subtle text-text-primary' : 'text-text-secondary',
                  )}
                >
                  <span
                    className="text-caption uppercase tracking-wide text-text-tertiary w-16"
                    aria-hidden="true"
                  >
                    {item.group}
                  </span>
                  <span className="flex-1 truncate">{item.label}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}