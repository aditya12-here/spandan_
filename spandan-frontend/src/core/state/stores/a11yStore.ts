/**
 * Accessibility preferences store.
 *
 * Decision D-12. Reads `prefers-reduced-motion`, `prefers-contrast`,
 * and `prefers-color-scheme` from the OS once on mount. Components read
 * these as atomic selectors.
 *
 * User-overridden preferences live alongside the OS defaults — when the
 * OS changes, the user's override (if any) wins.
 */

import { create } from 'zustand';

export type ContrastPreference = 'system' | 'more' | 'less';
export type MotionPreference = 'system' | 'reduce' | 'no-preference';

export interface AccessibilityState {
  /** OS-reported preferences (read once on mount). */
  osReducedMotion: boolean;
  osContrast: 'more' | 'less' | 'none';
  osColorScheme: 'light' | 'dark';

  /** User overrides — `null` means "follow OS". */
  motionOverride: MotionPreference | null;
  contrastOverride: ContrastPreference | null;

  /** Combined helpers — derived for components that don't want to do the math. */
  prefersReducedMotion: boolean;
  prefersHighContrast: boolean;

  setMotionOverride: (override: MotionPreference | null) => void;
  setContrastOverride: (override: ContrastPreference | null) => void;
  /** Called once by AccessibilityProvider on mount. */
  hydrateFromMediaQueries: () => void;
}

export const useA11yStore = create<AccessibilityState>((set) => ({
  osReducedMotion: false,
  osContrast: 'none',
  osColorScheme: 'light',

  motionOverride: null,
  contrastOverride: null,

  prefersReducedMotion: false,
  prefersHighContrast: false,

  setMotionOverride: (motionOverride) =>
    set((s) => ({
      motionOverride,
      prefersReducedMotion:
        motionOverride === 'reduce' ||
        (motionOverride === 'system' && s.osReducedMotion),
    })),
  setContrastOverride: (contrastOverride) =>
    set((s) => ({
      contrastOverride,
      prefersHighContrast:
        contrastOverride === 'more' ||
        (contrastOverride === 'system' && s.osContrast === 'more'),
    })),

  hydrateFromMediaQueries: () => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const contrast = window.matchMedia('(prefers-contrast: more)');
    const scheme = window.matchMedia('(prefers-color-scheme: dark)');

    const update = () => {
      set((s) => {
        const osReducedMotion = motion.matches;
        const osContrast = contrast.matches
          ? 'more'
          : window.matchMedia('(prefers-contrast: less)').matches
            ? 'less'
            : 'none';
        const osColorScheme = scheme.matches ? 'dark' : 'light';
        return {
          osReducedMotion,
          osContrast,
          osColorScheme,
          prefersReducedMotion:
            s.motionOverride === 'reduce' ||
            (s.motionOverride === 'system' && osReducedMotion) ||
            (s.motionOverride == null && osReducedMotion),
          prefersHighContrast:
            s.contrastOverride === 'more' ||
            (s.contrastOverride === 'system' && osContrast === 'more') ||
            (s.contrastOverride == null && osContrast === 'more'),
        };
      });
    };
    update();
    motion.addEventListener('change', update);
    contrast.addEventListener('change', update);
    scheme.addEventListener('change', update);
  },
}));