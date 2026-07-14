/**
 * Common Assets barrel — single import surface for all shared assets.
 *
 * Consumers should import:
 *   - Components (logos, illustrations, branded icons, image helpers)
 *   - Types (`ThemeVariant`, `StaticAsset`, `RemoteAsset`, etc.)
 *   - Constants (`ASSETS_VERSION`, `ASSETS_BUDGET`)
 *   - Pure utilities (`resolveRemoteAsset`, `buildSrcSet`)
 *
 * @example
 *   import { LogoMark, Picture, Image } from '@/common/assets';
 *   import { ASSETS_VERSION } from '@/common/assets';
 *   import type { ThemeVariant } from '@/common/assets';
 */

// Types
export type {
  ThemeVariant,
  AssetFormat,
  AssetRole,
  AssetBase,
  StaticAsset,
  RemoteAsset,
  Asset,
  PictureSource,
  PictureFallback,
  AssetMetadata,
} from './types';

// Constants
export {
  ASSETS_VERSION,
  ASSETS_BUDGET,
  PUBLIC_PATH_PREFIX,
  PUBLIC_TEMPLATES_PATH,
  ASSETS_FALLBACK_APP_NAME,
} from './constants';

// Utilities
export { resolveRemoteAsset, buildSrcSet, withFallback } from './utils';

// Logo
export { LogoMark, type LogoMarkProps, getLogoMarkUrl } from './logo';
export {
  LogoWordmark,
  type LogoWordmarkProps,
  getLogoWordmarkUrl,
} from './logo';

// Branded icons
export {
  BRANDED_ICON_NAMES,
  type BrandedIconName,
  getBrandedIcon,
  RoleBadge,
  Streak,
  LiveSessionIcon,
} from './icons';

// Illustrations
export {
  EmptyStateIllustration,
  OnboardingIllustration,
  ErrorIllustration,
  SuccessIllustration,
  type IllustrationName,
  type IllustrationProps,
} from './illustrations';

// Image helpers
export { Image, type ImageProps } from './images/components/Image';
export { Picture, type PictureProps } from './images/components/Picture';

// Backgrounds + placeholders (exported as URLs only in v1)
export {
  PATTERN_GRID_LIGHT,
  PATTERN_GRID_DARK,
  PATTERN_GRID_HC,
  PLACEHOLDER_AVATAR,
} from './images';

// Animations (v1 stub)
export { ANIMATIONS_VERSION, type AnimationName } from './animations';

// Audio (v1 stub)
export { AUDIO_VERSION, type AudioName } from './audio';

// Documents
export {
  DOCUMENT_REGISTRY,
  getDocumentUrl,
  type DocumentId,
  type DocumentMetadata,
} from './documents';

// Fonts (v1 stub)
export { FONT_VERSION, type FontName } from './fonts';