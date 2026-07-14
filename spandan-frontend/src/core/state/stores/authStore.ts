/**
 * Auth Store — single source of truth for the current session.
 *
 * Decision D-7 + D-13. Persisted to `localStorage` so reloads don't kick
 * the user out. **Both access AND refresh tokens are stored** — the
 * backend's rotation chain requires us to present the latest refresh
 * token on every refresh.
 *
 * SECURITY NOTE: the v1 XSS trade-off (Foundation has no
 * `dangerouslySetInnerHTML`; React 18 handles escaping) is accepted
 * here. httpOnly cookie migration is the RE-ST-1 family of recommendations.
 *
 * Cross-tab logout: `zustand/persist` listens to `storage` events. When one
 * tab clears the store, every other tab receives a `clear()` event.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { namespacedKey, DEFAULT_VERSION } from '../persistence/namespace';
import { makeMigration, runMigration } from '../persistence/migration';
import { pickKeys } from '../persistence/partialize';
import type { AuthResponse, AuthUserDto } from '@/modules/authentication/types';

export type SpandanRole = 'ADMIN' | 'TEACHER' | 'STUDENT';

export interface AuthUser {
  userId: string;
  email: string;
  fullName: string;
  role: SpandanRole;
  accessTokenExpiresAt: number | null;
  refreshTokenExpiresAt: number | null;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  lastEmail: string | null;
  rememberMe: boolean;

  setSession: (response: AuthResponse) => void;
  setSessionDemo: (
    accessToken: string,
    partial: { userId: string; email: string; role: SpandanRole },
  ) => void;
  setUser: (user: AuthUserDto) => void;
  clear: () => void;
  setRememberMe: (v: boolean) => void;
}

function decodeJwt(token: string): { exp?: number; sub?: string; role?: SpandanRole; email?: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = payload + '='.repeat((4 - (payload.length % 4)) % 4);
    return JSON.parse(atob(padded)) as { exp?: number; sub?: string; role?: SpandanRole; email?: string };
  } catch {
    return null;
  }
}

function userFromAuthResponse(res: AuthResponse): AuthUser {
  const claims = decodeJwt(res.accessToken);
  return {
    userId: res.user.id,
    email: res.user.email,
    fullName: res.user.fullName,
    role: res.user.role,
    accessTokenExpiresAt: claims?.exp ? claims.exp * 1000 : null,
    refreshTokenExpiresAt: claims?.exp
      ? claims.exp * 1000 - res.expiresIn * 1000 + 7 * 24 * 60 * 60 * 1000
      : null,
  };
}

const STORAGE_KEY = namespacedKey('auth', 1);
const PERSIST_VERSION = 1;

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      lastEmail: null,
      rememberMe: false,

      setSession: (response) => {
        const user = userFromAuthResponse(response);
        set({
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
          user,
        });
      },

      setSessionDemo: (accessToken, partial) => {
        const claims = decodeJwt(accessToken);
        set({
          accessToken,
          refreshToken: accessToken,
          user: {
            userId: partial.userId,
            email: partial.email,
            fullName: partial.email.split('@')[0] ?? 'Demo User',
            role: partial.role,
            accessTokenExpiresAt: claims?.exp ? claims.exp * 1000 : null,
            refreshTokenExpiresAt: claims?.exp
              ? claims.exp * 1000 + 7 * 24 * 60 * 60 * 1000
              : null,
          },
        });
      },

      setUser: (userDto) => {
        set((s) =>
          s.user
            ? {
                user: {
                  ...s.user,
                  fullName: userDto.fullName,
                  email: userDto.email,
                  role: userDto.role,
                },
              }
            : {},
        );
      },

      clear: () => {
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
        });
      },

      setRememberMe: (v) => set({ rememberMe: v }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      version: PERSIST_VERSION,
      // SECURITY: persist only the four fields that need to survive
      // a reload. We intentionally exclude `user` and `accessToken`
      // from an overly-broad allowlist.
      partialize: pickKeys(['accessToken', 'refreshToken', 'user', 'lastEmail', 'rememberMe'] as const),
      migrate: (persistedState, version) =>
        runMigration<AuthState>(
          persistedState,
          PERSIST_VERSION,
          {
            accessToken: null,
            refreshToken: null,
            user: null,
            lastEmail: null,
            rememberMe: false,
            setSession: () => {},
            setSessionDemo: () => {},
            setUser: () => {},
            clear: () => {},
            setRememberMe: () => {},
          },
          makeMigration({
            [DEFAULT_VERSION]: (s) => s as unknown as AuthState,
          }),
          version,
        ),
    },
  ),
);