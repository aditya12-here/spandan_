import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/core/design-system/foundation/cn';
import { useLayoutStore } from '../hooks/useLayoutState';
import { useResponsive } from '../hooks/useResponsiveBreakpoint';

interface ContextPanelProps {
  children: ReactNode;
  className?: string;
}

/**
 * ContextPanel — optional right-side detail panel.
 *
 * Renders only on desktop (≥lg). Hidden on mobile/tablet per the design
 * doc rule "never rendered empty" — callers should ensure children are
 * meaningful when present.
 */
export function ContextPanel({ children, className }: ContextPanelProps) {
  const open = useLayoutStore((s) => s.contextPanelOpen);
  const setOpen = useLayoutStore((s) => s.setContextPanelOpen);
  const { isDesktop } = useResponsive();

  if (!isDesktop) return <>{children}</>;

  return (
    <div className="grid grid-cols-[1fr_auto] min-h-full">
      <div className="min-w-0">{children}</div>
      <aside
        aria-label="Context details"
        className={cn(
          'border-l border-border-subtle bg-surface',
          'transition-[width] duration-base ease-standard overflow-hidden',
          open ? 'w-[360px]' : 'w-0',
          className,
        )}
      >
        <div className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-caption uppercase tracking-wide text-text-tertiary m-0">
              Details
            </h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close details"
              className="h-7 w-7 inline-flex items-center justify-center rounded-md text-text-tertiary hover:bg-subtle"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          {children ? (
            <div className="flex flex-col gap-4">{/* context content lives here */}</div>
          ) : null}
        </div>
      </aside>
    </div>
  );
}