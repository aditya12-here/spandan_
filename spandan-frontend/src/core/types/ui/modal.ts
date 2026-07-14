export interface ModalState {
  isOpen: boolean;
  config: ModalConfig | null;
}

export interface ModalConfig {
  title?: string;
  description?: string;
  size: ModalSize;
  showCloseButton: boolean;
  closeOnOverlay: boolean;
  closeOnEsc: boolean;
  footerLabel?: string;
  footerAction?: () => void;
}

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';
