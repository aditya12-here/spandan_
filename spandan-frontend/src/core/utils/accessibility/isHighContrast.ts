export function isHighContrast(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.matchMedia('(forced-colors: active)').matches;
  } catch {
    return false;
  }
}
