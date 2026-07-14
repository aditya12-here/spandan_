/**
 * resolveDirection — pure mapping from locale → writing direction.
 *
 * Reads from `LOCALE_DIRECTIONS` (single source of truth).
 */

import { LOCALE_DIRECTIONS } from '../constants';
import type { Direction, Locale } from '../types';

export function resolveDirection(locale: Locale): Direction {
  return LOCALE_DIRECTIONS[locale] ?? 'ltr';
}
