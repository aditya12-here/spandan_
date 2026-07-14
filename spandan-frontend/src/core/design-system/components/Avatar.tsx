import type { HTMLAttributes } from 'react';
import { cn } from '../foundation/cn';

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** Display name (used to derive initials when no image provided) */
  name: string;
  /** Optional image source */
  src?: string;
  /** Size preset — also drives the touch target in interactive contexts */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

const sizeMap = {
  xs: 'h-6 w-6 text-caption',
  sm: 'h-8 w-8 text-body-sm',
  md: 'h-10 w-10 text-body-sm',
  lg: 'h-12 w-12 text-body',
  xl: 'h-16 w-16 text-h4',
} as const;

const initialsSizeMap = {
  xs: 'text-[10px]',
  sm: 'text-caption',
  md: 'text-body-sm',
  lg: 'text-body',
  xl: 'text-h4',
} as const;

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Avatar — circular display. Falls back to colored initials derived from the name.
 * Background color is deterministic from the name (hash → chart palette) so the same
 * user always renders with the same color across sessions.
 */
export function Avatar({ name, src, size = 'md', className, ...rest }: AvatarProps) {
  // Deterministic color from name → hash → chart palette
  const hash = Array.from(name).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const paletteIdx = hash % 8;
  const bgVar = `var(--color-chart-${paletteIdx + 1})`;

  return (
    <span
      aria-label={name}
      title={name}
      className={cn(
        'inline-flex items-center justify-center rounded-full overflow-hidden',
        'font-semibold text-text-inverse select-none',
        sizeMap[size],
        className,
      )}
      style={{ backgroundColor: src ? undefined : bgVar }}
      {...rest}
    >
      {src ? (
        <img
          src={src}
          alt=""
          className="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <span className={cn('uppercase', initialsSizeMap[size])} aria-hidden="true">
          {initialsFromName(name)}
        </span>
      )}
    </span>
  );
}