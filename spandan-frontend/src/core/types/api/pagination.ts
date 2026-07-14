export interface OffsetPage<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface OffsetParams {
  page?: number;
  pageSize?: number;
}

export interface CursorParams {
  cursor?: string;
  limit?: number;
}

export type PaginationParams = OffsetParams | CursorParams;

export type PaginationMode = 'offset' | 'cursor';
