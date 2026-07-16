import { describe, it, expect, vi } from 'vitest';
import { interventionsService } from '../api/interventionsService';

const mockGet = vi.fn();
const mockPost = vi.fn();
const mockPut = vi.fn();
const mockDelete = vi.fn();

vi.mock('@/core/api/client', () => ({
  apiClient: { get: mockGet, post: mockPost, put: mockPut, delete: mockDelete },
}));

vi.mock('@/core/api/errors', () => ({
  normalizeApiError: (err: any) => err,
}));

describe('interventionsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getNotes calls GET with sessionId', async () => {
    mockGet.mockResolvedValue({ data: [{ id: 'n1' }] });
    const result = await interventionsService.getNotes('sess-1');
    expect(mockGet).toHaveBeenCalledWith('/v1/learning-support/sessions/sess-1/notes');
    expect(result).toEqual([{ id: 'n1' }]);
  });

  it('createNote calls POST with sessionId and body', async () => {
    mockPost.mockResolvedValue({ data: { id: 'n1' } });
    const result = await interventionsService.createNote('sess-1', { title: 'Note', content: 'Content' });
    expect(mockPost).toHaveBeenCalledWith('/v1/learning-support/sessions/sess-1/notes', { title: 'Note', content: 'Content' });
    expect(result).toEqual({ id: 'n1' });
  });

  it('updateNote calls PUT with noteId and body', async () => {
    mockPut.mockResolvedValue({ data: { id: 'n1' } });
    const result = await interventionsService.updateNote('n1', { title: 'Updated' });
    expect(mockPut).toHaveBeenCalledWith('/v1/learning-support/notes/n1', { title: 'Updated' });
  });

  it('deleteNote calls DELETE with noteId', async () => {
    mockDelete.mockResolvedValue({});
    await interventionsService.deleteNote('n1');
    expect(mockDelete).toHaveBeenCalledWith('/v1/learning-support/notes/n1');
  });

  it('getDiscussions calls GET with sessionId', async () => {
    mockGet.mockResolvedValue({ data: [] });
    await interventionsService.getDiscussions('sess-1');
    expect(mockGet).toHaveBeenCalledWith('/v1/learning-support/sessions/sess-1/discussions');
  });

  it('createDiscussion calls POST with sessionId and body', async () => {
    mockPost.mockResolvedValue({ data: { id: 'd1' } });
    const result = await interventionsService.createDiscussion('sess-1', { title: 'T', body: 'B' });
    expect(mockPost).toHaveBeenCalledWith('/v1/learning-support/sessions/sess-1/discussions', { title: 'T', body: 'B' });
    expect(result).toEqual({ id: 'd1' });
  });

  it('updateDiscussion calls PUT with discussionId', async () => {
    mockPut.mockResolvedValue({ data: {} });
    await interventionsService.updateDiscussion('d1', { body: 'Updated' });
    expect(mockPut).toHaveBeenCalledWith('/v1/learning-support/discussions/d1', { body: 'Updated' });
  });

  it('deleteDiscussion calls DELETE with discussionId', async () => {
    mockDelete.mockResolvedValue({});
    await interventionsService.deleteDiscussion('d1');
    expect(mockDelete).toHaveBeenCalledWith('/v1/learning-support/discussions/d1');
  });

  it('publish calls POST with sessionId and body', async () => {
    mockPost.mockResolvedValue({});
    await interventionsService.publish('sess-1', { sections: ['notes', 'resources'] });
    expect(mockPost).toHaveBeenCalledWith('/v1/learning-support/sessions/sess-1/publish', { sections: ['notes', 'resources'] });
  });

  it('getAcknowledgements calls GET with sessionId', async () => {
    mockGet.mockResolvedValue({ data: { sessionId: 'sess-1', totalStudents: 10, acknowledgements: [] } });
    const result = await interventionsService.getAcknowledgements('sess-1');
    expect(mockGet).toHaveBeenCalledWith('/v1/learning-support/sessions/sess-1/acknowledgements');
    expect(result.totalStudents).toBe(10);
  });

  it('getEffectiveness calls GET with sessionId', async () => {
    mockGet.mockResolvedValue({ data: { sessionId: 'sess-1', interventionTypes: [], publishedAt: '', metrics: {} } });
    await interventionsService.getEffectiveness('sess-1');
    expect(mockGet).toHaveBeenCalledWith('/v1/learning-support/sessions/sess-1/effectiveness');
  });

  it('rejects on error', async () => {
    const testError = new Error('Network');
    mockGet.mockRejectedValue(testError);
    await expect(interventionsService.getNotes('sess-1')).rejects.toThrow('Network');
  });
});
