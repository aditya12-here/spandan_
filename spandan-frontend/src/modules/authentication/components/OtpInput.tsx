import { useRef, useEffect, useState, type KeyboardEvent } from 'react';
import { cn } from '@/core/design-system/foundation/cn';

interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * OtpInput — 6-digit OTP cells with auto-focus + paste.
 *
 * Accessibility:
 *   - One input per digit with `inputMode="numeric"`
 *   - Each cell is focusable
 *   - Paste populates all cells from the first
 *   - Arrow keys move between cells
 */
export function OtpInput({
  length = 6,
  value,
  onChange,
  disabled,
  className,
}: OtpInputProps) {
  const cells = value.padEnd(length, '').split('').slice(0, length);
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    refs.current[active]?.focus();
  }, [active]);

  const setCell = (idx: number, char: string) => {
    const next = (cells.slice(0, idx).join('') + char + cells.slice(idx + 1).join('')).slice(0, length);
    onChange(next);
  };

  const handleKey = (idx: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !cells[idx] && idx > 0) {
      setActive(idx - 1);
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      setActive(idx - 1);
    } else if (e.key === 'ArrowRight' && idx < length - 1) {
      setActive(idx + 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (pasted) {
      onChange(pasted);
      setActive(Math.min(pasted.length, length - 1));
    }
  };

  return (
    <div className={cn('flex gap-2 justify-center', className)} role="group" aria-label="One-time passcode">
      {Array.from({ length }, (_, idx) => (
        <input
          key={idx}
          ref={(el) => {
            refs.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={cells[idx] ?? ''}
          disabled={disabled}
          aria-label={`Digit ${idx + 1} of ${length}`}
          onChange={(e) => {
            const char = e.target.value.replace(/\D/g, '').slice(-1);
            setCell(idx, char);
            if (char && idx < length - 1) setActive(idx + 1);
          }}
          onKeyDown={(e) => handleKey(idx, e)}
          onPaste={handlePaste}
          onFocus={() => setActive(idx)}
          className={cn(
            'h-12 w-10 text-center text-h4 font-semibold tnum',
            'bg-surface border border-border-default rounded-md',
            'focus:outline-none focus:ring-2 focus:ring-border-focus',
            disabled && 'opacity-50 cursor-not-allowed',
          )}
        />
      ))}
    </div>
  );
}