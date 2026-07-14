import { lazy, Suspense, type ComponentType } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import type { SpandanRole } from '@/modules/authentication/store';
import { routeRegistry } from './registry/routeRegistry';
import type { RouteNode } from './registry/types';
import { GuardComposer } from './guards/GuardComposer';
import { NotFound } from './error/NotFound';
import { Unauthorized } from './error/Unauthorized';
import { ServerError } from './error/ServerError';
import { NetworkError } from './error/NetworkError';
import { SessionExpired } from './error/SessionExpired';
import { Maintenance } from './error/Maintenance';
import { Spinner } from '@/core/design-system/components/Spinner';
import { useAuthStore } from '@/modules/authentication/store';
import { WORKSPACE_LANDING } from '@/core/layout/utils/workspaces';

const LoginView = lazy(() => import('@/modules/authentication/views/LoginView').then((m) => ({ default: m.LoginView })));
const ForgotPasswordView = lazy(() => import('@/modules/authentication/views/ForgotPasswordView').then((m) => ({ default: m.ForgotPasswordView })));
const OtpView = lazy(() => import('@/modules/authentication/views/OtpView').then((m) => ({ default: m.OtpView })));

function findNodeById(id: string, nodes: RouteNode[]): RouteNode | null {
  for (const n of nodes) {
    if (n.id === id) return n;
    if (n.children) {
      const found = findNodeById(id, n.children);
      if (found) return found;
    }
  }
  return null;
}

function HomeRedirect() {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={WORKSPACE_LANDING[user.role]} replace />;
}

function RouteFallback() {
  return (
    <div role="status" aria-live="polite" className="min-h-[60vh] flex items-center justify-center">
      <Spinner size="lg" label="Loading" />
    </div>
  );
}

function LoginRoute() {
  return <Suspense fallback={<RouteFallback />}><LoginView /></Suspense>;
}

function ForgotPasswordRoute() {
  return <Suspense fallback={<RouteFallback />}><ForgotPasswordView /></Suspense>;
}

function OtpRoute() {
  return <Suspense fallback={<RouteFallback />}><OtpView /></Suspense>;
}

/** Wrapper that applies guards in order. */
function GuardedNode({ node }: { node: RouteNode }) {
  const allow = node.roles;
  const Element = node.element as ComponentType<unknown>;
  if (!node.guards || node.guards.length === 0) {
    return <Element />;
  }
  return (
    <GuardComposer guards={node.guards} allow={allow}>
      <Element />
    </GuardComposer>
  );
}

function InlineGuarded({ node }: { node: RouteNode }) {
  return <GuardedNode node={node} />;
}

function RenderChildren({
  children,
  allow,
}: {
  children: RouteNode[];
  allow?: SpandanRole[];
}) {
  const items = children.map((child) => {
    const isInline = child.id === 'settings' || child.id === 'help';
    if (isInline) {
      return (
        <Route
          key={child.path}
          path={child.path}
          element={<InlineGuarded node={child} />}
        />
      );
    }
    if (child.children && child.children.length > 0) {
      return (
        <Route key={child.path} path={child.path}>
          <RenderChildren children={child.children} allow={allow} />
        </Route>
      );
    }
    return (
      <Route
        key={child.path}
        path={child.path}
        element={<GuardedNode node={child} />}
      />
    );
  });
  return <>{items}</>;
}

export function AppRouter() {
  const studentRoot = findNodeById('student-root', routeRegistry);
  const teacherRoot = findNodeById('teacher-root', routeRegistry);
  const adminRoot = findNodeById('admin-root', routeRegistry);
  const settings = findNodeById('settings', routeRegistry);
  const help = findNodeById('help', routeRegistry);

  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />

      <Route path="/login" element={<LoginRoute />} />
      <Route path="/forgot-password" element={<ForgotPasswordRoute />} />
      <Route path="/otp" element={<OtpRoute />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/404" element={<NotFound />} />
      <Route path="/500" element={<ServerError />} />
      <Route path="/network" element={<NetworkError />} />
      <Route path="/session-expired" element={<SessionExpired />} />
      <Route path="/maintenance" element={<Maintenance />} />

      {settings && (
        <Route path={settings.path} element={<InlineGuarded node={settings} />} />
      )}
      {help && (
        <Route path={help.path} element={<InlineGuarded node={help} />} />
      )}

      {studentRoot && (
        <Route path="/student" element={<GuardedNode node={studentRoot} />}>
          <RenderChildren children={studentRoot.children ?? []} allow={['STUDENT']} />
        </Route>
      )}

      {teacherRoot && (
        <Route path="/teacher" element={<GuardedNode node={teacherRoot} />}>
          <RenderChildren children={teacherRoot.children ?? []} allow={['TEACHER', 'ADMIN']} />
        </Route>
      )}

      {adminRoot && (
        <Route path="/admin" element={<GuardedNode node={adminRoot} />}>
          <RenderChildren children={adminRoot.children ?? []} allow={['ADMIN']} />
        </Route>
      )}

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}