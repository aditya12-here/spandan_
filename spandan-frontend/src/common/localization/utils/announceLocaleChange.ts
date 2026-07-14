/**
 * announceLocaleChange — dispatches a polite screen-reader announcement
 * when the language changes.
 *
 * Delegates to the existing `announceToScreenReader` helper in
 * `core/utils/accessibility/` so the implementation is shared with other
 * infrastructure-level announcements.
 */

import { announceToScreenReader } from '@/core/utils/accessibility';
import { LOCALE_DISPLAY_NAMES } from '../constants';
import type { Locale } from '../types';

export function announceLocaleChange(locale: Locale, message?: string): void {
  const name = LOCALE_DISPLAY_NAMES[locale] ?? locale;
  const text = message ?? `Language changed to ${name}.`;
  announceToScreenReader(text, 'polite');
}
