export interface SubmissionState<T = unknown> {
  status: SubmissionStatus;
  result: T | null;
  error: string | null;
  errorCode?: string;
  submittedAt: string | null;
  completedAt: string | null;
}

export type SubmissionStatus = 'idle' | 'validating' | 'submitting' | 'success' | 'error';

import type { FieldError } from './fieldError';

export interface SubmissionResult<T = unknown> {
  success: boolean;
  data: T | null;
  error: string | null;
  errorCode?: string;
  fieldErrors?: FieldError[];
}
