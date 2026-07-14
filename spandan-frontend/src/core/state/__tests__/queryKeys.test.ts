/**
 * Unit tests for queryKeys.
 */

import { describe, it, expect } from 'vitest';
import { queryKeys, pageKey, cursorKey } from '../queryKeys';

describe('queryKeys', () => {
  it('auth.profile is parameterized by userId and uses a sentinel for anonymous', () => {
    expect(queryKeys.auth.profile('u1')).toEqual(['auth', 'profile', 'u1']);
    expect(queryKeys.auth.profile(undefined)).toEqual(['auth', 'profile', 'anonymous']);
  });

  it('auth.all is a singleton tuple', () => {
    expect(queryKeys.auth.all).toEqual(['auth']);
  });

  it('analytics.student joins all + student + id', () => {
    expect(queryKeys.analytics.student('s1')).toEqual(['analytics', 'student', 's1']);
  });

  it('analytics.leaderboard takes the params object as-is', () => {
    const params = { courseId: 'c1', limit: 10 } as const;
    expect(queryKeys.analytics.leaderboard(params)).toEqual([
      'analytics',
      'leaderboard',
      { courseId: 'c1', limit: 10 },
    ]);
  });

  it('polling.sessions.list defaults to empty params', () => {
    const key = queryKeys.polling.sessions.list();
    expect(key[0]).toBe('polling');
    expect(key[1]).toBe('sessions');
    expect(key[2]).toEqual({});
  });

  it('polling.sessions.detail is keyed by sessionId', () => {
    expect(queryKeys.polling.sessions.detail('abc')).toEqual(['polling', 'sessions', 'abc']);
  });

  it('pageKey and cursorKey return stable tuples', () => {
    expect(pageKey(2, 25)).toEqual([2, 25]);
    expect(cursorKey('xyz')).toEqual(['xyz']);
  });
});