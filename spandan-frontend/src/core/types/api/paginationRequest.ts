import type { OffsetParams } from './pagination';
import type { SortParams } from './sort';
import type { FilterParams } from './filter';

export interface ListRequest extends OffsetParams, SortParams, FilterParams {}

export interface InfiniteListRequest {
  cursor?: string;
  limit?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  search?: string;
  filter?: Record<string, string | number | boolean | null>;
}

export interface PaginationRequest {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  search?: string;
}
