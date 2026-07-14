/**
 * Picture — responsive `<picture>` with `sources` and a fallback `<img>`.
 *
 * Renders a list of resolution / format variants in `<source>` elements,
 * followed by the supplied fallback `<img>`. The fallback also satisfies
 * the a11y contract — `alt` is required unless `decorative: true`.
 */

import { useCallback, type SyntheticEvent } from 'react';

import type { PictureFallback, PictureSource } from '../../types';
import { withFallback } from '../../utils';

export interface PictureProps {
  /** Ordered list of sources (AVIF → WebP → original). First match wins. */
  sources: ReadonlyArray<PictureSource>;
  /** Fallback `<img>` entry (required). */
  fallback: PictureFallback;
  /** When true, image is purely decorative; renders `alt=""`. */
  decorative?: boolean;
  /** Override the fallback's `alt` (only when not decorative). */
  alt?: string;
  /** Loading hint. Defaults to `lazy`. */
  loading?: 'eager' | 'lazy';
  /** Decoding hint. Defaults to `async`. */
  decoding?: 'async' | 'sync' | 'auto';
  /** Forwarded className for the `<img>`. */
  className?: string;
  /** Error handler. */
  onError?: (event: SyntheticEvent<HTMLImageElement, Event>) => void;
  /** Forwarded inline style for the `<img>`. */
  style?: React.CSSProperties;
}

export function Picture({
  sources,
  fallback,
  decorative = false,
  alt,
  loading = 'lazy',
  decoding = 'async',
  className,
  onError,
  style,
}: PictureProps) {
  const effectiveAlt = decorative
    ? ''
    : withFallback(alt, fallback.alt);

  const handleError = useCallback(
    (event: SyntheticEvent<HTMLImageElement, Event>) => {
      onError?.(event);
    },
    [onError],
  );

  return (
    <picture>
      {sources.map((source, index) => (
        <source
          key={`${source.type}-${index}-${source.srcSet.slice(0, 32)}`}
          type={source.type}
          srcSet={source.srcSet}
          sizes={source.sizes}
          media={source.media}
        />
      ))}
      <img
        src={fallback.src}
        width={fallback.width}
        height={fallback.height}
        alt={effectiveAlt}
        loading={loading}
        decoding={decoding}
        aria-hidden={decorative || undefined}
        className={className}
        style={style}
        onError={handleError}
      />
    </picture>
  );
}