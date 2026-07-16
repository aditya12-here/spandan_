/**
 * Integration tests for the route guards.
 *
 * The auth module re-exports the guards from `core/routing` for backward
 * compatibility. Tests use the canonical paths because that's where the
 * implementation actually lives.
 *
 *   1. `<AuthGuard>` with no user  → redirects to /login with `from` state.
 *   2. `<AuthGuard>` with user     → renders children.
 *   3. `<GuestGuard>` with user    → redirects to role's WORKSPACE_LANDING.
 *   4. `<GuestGuard>` with no user → renders children.
 *   5. `<RoleGuard>` wrong role    → redirects to /unauthorized (or admin landing
 *      when admin visits teacher/student pages, per the existing logic).
 *   6. `<RoleGuard>` correct role  → renders children.
 *   7. `useRequireAuth()` returns null for unauthenticated; user object for auth.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/core/state/stores/authStore';
import { AuthGuard } from '@/core/routing/guards/AuthGuard';
import { GuestGuard } from '@/core/routing/guards/GuestGuard';
import { RoleGuard } from '@/core/routing/guards/RoleGuard';
import { useRequireAuth } from '@/core/layout/utils/useRequireAuth';

function LocationProbe() {
  const loc = useLocation();
  return (
    <span data-testid="location">
      {loc.pathname}
      {loc.state?.from ? `?from=${String(loc.state.from)}` : ''}
    </span>
  );
}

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

describe('AuthGuard', () => {
  it('redirects to /login with from state when no user', () => {
    render(
      <MemoryRouter initialEntries={['/student/home']}>
        <Routes>
          <Route
            path="/student/home"
            element={
              <AuthGuard>
                <span>protected</span>
              </AuthGuard>
            }
          />
          <Route path="/login" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByTestId('location')).toHaveTextContent('/login');
    expect(screen.getByTestId('location')).toHaveTextContent('from=/student/home');
    expect(screen.queryByText('protected')).toBeNull();
  });

  it('renders children when user is present', () => {
    useAuthStore.setState({
      user: {
        userId: 'u1',
        email: 'u@example.com',
        fullName: 'U',
        role: 'STUDENT',
        accessTokenExpiresAt: null,
        refreshTokenExpiresAt: null,
      },
    });
    render(
      <MemoryRouter initialEntries={['/student/home']}>
        <Routes>
          <Route
            path="/student/home"
            element={
              <AuthGuard>
                <span>protected</span>
              </AuthGuard>
            }
          />
          <Route path="/login" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText('protected')).toBeTruthy();
    expect(screen.queryByTestId('location')).toBeNull();
  });
});

describe('GuestGuard', () => {
  it('redirects authenticated users to their role landing', () => {
    useAuthStore.setState({
      user: {
        userId: 'u1',
        email: 't@example.com',
        fullName: 'T',
        role: 'TEACHER',
        accessTokenExpiresAt: null,
        refreshTokenExpiresAt: null,
      },
    });
    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route
            path="/login"
            element={
              <GuestGuard>
                <span>login form</span>
              </GuestGuard>
            }
          />
          <Route path="*" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByTestId('location')).toHaveTextContent('/teacher/dashboard');
    expect(screen.queryByText('login form')).toBeNull();
  });

  it('renders children for unauthenticated users', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route
            path="/login"
            element={
              <GuestGuard>
                <span>login form</span>
              </GuestGuard>
            }
          />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText('login form')).toBeTruthy();
  });
});

describe('RoleGuard', () => {
  it('redirects to /login when no user is present', () => {
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <Routes>
          <Route
            path="/admin/dashboard"
            element={
              <RoleGuard allow={['ADMIN']}>
                <span>admin only</span>
              </RoleGuard>
            }
          />
          <Route path="/login" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByTestId('location')).toHaveTextContent('/login');
  });

  it('renders children for users in the allow list', () => {
    useAuthStore.setState({
      user: {
        userId: 'u1',
        email: 't@example.com',
        fullName: 'T',
        role: 'TEACHER',
        accessTokenExpiresAt: null,
        refreshTokenExpiresAt: null,
      },
    });
    render(
      <MemoryRouter initialEntries={['/teacher/dashboard']}>
        <Routes>
          <Route
            path="/teacher/dashboard"
            element={
              <RoleGuard allow={['TEACHER', 'ADMIN']}>
                <span>teacher only</span>
              </RoleGuard>
            }
          />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText('teacher only')).toBeTruthy();
  });

  it('redirects to /unauthorized for a role not in the allow list (TEACHER on ADMIN route)', () => {
    useAuthStore.setState({
      user: {
        userId: 'u1',
        email: 't@example.com',
        fullName: 'T',
        role: 'TEACHER',
        accessTokenExpiresAt: null,
        refreshTokenExpiresAt: null,
      },
    });
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <Routes>
          <Route
            path="/admin/dashboard"
            element={
              <RoleGuard allow={['ADMIN']}>
                <span>admin only</span>
              </RoleGuard>
            }
          />
          <Route path="/unauthorized" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByTestId('location')).toHaveTextContent('/unauthorized');
    expect(screen.queryByText('admin only')).toBeNull();
  });

  it('redirects ADMIN to /admin/dashboard when visiting /teacher/* (admin cross-role)', () => {
    useAuthStore.setState({
      user: {
        userId: 'u1',
        email: 'a@example.com',
        fullName: 'A',
        role: 'ADMIN',
        accessTokenExpiresAt: null,
        refreshTokenExpiresAt: null,
      },
    });
    render(
      <MemoryRouter initialEntries={['/teacher/sessions']}>
        <Routes>
          <Route
            path="/teacher/sessions"
            element={
              <RoleGuard allow={['TEACHER']}>
                <span>teacher only</span>
              </RoleGuard>
            }
          />
          <Route path="/admin/dashboard" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByTestId('location')).toHaveTextContent('/admin/dashboard');
  });
});

describe('useRequireAuth hook', () => {
  it('returns null user when unauthenticated', () => {
    let captured: { user: unknown; hasRole: boolean } | null = null;
    const Probe = () => {
      captured = useRequireAuth();
      return null;
    };
    render(
      <MemoryRouter>
        <Probe />
      </MemoryRouter>,
    );
    expect(captured).not.toBeNull();
    expect(captured!.user).toBeNull();
    expect(captured!.hasRole).toBe(false);
  });

  it('returns user and hasRole=true without a role argument', () => {
    useAuthStore.setState({
      user: {
        userId: 'u1',
        email: 'a@example.com',
        fullName: 'A',
        role: 'ADMIN',
        accessTokenExpiresAt: null,
        refreshTokenExpiresAt: null,
      },
    });
    let captured: { user: unknown; hasRole: boolean } | null = null;
    const Probe = () => {
      captured = useRequireAuth();
      return null;
    };
    render(
      <MemoryRouter>
        <Probe />
      </MemoryRouter>,
    );
    expect(captured!.user).not.toBeNull();
    expect(captured!.hasRole).toBe(true);
  });

  it('returns hasRole=false when role argument does not match', () => {
    useAuthStore.setState({
      user: {
        userId: 'u1',
        email: 's@example.com',
        fullName: 'S',
        role: 'STUDENT',
        accessTokenExpiresAt: null,
        refreshTokenExpiresAt: null,
      },
    });
    let captured: { user: unknown; hasRole: boolean } | null = null;
    const Probe = () => {
      captured = useRequireAuth('ADMIN');
      return null;
    };
    render(
      <MemoryRouter>
        <Probe />
      </MemoryRouter>,
    );
    expect(captured!.hasRole).toBe(false);
  });

  it('returns hasRole=true when role argument matches', () => {
    useAuthStore.setState({
      user: {
        userId: 'u1',
        email: 'a@example.com',
        fullName: 'A',
        role: 'ADMIN',
        accessTokenExpiresAt: null,
        refreshTokenExpiresAt: null,
      },
    });
    let captured: { user: unknown; hasRole: boolean } | null = null;
    const Probe = () => {
      captured = useRequireAuth('ADMIN');
      return null;
    };
    render(
      <MemoryRouter>
        <Probe />
      </MemoryRouter>,
    );
    expect(captured!.hasRole).toBe(true);
  });
});
