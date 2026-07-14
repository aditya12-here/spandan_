/**
 * Assets types — single source of truth for asset-related types.
 *
 * Shared across manifests, helpers (`<Image>`, `<Picture>`), and consumers.
 */

/** Visual theme variants supported across the application. */
export type ThemeVariant = 'light' | 'dark' | 'hc';

/** Subset of asset file formats used in v1. */
export type AssetFormat =
  | 'svg'
  | 'webp'
  | 'avif'
  | 'png'
  | 'jpg'
  | 'json'
  | 'woff2'
  | 'mp3'
  | 'mp4'
  | 'pdf';

/** ARIA role hint for the asset. Defaults to `img` when omitted. */
export type AssetRole = 'img' | 'presentation';

/**
 * Universal accessibility metadata carried by every asset.
 *
 * - `alt` — descriptive alternative text; **required** unless `decorative: true`.
 * - `decorative` — when `true`, the asset is purely visual and must render with
 *   `alt=""` and `aria-hidden="true"`.
 * - `role` — explicit `presentation` for assets that should be ignored by AT.
 */
export interface AssetBase {
  alt: string;
  decorative?: boolean;
  role?: AssetRole;
}

/** A static asset bundled by Vite or served from `public/`. */
export interface StaticAsset extends AssetBase {
  kind: 'static';
  url: string;
  width?: number;
  height?: number;
  format: AssetFormat;
  themeVariant?: ThemeVariant;
}

/** A backend-delivered asset identified by URL. */
export interface RemoteAsset extends AssetBase {
  kind: 'remote';
  url: string;
  width?: number;
  height?: number;
}

/** Discriminated union of every asset kind. */
export type Asset = StaticAsset | RemoteAsset;

/** Resolution-bucketed source entry consumed by `<Picture>`. */
export interface PictureSource {
  /** MIME type, e.g. `'image/avif'`, `'image/webp'`. */
  type: string;
  /** `srcset` value, e.g. `'img-320.avif 320w, img-640.avif 640w'`. */
  srcSet: string;
  /** Optional `sizes` value applied only when this source is rendered. */
  sizes?: string;
  /** Optional media query, e.g. `'(min-width: 768px)'`. */
  media?: string;
}

/** Fallback `<img>` entry for `<Picture>`. */
export interface PictureFallback {
  src: string;
  width: number;
  height: number;
  alt: string;
}

/** Optional metadata tracked per asset for tooling + budgets. */
export interface AssetMetadata {
  sizeBytes?: number;
  sha256?: string;
  version?: string;
}