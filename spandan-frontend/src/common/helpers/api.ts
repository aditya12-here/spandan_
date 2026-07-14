import type { AxiosInstance, AxiosRequestConfig } from 'axios';
import { normalizeApiError } from '@/core/api/errors';
import { retryWithBackoff } from '@/core/utils/error';
import type { RetryOptions } from '@/core/utils/error';

export interface CallApiOptions {
  retry?: RetryOptions;
  signal?: AbortSignal;
}

export async function callApi<T>(
  client: AxiosInstance,
  config: AxiosRequestConfig,
  options?: CallApiOptions,
): Promise<T> {
  const { retry: retryOptions, signal } = options ?? {};

  const execute = async (): Promise<T> => {
    try {
      const response = await client({
        ...config,
        signal,
      });
      return response.data as T;
    } catch (err) {
      throw normalizeApiError(err);
    }
  };

  if (retryOptions) {
    return retryWithBackoff(execute, retryOptions);
  }

  return execute();
}
