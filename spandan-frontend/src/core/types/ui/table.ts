export interface TableState<T = Record<string, unknown>> {
  data: T[];
  columns: TableColumn<T>[];
  sort: TableSort | null;
  filters: TableFilter[];
  selection: TableSelection;
  loading: boolean;
  page: number;
  pageSize: number;
  total: number;
}

export interface TableColumn<T = Record<string, unknown>> {
  key: keyof T & string;
  label: string;
  sortable: boolean;
  filterable: boolean;
  hidden: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface TableSort {
  column: string;
  direction: 'asc' | 'desc';
}

export interface TableFilter {
  column: string;
  value: string | number | boolean | null;
  operator: 'eq' | 'neq' | 'contains' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'between';
}

export interface TableSelection {
  mode: SelectionMode;
  selectedIds: string[];
  lastSelectedId?: string;
}
