/**
 * Image — thin wrapper around `<img>` with a11y defaults and lazy loading.
 *
 * - `loading="lazy"` by default.
 * - `decoding="async"` by default.
 * - When `decorative`, renders with `alt=""` and `aria-hidden="true"`.
 * - When `alt` is omitted, falls back to the supplied fallback string.
 */

import type { ImgHTMLAttributes, SyntheticEvent } from 'react';
import { useCallback } from 'react';

import { withFallback } from '../../utils';

export interface ImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt' | 'loading'> {
  /** Image source URL. */
  src: string;
  /**
   * Descriptive alternative text. Required when `decorative` is false or unset.
   * Ignored when `decorative: true`.
   */
  alt?: string;
  /** When true, image is purely decorative and rendered with `alt=""`. */
  decorative?: boolean;
  /** Loading hint. Defaults to `lazy`. */
  loading?: 'eager' | 'lazy';
  /** Decoding hint. Defaults to `async`. */
  decoding?: 'async' | 'sync' | 'auto';
  /** Intrinsic width for CLS prevention. */
  width?: number | string;
  /** Intrinsic height for CLS prevention. */
  height?: number | string;
  /** Error callback for fallback handling (e.g. swap to initials avatar). */
  onError?: (event: SyntheticEvent<HTMLImageElement, Event>) => void;
}

const DEFAULT_ALT = 'Image';

export function Image({
  src,
  alt,
  decorative = false,
  loading = 'lazy',
  decoding = 'async',
  onError,
  ...rest
}: ImageProps) {
  const effectiveAlt = decorative
    ? ''
    : withFallback(alt, DEFAULT_ALT);

  const handleError = useCallback(
    (event: SyntheticEvent<HTMLImageElement, Event>) => {
      onError?.(event);
    },
    [onError],
  );

  return (
    <img
      src={src}
      alt={effectiveAlt}
      loading={loading}
      decoding={decoding}
      aria-hidden={decorative || undefined}
      onError={handleError}
      {...rest}
    />
  );
}