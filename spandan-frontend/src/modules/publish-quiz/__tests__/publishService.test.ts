import { describe, it, expect, vi } from 'vitest';
import { publishService } from '../api/publishService';
import { apiClient } from '@/core/api/client';

vi.mock('@/core/api/client', () => ({
  apiClient: {
    post: vi.fn(),
  },
}));

vi.mock('@/core/api/errors', () => ({
  normalizeApiError: (err: unknown) => err,
}));

describe('publishService', () => {
  it('calls POST /v1/quiz/:sessionId/questions', async () => {
    const mockResponse = {
      data: { sessionId: 's1', questionCount: 3, order: [1, 2, 3], status: 'PUBLISHED' as const },
    };
    (apiClient.post as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

    const result = await publishService.publish('s1', { questionIds: ['q1', 'q2', 'q3'] });

    expect(apiClient.post).toHaveBeenCalledWith('/v1/quiz/s1/questions', { questionIds: ['q1', 'q2', 'q3'] }, { signal: undefined });
    expect(result).toEqual(mockResponse.data);
  });

  it('passes abort signal', async () => {
    const mockResponse = {
      data: { sessionId: 's1', questionCount: 1, order: [1], status: 'PUBLISHED' as const },
    };
    (apiClient.post as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);
    const signal = new AbortController().signal;

    await publishService.publish('s1', { questionIds: ['q1'] }, signal);

    expect(apiClient.post).toHaveBeenCalledWith('/v1/quiz/s1/questions', { questionIds: ['q1'] }, { signal });
  });

  it('rejects on error', async () => {
    const testError = new Error('Publish failed');
    (apiClient.post as ReturnType<typeof vi.fn>).mockRejectedValue(testError);

    await expect(publishService.publish('s1', { questionIds: ['q1'] })).rejects.toThrow('Publish failed');
  });
});
