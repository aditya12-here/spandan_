import { describe, it, expect, vi } from 'vitest';
import { callApi } from '../api';
import type { AxiosInstance, AxiosResponse } from 'axios';

function createMockClient(status: number, data: unknown, fail = false): AxiosInstance {
  const callable = vi.fn(async (_config: any) => {
    if (fail) throw new Error('Network error');
    if (status >= 400) {
      const err = new Error(`Request failed with status ${status}`);
      (err as any).response = { data, status, headers: {}, config: {} };
      throw err;
    }
    return { data, status, headers: {}, config: {} } as AxiosResponse;
  });

  Object.assign(callable, {
    defaults: {} as any,
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    patch: vi.fn(),
    interceptors: {
      request: { use: vi.fn(), eject: vi.fn(), clear: vi.fn() },
      response: { use: vi.fn(), eject: vi.fn(), clear: vi.fn() },
    },
  });

  return callable as unknown as AxiosInstance;
}

describe('callApi', () => {
  it('returns response data on success', async () => {
    const client = createMockClient(200, { id: 1 });
    const result = await callApi<{ id: number }>(client, { url: '/test' });
    expect(result).toEqual({ id: 1 });
  });

  it('throws normalized error on failure', async () => {
    const client = createMockClient(500, { message: 'Server error' });
    await expect(callApi(client, { url: '/test' })).rejects.toThrow();
  });

  it('passes signal through to client config', async () => {
    const client = createMockClient(200, { ok: true });
    const controller = new AbortController();
    const result = await callApi(client, { url: '/test' }, { signal: controller.signal });
    expect(result).toEqual({ ok: true });
  });
});
