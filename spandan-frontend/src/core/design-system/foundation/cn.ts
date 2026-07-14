import { clsx, type ClassValue } from 'clsx';

/**
 * cn — classnames helper. Re-export of clsx so we have one import path.
 * Use this everywhere instead of template-string concatenation:
 *   cn('base', isActive && 'active', className)
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}