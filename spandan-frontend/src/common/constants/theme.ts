export const THEME_LIGHT = 'light' as const;
export const THEME_DARK = 'dark' as const;
export const THEME_SYSTEM = 'system' as const;
export const THEME_HIGH_CONTRAST = 'hc' as const;

export const THEME_MODES = [
  THEME_LIGHT,
  THEME_DARK,
  THEME_SYSTEM,
  THEME_HIGH_CONTRAST,
] as const;

export type ThemeMode = typeof THEME_MODES[number];
export type ResolvedTheme = typeof THEME_LIGHT | typeof THEME_DARK | typeof THEME_HIGH_CONTRAST;

export const STORAGE_KEY_THEME_LEGACY = 'spandan-theme' as const;

export { colors, opacity } from '@/core/design-system/foundation/tokens';
