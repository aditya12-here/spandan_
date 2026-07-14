import { useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/core/design-system/components/Button';
import { workspaceNavRegistry } from '../registry/workspaceNavRegistry';
import { SidebarGroup } from './SidebarGroup';
import { filterByRole } from '../utils/permissionHelpers';
import { cn } from '@/core/design-system/foundation/cn';
import type { SpandanRole } from '@/modules/authentication/store';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  role: SpandanRole | null;
}

export function MobileDrawer({ open, onClose, role }: MobileDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const ws = role ? workspaceNavRegistry[role] : null;

  return (
    <div
      className="fixed inset-0 z-modal flex"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation drawer"
    >
      <div
        className="absolute inset-0 bg-overlay"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cn(
          'relative h-full w-72 max-w-[85vw]',
          'bg-surface border-r border-border-subtle',
          'flex flex-col',
          'animate-[drawer-slide-in_var(--duration-slow)_var(--ease-standard)]',
          '[--drawer-slide-from:-100%]',
        )}
      >
        <div className="flex items-center justify-between p-4 border-b border-border-subtle">
          <h2 className="text-h5 font-semibold text-text-primary m-0">Navigation</h2>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <nav aria-label="Mobile navigation" className="flex-1 overflow-y-auto p-3">
          {ws ? (
            <div className="flex flex-col gap-3">
              {ws.groups.map((group) => (
                <SidebarGroup key={group.id} group={group} role={role} onItemSelect={onClose} />
              ))}
            </div>
          ) : (
            <p className="text-body-sm text-text-tertiary">Not signed in.</p>
          )}
        </nav>
      </div>
    </div>
  );
}

export function filterMobileUtility(role: SpandanRole | null) {
  if (!role) return [];
  const ws = workspaceNavRegistry[role];
  const all: { id: string; label: string; to: string }[] = [];
  for (const group of ws.groups) {
    for (const item of filterByRole(group.items, role)) {
      all.push({ id: item.id, label: item.label, to: item.to });
    }
  }
  return all;
}