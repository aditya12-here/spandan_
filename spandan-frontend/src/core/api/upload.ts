import { apiClient } from './client';
import { normalizeApiError } from './errors';
import type { AxiosProgressEvent, AxiosRequestConfig } from 'axios';

export interface UploadResult {
  url: string;
  id: string;
  size: number;
  contentType: string;
}

export interface UploadOptions {
  /** Optional pre-signed URL fields (e.g. S3 PostObject). When provided, the
   *  request is a multipart/form-data POST to that URL instead of /upload. */
  presignedUrl?: string;
  /** Override the default 'file' field name. */
  fieldName?: string;
  /** Per-request timeout. Default: 5 minutes. */
  timeoutMs?: number;
  /** Per-request headers. */
  headers?: Record<string, string>;
  /** Cancellation signal. */
  signal?: AbortSignal;
  /** Progress callback (0..1). */
  onProgress?: (ratio: number) => void;
}

interface UploadEnvelope {
  url: string;
  id: string;
  size: number;
  contentType: string;
}

/**
 * upload — POST a single file to the API Platform and return the resulting URL.
 *
 * Decision D-14. Multipart form-data; progress events; cancellation; per-
 * request timeout. The backend returns an envelope with the hosted URL and
 * the resource id.
 */
export async function upload(
  path: string,
  file: File | Blob,
  options: UploadOptions = {},
): Promise<UploadResult> {
  const {
    presignedUrl,
    fieldName = 'file',
    timeoutMs = 5 * 60 * 1000,
    headers,
    signal,
    onProgress,
  } = options;

  const formData = new FormData();
  formData.append(fieldName, file);

  try {
    const res = await apiClient.post<UploadEnvelope>(
      presignedUrl ?? path,
      formData,
      {
        headers: {
          ...(presignedUrl ? undefined : { 'Content-Type': 'multipart/form-data' }),
          ...headers,
        },
        timeout: timeoutMs,
        signal,
        onUploadProgress: (e: AxiosProgressEvent) => {
          if (onProgress && e.total) {
            onProgress(Math.min(1, e.loaded / e.total));
          }
        },
      } satisfies AxiosRequestConfig,
    );
    return {
      url: res.data.url,
      id: res.data.id,
      size: res.data.size,
      contentType: res.data.contentType,
    };
  } catch (err) {
    throw normalizeApiError(err);
  }
}