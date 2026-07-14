export type AsyncState = 'idle' | 'loading' | 'success' | 'error';

export interface LoadingState {
  loading: boolean;
}

export interface ErrorState {
  error: string | null;
  errorCode?: string;
}
