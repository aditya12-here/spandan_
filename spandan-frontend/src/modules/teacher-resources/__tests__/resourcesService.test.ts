import { describe, it, expect, vi } from 'vitest';
import { resourcesService } from '../api/resourcesService';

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

describe('resourcesService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getResources calls GET with sessionId', async () => {
    mockGet.mockResolvedValue({ data: [{ id: 'r1' }] });
    const result = await resourcesService.getResources('sess-1');
    expect(mockGet).toHaveBeenCalledWith('/v1/learning-support/sessions/sess-1/resources');
    expect(result).toEqual([{ id: 'r1' }]);
  });

  it('getResource calls GET with resourceId', async () => {
    mockGet.mockResolvedValue({ data: { id: 'r1' } });
    const result = await resourcesService.getResource('r1');
    expect(mockGet).toHaveBeenCalledWith('/v1/learning-support/resources/r1');
    expect(result).toEqual({ id: 'r1' });
  });

  it('createResource calls POST with sessionId and body', async () => {
    mockPost.mockResolvedValue({ data: { id: 'r1' } });
    const result = await resourcesService.createResource('sess-1', { title: 'New', type: 'pdf', url: 'https://x.com' });
    expect(mockPost).toHaveBeenCalledWith('/v1/learning-support/sessions/sess-1/resources', { title: 'New', type: 'pdf', url: 'https://x.com' });
    expect(result).toEqual({ id: 'r1' });
  });

  it('updateResource calls PUT with resourceId and body', async () => {
    mockPut.mockResolvedValue({ data: { id: 'r1' } });
    await resourcesService.updateResource('r1', { title: 'Updated' });
    expect(mockPut).toHaveBeenCalledWith('/v1/learning-support/resources/r1', { title: 'Updated' });
  });

  it('deleteResource calls DELETE with resourceId', async () => {
    mockDelete.mockResolvedValue({});
    await resourcesService.deleteResource('r1');
    expect(mockDelete).toHaveBeenCalledWith('/v1/learning-support/resources/r1');
  });

  it('publishResource calls POST with resourceId', async () => {
    mockPost.mockResolvedValue({});
    await resourcesService.publishResource('r1');
    expect(mockPost).toHaveBeenCalledWith('/v1/learning-support/resources/r1/publish');
  });

  it('unpublishResource calls POST with resourceId', async () => {
    mockPost.mockResolvedValue({});
    await resourcesService.unpublishResource('r1');
    expect(mockPost).toHaveBeenCalledWith('/v1/learning-support/resources/r1/unpublish');
  });

  it('publishAllResources calls POST with sessionId', async () => {
    mockPost.mockResolvedValue({});
    await resourcesService.publishAllResources('sess-1');
    expect(mockPost).toHaveBeenCalledWith('/v1/learning-support/sessions/sess-1/resources/publish-all');
  });

  it('unpublishAllResources calls POST with sessionId', async () => {
    mockPost.mockResolvedValue({});
    await resourcesService.unpublishAllResources('sess-1');
    expect(mockPost).toHaveBeenCalledWith('/v1/learning-support/sessions/sess-1/resources/unpublish-all');
  });

  it('getPublishStatus calls GET with sessionId', async () => {
    mockGet.mockResolvedValue({ data: { sessionId: 'sess-1', total: 5, published: 3, draft: 2, resources: [] } });
    const result = await resourcesService.getPublishStatus('sess-1');
    expect(mockGet).toHaveBeenCalledWith('/v1/learning-support/sessions/sess-1/resources/publish-status');
    expect(result.total).toBe(5);
  });

  it('getCategories calls GET', async () => {
    mockGet.mockResolvedValue({ data: [] });
    await resourcesService.getCategories();
    expect(mockGet).toHaveBeenCalledWith('/v1/learning-support/resource-categories');
  });

  it('createCategory calls POST with body', async () => {
    mockPost.mockResolvedValue({ data: { id: 'c1', name: 'Homework', resourceCount: 0, createdAt: '2026-01-01T00:00:00.000Z' } });
    const result = await resourcesService.createCategory({ name: 'Homework' });
    expect(mockPost).toHaveBeenCalledWith('/v1/learning-support/resource-categories', { name: 'Homework' });
    expect(result.name).toBe('Homework');
  });

  it('updateCategory calls PUT with categoryId', async () => {
    mockPut.mockResolvedValue({ data: {} });
    await resourcesService.updateCategory('c1', { name: 'Renamed' });
    expect(mockPut).toHaveBeenCalledWith('/v1/learning-support/resource-categories/c1', { name: 'Renamed' });
  });

  it('deleteCategory calls DELETE with categoryId', async () => {
    mockDelete.mockResolvedValue({});
    await resourcesService.deleteCategory('c1');
    expect(mockDelete).toHaveBeenCalledWith('/v1/learning-support/resource-categories/c1');
  });

  it('getResourceHistory calls GET with resourceId', async () => {
    mockGet.mockResolvedValue({ data: [] });
    await resourcesService.getResourceHistory('r1');
    expect(mockGet).toHaveBeenCalledWith('/v1/learning-support/resources/r1/history');
  });

  it('getSessionHistory calls GET with sessionId', async () => {
    mockGet.mockResolvedValue({ data: [] });
    await resourcesService.getSessionHistory('sess-1');
    expect(mockGet).toHaveBeenCalledWith('/v1/learning-support/sessions/sess-1/resources/history');
  });

  it('rejects on error', async () => {
    const testError = new Error('Network');
    mockGet.mockRejectedValue(testError);
    await expect(resourcesService.getResources('sess-1')).rejects.toThrow('Network');
  });
});
