import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from '../Button';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * Drawer — side panel for navigation-adjacent content (filters, details,
 * secondary navigation). Slides in from a chosen edge; persistent drawers
 * stay open across navigation.
 *
 * Use drawer when the content is **adjacent** to the page (filters, related
 * lists, quick info). Use modal when the content is **blocking** (must be
 * addressed before continuing). Use a context panel (Layout) when the panel
 * is permanent chrome around the page — drawer is for on-demand panels.
 */
interface DrawerProps {
  open: boolean;
  onClose: () => void;
  /** Which edge to slide from. */
  side?: 'left' | 'right';
  /** Header text. */
  title: string;
  description?: string;
  /** Footer (typically action buttons). Optional. */
  footer?: ReactNode;
  children: ReactNode;
  /** Width preset. Default `md`. */
  size?: 'sm' | 'md' | 'lg';
  /** Persistent drawers don't close on ESC or click-outside. */
  persistent?: boolean;
  className?: string;
}

const sizeMap = {
  sm: 'w-80',
  md: 'w-[28rem]',
  lg: 'w-[36rem]',
} as const;

export function Drawer({
  open,
  onClose,
  side = 'right',
  title,
  description,
  footer,
  children,
  size = 'md',
  persistent = false,
  className,
}: DrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  // Body scroll lock + ESC + focus return.
  useEffect(() => {
    if (!open) return;
    previouslyFocused.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !persistent) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);

    // Focus the panel so keyboard users can tab through it.
    requestAnimationFrame(() => panelRef.current?.focus());

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      previouslyFocused.current?.focus?.();
    };
  }, [open, persistent, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal={!persistent}
      aria-label={title}
      className="fixed inset-0 z-modal"
    >
      {/* Scrim — closes drawer on click unless persistent. */}
      {!persistent && (
        <button
          type="button"
          aria-label="Close drawer"
          onClick={onClose}
          className="absolute inset-0 bg-overlay backdrop-blur-sm"
        />
      )}

      <div
        ref={panelRef}
        tabIndex={-1}
        className={cn(
          'absolute top-0 bottom-0 bg-elevated border-border-subtle',
          'flex flex-col shadow-lg',
          'focus-visible:outline-none',
          side === 'right'
            ? `right-0 border-l ${sizeMap[size]}`
            : `left-0 border-r ${sizeMap[size]}`,
          className,
        )}
        style={{
          animation: 'drawer-slide-in var(--duration-slow) var(--ease-standard)',
          // Slide from the correct edge. Component overrides the keyframe custom property.
          ['--drawer-slide-from' as string]: side === 'right' ? '100%' : '-100%',
        }}
      >
        <header className="flex items-start justify-between gap-4 p-5 border-b border-border-subtle">
          <div>
            <h2 className="text-h4 font-semibold m-0">{title}</h2>
            {description && (
              <p className="text-body-sm text-text-secondary mt-1 m-0">{description}</p>
            )}
          </div>
          {!persistent && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              aria-label="Close drawer"
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </header>

        <div className="flex-1 p-5 overflow-y-auto">{children}</div>

        {footer && (
          <footer className="p-5 border-t border-border-subtle flex items-center justify-end gap-3">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}