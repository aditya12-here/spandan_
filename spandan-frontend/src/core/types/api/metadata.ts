export interface ResponseMeta {
  requestId?: string;
  timestamp: string;
  processingTimeMs?: number;
  apiVersion?: string;
}

export interface ListMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export type ApiMetadata = ResponseMeta | ListMeta;
