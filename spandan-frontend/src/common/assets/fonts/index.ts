/**
 * Fonts — self-hosted font registry (v1 infrastructure only).
 *
 * v1 ships no self-hosted fonts; the system font stack is used. When the
 * brand team selects a font, the WOFF2 files land here and the
 * `@font-face` declarations are added to `core/design-system/foundation/tokens.css`.
 */

export const FONT_VERSION = '1.0.0' as const;

/** Reserved font identifiers; future fonts register here. */
export const FONT_NAMES = [] as const;
export type FontName = typeof FONT_NAMES[number];

/** System-font fallback stack used by Tailwind v4 by default. */
export const SYSTEM_FONT_STACK = [
  'system-ui',
  '-apple-system',
  'BlinkMacSystemFont',
  '"Segoe UI"',
  'Roboto',
  '"Helvetica Neue"',
  'Arial',
  'sans-serif',
] as const;