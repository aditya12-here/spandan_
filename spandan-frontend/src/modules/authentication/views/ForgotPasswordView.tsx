import { Link } from 'react-router-dom';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Button } from '@/core/design-system/components/Button';
import { Input } from '@/core/design-system/components/Input';
import { AuthLayout } from '../AuthLayout';
import { useForgotPassword } from '../hooks/useForgotPassword';

/**
 * ForgotPasswordView — shell.
 *
 * Backend has no forgot-password endpoint. Renders the form disabled with
 * an explanatory message.
 */
export function ForgotPasswordView() {
  const { submit, submitted, isAvailable, message } = useForgotPassword();
  return (
    <AuthLayout>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Forgot password</CardTitle>
          <CardDescription>
            Enter your email and we'll send a reset link.
          </CardDescription>
        </CardHeader>
        <CardBody>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const data = new FormData(form);
              submit(String(data.get('email') ?? ''));
            }}
            className="flex flex-col gap-3"
          >
            <Input
              id="forgot-email"
              name="email"
              type="email"
              label="Email"
              placeholder="you@school.com"
              disabled={!isAvailable}
            />
            <Button type="submit" disabled={!isAvailable}>
              Send reset link
            </Button>
            {!isAvailable ? (
              <p className="text-caption text-text-tertiary m-0 mt-2" role="status">
                {message}
              </p>
            ) : null}
            {submitted ? (
              <p className="text-caption text-feedback-success m-0 mt-2" role="status">
                If that email is registered, a reset link has been sent.
              </p>
            ) : null}
            <Link
              to="/login"
              className="text-caption text-text-brand no-underline hover:underline mt-2"
            >
              ← Back to sign in
            </Link>
          </form>
        </CardBody>
      </Card>
    </AuthLayout>
  );
}