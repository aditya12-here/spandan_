export interface DrawerState {
  isOpen: boolean;
  config: DrawerConfig | null;
}

export interface DrawerConfig {
  title?: string;
  placement: DrawerPlacement;
  size: DrawerSize;
  showCloseButton: boolean;
  closeOnOverlay: boolean;
}

export type DrawerPlacement = 'left' | 'right' | 'top' | 'bottom';

export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';
