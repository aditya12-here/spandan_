import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '../foundation/cn';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** Footer content — typically action buttons. If omitted, no footer is rendered. */
  footer?: ReactNode;
  /** Content body */
  children: ReactNode;
  /** Max-width preset. Defaults to md. */
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const sizeMap = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
} as const;

/**
 * Modal — accessible dialog with focus trap, ESC-to-close, click-outside-to-close,
 * and aria-modal semantics. Uses the native <dialog> for free accessibility wiring.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  footer,
  children,
  size = 'md',
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Close handler — ignores ESC press originating inside our handler loop
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    dialog.addEventListener('cancel', onCancel);
    return () => dialog.removeEventListener('cancel', onCancel);
  }, [onClose]);

  // Click outside the inner content closes the dialog
  const onBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === ref.current) onClose();
  };

  return (
    <dialog
      ref={ref}
      onClick={onBackdropClick}
      aria-labelledby="spandan-modal-title"
      aria-describedby={description ? 'spandan-modal-desc' : undefined}
      className={cn(
        'p-0 m-auto bg-transparent text-text-primary',
        'backdrop:bg-overlay backdrop:backdrop-blur-sm',
      )}
    >
      <div
        className={cn(
          'w-[92vw] bg-elevated rounded-xl border border-border-subtle shadow-lg',
          'flex flex-col max-h-[90vh]',
          sizeMap[size],
        )}
      >
        <header className="flex items-start justify-between gap-4 p-5 border-b border-border-subtle">
          <div>
            <h2 id="spandan-modal-title" className="text-h4 font-semibold m-0">
              {title}
            </h2>
            {description && (
              <p id="spandan-modal-desc" className="text-body-sm text-text-secondary mt-1 m-0">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className={cn(
              'h-8 w-8 rounded-md flex items-center justify-center text-text-secondary',
              'hover:bg-subtle hover:text-text-primary transition-colors duration-fast',
              'focus-visible:outline-2 focus-visible:outline-border-focus',
            )}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="p-5 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <footer className="p-5 border-t border-border-subtle flex items-center justify-end gap-3">
            {footer}
          </footer>
        )}
      </div>
    </dialog>
  );
}