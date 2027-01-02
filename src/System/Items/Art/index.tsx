/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Canonical Art Subsystem (Flattened wrapper layer)
 * Preserves WallArt (Lions, Mirror, Rabbit Carvings, Grand Tapestry) and Pink Brick Road art.
 */
export * from './WallArt';
export * from './Pink_Brick_Road';

export const ArtDimensions = {
  standardFrameWidthFeet: 8,
  standardFrameHeightFeet: 6,
  grandTapestryWidthFeet: 16000,
  grandTapestryHeightFeet: 7600,
} as const;

export const ArtColorPalette = {
  frameGold: '#d4af37',
  frameMahogany: '#4e2728',
  canvasCream: '#f5f0e6',
} as const;
