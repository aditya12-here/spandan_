import { describe, it, expect, vi, beforeEach } from 'vitest';
import { questionEditorService } from '../api/questionEditorService';

vi.mock('@/core/api/client', () => ({
  apiClient: {
    post: vi.fn(),
  },
}));

import { apiClient } from '@/core/api/client';

describe('questionEditorService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('save calls POST /api/v1/question-generation/save', async () => {
    const mockResponse = { data: { id: 'q-123' } };
    vi.mocked(apiClient.post).mockResolvedValue(mockResponse);

    const payload = {
      questionText: 'Test?',
      questionType: 'MCQ' as const,
      options: { A: 'a', B: 'b', C: 'c', D: 'd' },
      correctAnswer: 'A',
    };
    const result = await questionEditorService.save(payload);

    expect(apiClient.post).toHaveBeenCalledWith(
      '/api/v1/question-generation/save',
      payload,
      expect.any(Object),
    );
    expect(result).toEqual({ id: 'q-123' });
  });

  it('publish calls POST /api/v1/question-generation/publish', async () => {
    const mockResponse = { data: { setId: 'q-123', publishedAt: '2026-01-01T00:00:00Z', status: 'PUBLISHED' as const } };
    vi.mocked(apiClient.post).mockResolvedValue(mockResponse);

    const result = await questionEditorService.publish({ setId: 'q-123' });

    expect(apiClient.post).toHaveBeenCalledWith(
      '/api/v1/question-generation/publish',
      { setId: 'q-123' },
      expect.any(Object),
    );
    expect(result.status).toBe('PUBLISHED');
  });
});
