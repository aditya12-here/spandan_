/**
 * Audio — sound file registry (v1 infrastructure only).
 *
 * v1 ships no actual audio files; the registry exposes types and
 * placeholder constants so future notification / accessibility sounds
 * slot in without re-org.
 */

export const AUDIO_VERSION = '1.0.0' as const;

/** Reserved audio identifiers; future sounds register here. */
export const AUDIO_NAMES = [] as const;
export type AudioName = typeof AUDIO_NAMES[number];