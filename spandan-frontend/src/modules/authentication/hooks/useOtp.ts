import { useState } from 'react';

/**
 * useOtp — shell hook for OTP verification.
 *
 * Backend has no OTP endpoint. The form is rendered disabled.
 */
export function useOtp() {
  const [submitted, setSubmitted] = useState(false);

  const submit = async (_otp: string): Promise<void> => {
    setSubmitted(true);
  };

  return {
    submit,
    submitted,
    isLoading: false,
    isAvailable: false,
    message:
      'OTP verification is not available in this build. Please contact your administrator.',
  };
}