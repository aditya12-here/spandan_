import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Button } from '@/core/design-system/components/Button';
import { Input } from '@/core/design-system/components/Input';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { PasswordField } from '../components/PasswordField';
import { RememberMeCheckbox } from '../components/RememberMeCheckbox';
import { useLogin } from '../hooks/useLogin';
import { useAuthStore } from '../store';
import { AuthLayout } from '../AuthLayout';
import { SpandanWordmark } from '@/core/layout/header/SpandanWordmark';

/**
 * LoginView — email + password login.
 *
 * The "real" login form per auth context.md. Demo accounts are exposed
 * as a dev affordance behind a "demo" toggle.
 */
export function LoginView() {
  const lastEmail = useAuthStore((s) => s.lastEmail);
  const rememberMe = useAuthStore((s) => s.rememberMe);
  const [email, setEmail] = useState(lastEmail ?? '');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(rememberMe);
  const { submit, isLoading, error, fieldErrors } = useLogin();
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <AuthLayout>
      <Card className="w-full max-w-md">
        <CardHeader className="flex-col items-center gap-3">
          <SpandanWordmark />
          <div className="text-center">
            <CardTitle>Sign in to Spandan</CardTitle>
            <CardDescription>Use your school email and password.</CardDescription>
          </div>
        </CardHeader>
        <CardBody>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(email, password, remember);
            }}
            className="flex flex-col gap-3"
            noValidate
          >
            {error ? <ErrorBanner title={error} /> : null}
            <Input
              id="email"
              type="email"
              label="Email"
              placeholder="you@school.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              autoFocus
              hint={fieldErrors.email}
              invalid={!!fieldErrors.email}
              required
            />
            <PasswordField
              value={password}
              onChange={setPassword}
              error={fieldErrors.password}
              autoFocus={false}
            />
            <div className="flex items-center justify-between">
              <RememberMeCheckbox checked={remember} onChange={setRemember} />
              <Link
                to="/forgot-password"
                className="text-caption text-text-brand no-underline hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Button
              type="submit"
              loading={isLoading}
              disabled={isLoading}
              className="w-full"
            >
              Sign in
            </Button>
          </form>

          {import.meta.env.DEV ? (
            <div className="mt-4 pt-4 border-t border-border-subtle">
              <button
                type="button"
                onClick={() => setDemoOpen((v) => !v)}
                className="text-caption text-text-tertiary hover:text-text-secondary"
              >
                {demoOpen ? 'Hide demo accounts' : 'Show demo accounts (dev only)'}
              </button>
              {demoOpen ? <DemoAccounts /> : null}
            </div>
          ) : null}
        </CardBody>
      </Card>
    </AuthLayout>
  );
}

function DemoAccounts() {
  const setSessionDemo = useAuthStore((s) => s.setSessionDemo);
  const demoSignIn = (role: 'STUDENT' | 'TEACHER' | 'ADMIN') => {
    setSessionDemo(`demo-token-${role.toLowerCase()}`, {
      userId: `demo-${role.toLowerCase()}`,
      email: `demo.${role.toLowerCase()}@spandan.dev`,
      role,
    });
  };
  return (
    <div className="mt-3 flex gap-2">
      <Button size="sm" variant="outline" onClick={() => demoSignIn('STUDENT')}>
        Student
      </Button>
      <Button size="sm" variant="outline" onClick={() => demoSignIn('TEACHER')}>
        Teacher
      </Button>
      <Button size="sm" variant="outline" onClick={() => demoSignIn('ADMIN')}>
        Admin
      </Button>
    </div>
  );
}