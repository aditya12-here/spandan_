import { describe, it, expect } from 'vitest';
import type { OffsetPage, CursorPage, ApiResponse, ApiListResponse, CreatedResponse, EmptyBody, ApiStatus, ErrorCode, SortDirection, FilterParams, ListRequest, ResponseMeta, ListMeta, ApiMetadata } from '../api';

describe('api types', () => {
  it('OffsetPage is generic', () => {
    const page: OffsetPage<string> = { items: ['a'], total: 1, page: 1, pageSize: 10 };
    expect(page.items[0]).toBe('a');
  });

  it('CursorPage has cursor-based pagination', () => {
    const page: CursorPage<number> = { items: [1, 2], nextCursor: null, hasMore: false };
    expect(page.hasMore).toBe(false);
  });

  it('ApiResponse wraps data', () => {
    const res: ApiResponse<string> = { data: 'hello' };
    expect(res.data).toBe('hello');
  });

  it('ApiListResponse wraps array data', () => {
    const res: ApiListResponse<number> = { data: [1, 2], total: 2 };
    expect(res.data.length).toBe(2);
  });

  it('CreatedResponse has id', () => {
    const cr: CreatedResponse = { id: '123' };
    expect(cr.id).toBe('123');
  });

  it('EmptyBody is a record with no keys', () => {
    const eb: EmptyBody = {};
    expect(Object.keys(eb).length).toBe(0);
  });

  it('ApiStatus is a union', () => {
    const status: ApiStatus = 'success';
    expect(['idle', 'loading', 'success', 'error']).toContain(status);
  });

  it('ErrorCode is a union of known codes', () => {
    const code: ErrorCode = 'NOT_FOUND';
    expect(code).toBe('NOT_FOUND');
  });

  it('SortDirection is asc or desc', () => {
    const dir: SortDirection = 'asc';
    expect(['asc', 'desc']).toContain(dir);
  });

  it('FilterParams supports search and filter', () => {
    const fp: FilterParams = { search: 'test', filter: { status: 'active' } };
    expect(fp.search).toBe('test');
  });

  it('ListRequest combines pagination, sort, and filter', () => {
    const lr: ListRequest = { page: 1, pageSize: 20, sortBy: 'name', sortDir: 'asc', search: 'test' };
    expect(lr.page).toBe(1);
  });

  it('ResponseMeta has timestamp', () => {
    const rm: ResponseMeta = { timestamp: '2024-01-01T00:00:00Z' };
    expect(rm.timestamp).toBeDefined();
  });

  it('ListMeta provides pagination metadata', () => {
    const lm: ListMeta = { total: 100, page: 1, pageSize: 10, totalPages: 10, hasNextPage: true, hasPreviousPage: false };
    expect(lm.totalPages).toBe(10);
  });

  it('ApiMetadata is union of ResponseMeta and ListMeta', () => {
    const m1: ApiMetadata = { timestamp: '2024-01-01T00:00:00Z' };
    const m2: ApiMetadata = { total: 100, page: 1, pageSize: 10, totalPages: 10, hasNextPage: true, hasPreviousPage: false };
    expect(m1).toBeDefined();
    expect(m2).toBeDefined();
  });
});
