import { useState } from 'react';

/**
 * useForgotPassword — shell hook.
 *
 * Backend has no forgot-password endpoint. The form is rendered disabled
 * with an explanatory empty state. This hook returns the disabled state
 * so callers don't need to know whether the backend exists.
 */
export function useForgotPassword() {
  const [submitted, setSubmitted] = useState(false);

  const submit = async (_email: string): Promise<void> => {
    // No backend endpoint. Show the explanatory message instead.
    setSubmitted(true);
  };

  return {
    submit,
    submitted,
    isLoading: false,
    isAvailable: false,
    message:
      'Forgot Password is not available in this build. Please contact your administrator.',
  };
}