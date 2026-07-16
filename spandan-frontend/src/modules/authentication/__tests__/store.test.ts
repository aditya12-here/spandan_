/**
 * Unit tests for the auth store (login module re-export).
 *
 * The store lives at `src/core/state/stores/authStore.ts`. Tests cover the
 * public actions documented in the auth context: `setSession`,
 * `setSessionDemo`, `setUser`, `clear`, `setRememberMe`. JWT decode paths
 * are exercised through the public `setSession`/`setSessionDemo` API only.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useAuthStore, type SpandanRole } from '@/core/state/stores/authStore';
import type { AuthResponse } from '@/modules/authentication/types';

/**
 * Build a minimal AuthResponse. The `accessToken` is a base64url-encoded JWT
 * whose payload carries the claims `exp`, `sub`, `role`, `email`.
 */
function makeAccessToken(claims: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const payload = btoa(JSON.stringify(claims))
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const signature = 'sig';
  return `${header}.${payload}.${signature}`;
}

function makeAuthResponse(overrides?: {
  exp?: number;
  expiresIn?: number;
  role?: SpandanRole;
}): AuthResponse {
  const role = overrides?.role ?? 'STUDENT';
  const exp = overrides?.exp ?? Math.floor(Date.now() / 1000) + 900;
  return {
    accessToken: makeAccessToken({
      sub: 'u1',
      email: 'u@example.com',
      role,
      iat: Math.floor(Date.now() / 1000),
      exp,
    }),
    refreshToken: 'r1',
    tokenType: 'Bearer',
    expiresIn: overrides?.expiresIn ?? 900,
    user: {
      id: 'u1',
      fullName: 'U One',
      email: 'u@example.com',
      role,
      lastLoginAt: new Date().toISOString(),
    },
  };
}

describe('auth module — store', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: null,
      lastEmail: null,
      rememberMe: false,
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('clear() resets tokens and user', () => {
    useAuthStore.setState({
      accessToken: 't',
      refreshToken: 'r',
      user: {
        userId: 'u1',
        email: 'u@example.com',
        fullName: 'U',
        role: 'STUDENT',
        accessTokenExpiresAt: null,
        refreshTokenExpiresAt: null,
      },
    });
    useAuthStore.getState().clear();
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().refreshToken).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('setSession() stores tokens and decodes JWT claims', () => {
    const exp = Math.floor(Date.now() / 1000) + 900;
    useAuthStore.getState().setSession(makeAuthResponse({ exp, expiresIn: 900, role: 'TEACHER' }));

    const state = useAuthStore.getState();
    expect(state.accessToken).toBeTypeOf('string');
    expect(state.refreshToken).toBe('r1');
    expect(state.user?.role).toBe('TEACHER');
    expect(state.user?.email).toBe('u@example.com');
    expect(state.user?.accessTokenExpiresAt).toBe(exp * 1000);
  });

  it('setSession() derives refreshTokenExpiresAt from access exp minus expiresIn', () => {
    const exp = Math.floor(Date.now() / 1000) + 900;
    const expiresIn = 900;
    const expectedRefreshExp = exp * 1000 - expiresIn * 1000 + 7 * 24 * 60 * 60 * 1000;

    useAuthStore.getState().setSession(makeAuthResponse({ exp, expiresIn }));
    expect(useAuthStore.getState().user?.refreshTokenExpiresAt).toBe(expectedRefreshExp);
  });

  it('setSession() leaves accessTokenExpiresAt null when JWT has no exp claim', () => {
    const token = makeAccessToken({ sub: 'u1' }); // no exp
    const response: AuthResponse = {
      ...makeAuthResponse(),
      accessToken: token,
    };
    useAuthStore.getState().setSession(response);
    expect(useAuthStore.getState().user?.accessTokenExpiresAt).toBeNull();
  });

  it('setSessionDemo() derives fullName from email local-part when JWT lacks fullName', () => {
    const token = makeAccessToken({ role: 'ADMIN', sub: 'u2', exp: Math.floor(Date.now() / 1000) + 100 });
    useAuthStore.getState().setSessionDemo(token, {
      userId: 'u2',
      email: 'admin@school.com',
      role: 'ADMIN',
    });
    const user = useAuthStore.getState().user;
    expect(user?.fullName).toBe('admin');
    expect(user?.role).toBe('ADMIN');
    expect(user?.accessTokenExpiresAt).not.toBeNull();
  });

  it('setSessionDemo() falls back to "Demo User" for malformed email', () => {
    const token = makeAccessToken({ role: 'STUDENT', exp: Math.floor(Date.now() / 1000) + 100 });
    useAuthStore.getState().setSessionDemo(token, {
      userId: 'u3',
      email: '',
      role: 'STUDENT',
    });
    expect(useAuthStore.getState().user?.fullName).toBe('Demo User');
  });

  it('setUser() is a no-op when no user is present', () => {
    useAuthStore.getState().setUser({
      id: 'u1',
      fullName: 'New',
      email: 'new@example.com',
      role: 'STUDENT',
    });
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('setUser() updates existing user fields in place', () => {
    useAuthStore.setState({
      user: {
        userId: 'u1',
        email: 'u@example.com',
        fullName: 'Old',
        role: 'STUDENT',
        accessTokenExpiresAt: null,
        refreshTokenExpiresAt: null,
      },
    });
    useAuthStore.getState().setUser({
      id: 'u1',
      fullName: 'New',
      email: 'u@example.com',
      role: 'TEACHER',
    });
    const user = useAuthStore.getState().user;
    expect(user?.fullName).toBe('New');
    expect(user?.role).toBe('TEACHER');
    expect(user?.userId).toBe('u1');
  });

  it('setRememberMe(true) flips the flag', () => {
    useAuthStore.getState().setRememberMe(true);
    expect(useAuthStore.getState().rememberMe).toBe(true);
    useAuthStore.getState().setRememberMe(false);
    expect(useAuthStore.getState().rememberMe).toBe(false);
  });

  it('persists tokens across a simulated page reload', () => {
    const exp = Math.floor(Date.now() / 1000) + 900;
    useAuthStore.getState().setSession(makeAuthResponse({ exp, expiresIn: 900 }));

    // Read from localStorage directly (simulates what Zustand persist does on hydration).
    const raw = localStorage.getItem('spandan:auth:v1');
    expect(raw).not.toBeNull();
    const parsed = JSON.parse(raw!);
    expect(parsed.state.accessToken).toBeTypeOf('string');
    expect(parsed.state.refreshToken).toBe('r1');
    expect(parsed.state.user.role).toBe('STUDENT');
  });
});
