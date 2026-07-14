// Public API for the Frontend API layer (core/api).
// Components import from here; never from individual submodules.

// HTTP client
export { apiClient } from './client';

// Primitives
export {
  ApiError,
  normalizeApiError,
  apiErrorMessage,
} from './errors';
export type {
  Iso8601Date,
  OffsetPage,
  CursorPage,
  OffsetParams,
  CursorParams,
  SortParams,
  ListParams,
  EmptyBody,
  CreatedResponse,
  Id,
} from './types';
export { asId } from './types';

// Query keys
export { queryKeys, pageKey, cursorKey } from './queryKeys';
export type { PageOf } from './queryKeys';

// Cancellation
export {
  newAbortController,
  timeoutSignal,
  withTimeout,
  withSignal,
} from './cancellation';

// Upload / Download
export { upload } from './upload';
export type { UploadOptions, UploadResult } from './upload';
export { download, saveBlob } from './download';
export type { DownloadOptions, DownloadResult } from './download';

// Interceptors (advanced)
export { onSessionLost } from './interceptors/response';
export { installRequestInterceptor } from './interceptors/request';
export { installResponseInterceptor } from './interceptors/response';