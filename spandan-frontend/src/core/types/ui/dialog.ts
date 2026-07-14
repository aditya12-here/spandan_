export interface DialogState {
  isOpen: boolean;
  config: DialogConfig | null;
}

export interface DialogConfig {
  title: string;
  description?: string;
  size: DialogSize;
  dismissable: boolean;
  closeOnOverlay?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'default' | 'destructive' | 'confirmation';
}

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';
