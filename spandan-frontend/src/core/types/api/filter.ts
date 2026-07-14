export interface FilterParams {
  search?: string;
  filter?: Record<string, string | number | boolean | null>;
}

export interface FilterOption {
  key: string;
  label: string;
  type: 'text' | 'select' | 'date' | 'number' | 'boolean';
  options?: { label: string; value: string }[];
}

export interface FilterState {
  search: string;
  filters: Record<string, string | number | boolean | null>;
}

export interface DateRangeFilter {
  start?: string;
  end?: string;
}

export interface NumericRangeFilter {
  min?: number;
  max?: number;
}
