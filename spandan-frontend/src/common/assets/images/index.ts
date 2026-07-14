/**
 * Images barrel — image helpers + background + placeholder manifests.
 */

export { Image, type ImageProps } from './components/Image';
export { Picture, type PictureProps } from './components/Picture';

import {
  PATTERN_GRID_LIGHT as PATTERN_GRID_LIGHT_URL,
  PATTERN_GRID_DARK as PATTERN_GRID_DARK_URL,
  PATTERN_GRID_HC as PATTERN_GRID_HC_URL,
  PLACEHOLDER_AVATAR as PLACEHOLDER_AVATAR_URL,
} from './registry';

export const PATTERN_GRID_LIGHT = PATTERN_GRID_LIGHT_URL;
export const PATTERN_GRID_DARK = PATTERN_GRID_DARK_URL;
export const PATTERN_GRID_HC = PATTERN_GRID_HC_URL;
export const PLACEHOLDER_AVATAR = PLACEHOLDER_AVATAR_URL;
