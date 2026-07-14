export interface UIPreferences {
  reducedMotion: boolean;
  highContrast: boolean;
}

export interface UIPreferenceOptions {
  window?: Window;
}

function resolveWindow(win?: Window): Window | undefined {
  return win ?? (typeof window !== 'undefined' ? window : undefined);
}

export function getReducedMotion(win?: Window): boolean {
  const w = resolveWindow(win);
  if (!w) return false;
  return w.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isHighContrast(win?: Window): boolean {
  const w = resolveWindow(win);
  if (!w) return false;
  return w.matchMedia('(prefers-contrast: more)').matches;
}

export function uiPreferences(win?: Window): UIPreferences {
  return {
    reducedMotion: getReducedMotion(win),
    highContrast: isHighContrast(win),
  };
}
