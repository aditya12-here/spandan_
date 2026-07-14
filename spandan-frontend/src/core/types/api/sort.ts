export type SortDirection = 'asc' | 'desc';

export interface SortParams {
  sortBy?: string;
  sortDir?: SortDirection;
}

export interface SortOption {
  label: string;
  value: string;
  direction?: SortDirection;
}

export interface SortState {
  sortBy: string;
  sortDir: SortDirection;
}
