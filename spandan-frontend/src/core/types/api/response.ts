export interface ApiResponse<T> {
  data: T;
  message?: string;
  timestamp?: string;
}

export interface ApiListResponse<T> {
  data: T[];
  total: number;
  message?: string;
}

export interface CreatedResponse {
  id: string;
}

export type EmptyBody = Record<string, never>;

export type ApiStatus = 'idle' | 'loading' | 'success' | 'error';

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: unknown;
  retryAfter?: number;
}
