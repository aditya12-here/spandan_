import { Link } from 'react-router-dom';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Button } from '@/core/design-system/components/Button';
import { OtpInput } from '../components/OtpInput';
import { AuthLayout } from '../AuthLayout';
import { useOtp } from '../hooks/useOtp';

/**
 * OtpView — shell.
 *
 * Backend has no OTP endpoint. Renders the input disabled with explanation.
 */
export function OtpView() {
  const [otp, setOtp] = useState('');
  const { submit, submitted, isAvailable, message } = useOtp();
  return (
    <AuthLayout>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Enter verification code</CardTitle>
          <CardDescription>
            We sent a 6-digit code to your registered email.
          </CardDescription>
        </CardHeader>
        <CardBody>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(otp);
            }}
            className="flex flex-col gap-4"
          >
            <OtpInput value={otp} onChange={setOtp} disabled={!isAvailable} />
            <Button type="submit" disabled={!isAvailable || otp.length < 6}>
              Verify
            </Button>
            {!isAvailable ? (
              <p className="text-caption text-text-tertiary m-0" role="status">
                {message}
              </p>
            ) : null}
            {submitted ? (
              <p className="text-caption text-feedback-success m-0" role="status">
                Code accepted.
              </p>
            ) : null}
            <Link
              to="/login"
              className="text-caption text-text-brand no-underline hover:underline"
            >
              ← Back to sign in
            </Link>
          </form>
        </CardBody>
      </Card>
    </AuthLayout>
  );
}

import { useState } from 'react';