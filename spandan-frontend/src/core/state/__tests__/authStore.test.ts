/**
 * Unit tests for the auth store.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useAuthStore } from '../stores/authStore';

describe('auth store', () => {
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

  it('clears the session on clear()', () => {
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
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('updates user fields via setUser()', () => {
    // setUser only updates an existing user; the test must seed one first.
    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: {
        userId: 'u1',
        email: 'u@example.com',
        fullName: 'U',
        role: 'STUDENT',
        accessTokenExpiresAt: null,
        refreshTokenExpiresAt: null,
      },
      lastEmail: null,
      rememberMe: false,
    });
    useAuthStore.getState().setUser({
      id: 'u1',
      fullName: 'Updated Name',
      email: 'u@example.com',
      role: 'TEACHER',
    });
    expect(useAuthStore.getState().user?.fullName).toBe('Updated Name');
    expect(useAuthStore.getState().user?.role).toBe('TEACHER');
  });
});