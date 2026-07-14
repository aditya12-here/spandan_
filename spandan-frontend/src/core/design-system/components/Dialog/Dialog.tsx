import type { ReactNode } from 'react';
import {
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Info,
  ShieldAlert,
  type LucideIcon,
} from 'lucide-react';
import { Modal } from '../Modal';
import { Button } from '../Button';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * Dialog — semantic confirmation/alert wrapper around the existing Modal primitive.
 *
 * Per the design prompt's split: Modal is the structural primitive (already
 * shipped); Dialog is the opinionated tone + icon pattern that prompts usually
 * need. The dialog variant drives the icon and the default button labels.
 *
 * Variants:
 *   - confirmation: blue Info icon, primary confirm
 *   - warning:      amber AlertTriangle, primary confirm + cancel
 *   - success:      green CheckCircle2, primary confirm
 *   - danger:       red AlertCircle, danger confirm + cancel
 *   - delete:       red AlertCircle, danger confirm with explicit destructive copy
 *   - session:      red ShieldAlert, primary "Sign in again"
 *   - permission:   amber ShieldAlert, primary "Request access"
 */

export type DialogVariant =
  | 'confirmation'
  | 'warning'
  | 'success'
  | 'danger'
  | 'delete'
  | 'session'
  | 'permission';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  variant: DialogVariant;
  title: string;
  description?: string;
  /** Body content (e.g. form fields, lists). */
  children?: ReactNode;
  /** Primary action label. Defaults vary by variant. */
  confirmLabel?: string;
  /** Secondary action label. Defaults to "Cancel". */
  cancelLabel?: string;
  onConfirm: () => void;
  /** When true, the confirm action shows a spinner and can't be re-clicked. */
  confirming?: boolean;
  /** Disabled state — prevents confirm even when not loading. */
  disabled?: boolean;
  /** Hide the cancel button (e.g. for non-dismissable alerts). */
  hideCancel?: boolean;
  /** Optional override of the icon. Default is per-variant. */
  icon?: LucideIcon;
}

const variantConfig: Record<
  DialogVariant,
  {
    Icon: LucideIcon;
    iconClass: string;
    defaultConfirmLabel: string;
  }
> = {
  confirmation: {
    Icon: Info,
    iconClass: 'text-feedback-info',
    defaultConfirmLabel: 'Confirm',
  },
  warning: {
    Icon: AlertTriangle,
    iconClass: 'text-feedback-warning',
    defaultConfirmLabel: 'Continue',
  },
  success: {
    Icon: CheckCircle2,
    iconClass: 'text-feedback-success',
    defaultConfirmLabel: 'OK',
  },
  danger: {
    Icon: AlertCircle,
    iconClass: 'text-feedback-error',
    defaultConfirmLabel: 'Confirm',
  },
  delete: {
    Icon: AlertCircle,
    iconClass: 'text-feedback-error',
    defaultConfirmLabel: 'Delete',
  },
  session: {
    Icon: ShieldAlert,
    iconClass: 'text-feedback-error',
    defaultConfirmLabel: 'Sign in again',
  },
  permission: {
    Icon: ShieldAlert,
    iconClass: 'text-feedback-warning',
    defaultConfirmLabel: 'Request access',
  },
};

export function Dialog({
  open,
  onClose,
  variant,
  title,
  description,
  children,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  confirming = false,
  disabled = false,
  hideCancel = false,
  icon,
}: DialogProps) {
  const cfg = variantConfig[variant];
  const Icon = icon ?? cfg.Icon;
  const isDanger = variant === 'danger' || variant === 'delete';

  const handleConfirm = () => {
    if (confirming || disabled) return;
    onConfirm();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          {!hideCancel && (
            <Button variant="ghost" onClick={onClose} disabled={confirming}>
              {cancelLabel}
            </Button>
          )}
          <Button
            variant={isDanger ? 'danger' : 'primary'}
            onClick={handleConfirm}
            loading={confirming}
            disabled={disabled}
          >
            {confirmLabel ?? cfg.defaultConfirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className={cn(
            'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-subtle',
            cfg.iconClass,
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1 text-body-sm text-text-primary">{children}</div>
      </div>
    </Modal>
  );
}