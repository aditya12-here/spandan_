/**
 * Animations — Lottie / SVG animation registry (v1 infrastructure only).
 *
 * v1 ships no actual animation files; the registry exposes types and
 * placeholder constants so future Lottie JSON or SVG-based animations
 * slot in without re-org.
 */

export const ANIMATIONS_VERSION = '1.0.0' as const;

/** Reserved animation identifiers; future animations register here. */
export const ANIMATION_NAMES = [] as const;
export type AnimationName = typeof ANIMATION_NAMES[number];