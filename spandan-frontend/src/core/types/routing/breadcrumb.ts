export interface Breadcrumb {
  items: BreadcrumbItem[];
  source: BreadcrumbSource;
}

export interface BreadcrumbItem {
  label: string;
  path: string;
  icon?: string;
  isActive: boolean;
  isClickable: boolean;
}

export type BreadcrumbSource = 'route' | 'custom' | 'auto';
