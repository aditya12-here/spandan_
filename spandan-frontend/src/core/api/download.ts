import { apiClient } from './client';
import { normalizeApiError } from './errors';
import type { AxiosProgressEvent, AxiosRequestConfig } from 'axios';

export interface DownloadOptions {
  /** Local filename; defaults to server-suggested name. */
  filename?: string;
  /** Per-request timeout. Default: 5 minutes. */
  timeoutMs?: number;
  /** Cancellation signal. */
  signal?: AbortSignal;
  /** Progress callback (0..1). */
  onProgress?: (ratio: number) => void;
}

export interface DownloadResult {
  blob: Blob;
  filename: string;
  size: number;
  contentType: string;
}

/**
 * download — GET a binary file and trigger a browser save.
 *
 * Decision D-15. Always fetches as `Blob` so the response is normalized
 * through `ApiError` and we can retry on 5xx. Filename is taken from the
 * `Content-Disposition` header if present, otherwise from the caller.
 */
export async function download(
  path: string,
  options: DownloadOptions = {},
): Promise<DownloadResult> {
  const { filename, timeoutMs = 5 * 60 * 1000, signal, onProgress } = options;

  try {
    const res = await apiClient.get<Blob>(path, {
      responseType: 'blob',
      timeout: timeoutMs,
      signal,
      onDownloadProgress: (e: AxiosProgressEvent) => {
        if (onProgress && e.total) {
          onProgress(Math.min(1, e.loaded / e.total));
        }
      },
    } satisfies AxiosRequestConfig);

    const contentType = String(res.headers?.['content-type'] ?? 'application/octet-stream');
    const size = Number(res.headers?.['content-length'] ?? res.data.size);

    const dispositionFilename = parseContentDisposition(
      String(res.headers?.['content-disposition'] ?? ''),
    );
    const resolvedFilename = filename ?? dispositionFilename ?? 'download';

    return {
      blob: res.data,
      filename: resolvedFilename,
      size,
      contentType,
    };
  } catch (err) {
    throw normalizeApiError(err);
  }
}

/**
 * Save a Blob to disk via an anchor download. No-op in non-browser envs.
 */
export function saveBlob(blob: Blob, filename: string): void {
  if (typeof document === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  // Revoke after a tick so the browser has time to start the download.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parseContentDisposition(header: string): string | null {
  if (!header) return null;
  // Format: "attachment; filename=foo.csv" or with quoted "attachment; filename=\"foo.csv\""
  const match = header.match(/filename\*?=(?:"([^"]+)"|([^;]+))/i);
  if (!match) return null;
  return (match[1] ?? match[2] ?? '').trim() || null;
}