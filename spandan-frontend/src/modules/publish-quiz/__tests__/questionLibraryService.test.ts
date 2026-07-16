import { describe, it, expect, vi } from 'vitest';
import { questionLibraryService } from '../api/questionLibraryService';
import { apiClient } from '@/core/api/client';

vi.mock('@/core/api/client', () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

vi.mock('@/core/api/errors', () => ({
  normalizeApiError: (err: unknown) => err,
}));

describe('questionLibraryService', () => {
  it('calls GET /v1/questions/library with params', async () => {
    const mockResponse = { data: { items: [], total: 0, page: 1, pageSize: 20 } };
    (apiClient.get as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

    const result = await questionLibraryService.list({ page: 1 });

    expect(apiClient.get).toHaveBeenCalledWith('/v1/questions/library', {
      params: { page: 1 },
      signal: undefined,
    });
    expect(result).toEqual(mockResponse.data);
  });

  it('passes abort signal', async () => {
    const mockResponse = { data: { items: [], total: 0, page: 1, pageSize: 20 } };
    (apiClient.get as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);
    const signal = new AbortController().signal;

    await questionLibraryService.list({ page: 1 }, signal);

    expect(apiClient.get).toHaveBeenCalledWith('/v1/questions/library', {
      params: { page: 1 },
      signal,
    });
  });

  it('rejects on error', async () => {
    const testError = new Error('Network error');
    (apiClient.get as ReturnType<typeof vi.fn>).mockRejectedValue(testError);

    await expect(questionLibraryService.list({ page: 1 })).rejects.toThrow('Network error');
  });
});
