import { useState, useEffect, type ChangeEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Input } from '@/core/design-system/components/Input';
import { cn } from '@/core/design-system/foundation/cn';

interface PasswordFieldProps {
  id?: string;
  value: string;
  onChange: (next: string) => void;
  label?: string;
  placeholder?: string;
  autoFocus?: boolean;
  error?: string;
  className?: string;
}

/**
 * PasswordField — show/hide toggle + Caps Lock warning + autofill.
 *
 * Accessibility:
 *   - Visible label paired via htmlFor/id
 *   - Toggle button has aria-label
 *   - Caps Lock status announced via aria-live="polite"
 */
export function PasswordField({
  id = 'password',
  value,
  onChange,
  label = 'Password',
  placeholder,
  autoFocus,
  error,
  className,
}: PasswordFieldProps) {
  const [show, setShow] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const caps = e.getModifierState?.('CapsLock');
      setCapsLock(!!caps);
    };
    window.addEventListener('keydown', handler);
    window.addEventListener('keyup', handler);
    return () => {
      window.removeEventListener('keydown', handler);
      window.removeEventListener('keyup', handler);
    };
  }, []);

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="relative">
        <Input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
          label={label}
          placeholder={placeholder}
          autoFocus={autoFocus}
          autoComplete="current-password"
          hint={error}
          invalid={!!error}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 inline-flex items-center justify-center rounded-md text-text-tertiary hover:text-text-primary"
        >
          {show ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
      {capsLock ? (
        <p
          role="status"
          aria-live="polite"
          className="text-caption text-feedback-warning m-0"
        >
          Caps Lock is on.
        </p>
      ) : null}
    </div>
  );
}