/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Canonical Sky Foyer Mezzanine Dimensions (Zero-Dependency Registry Leaf)
 */
export const SKY_FOYER_DIMENSIONS = {
  width: 4000,
  height: 4000,
  elevationFeet: 25,
  ceilingHeightFeet: 20, // Maintains the unified 45-foot grand foyer volume
  walkwayWidth: 40, // Standardized perimeter walkway
  rampWidth: 19.5, // Protected Tarcist Sky Ramp width (Masterpiece)
};

/**
 * Registry of Sky Foyer Dimensions
 */
export const REGISTERED_SKY_FOYER_DIMENSIONS = {
  width: SKY_FOYER_DIMENSIONS.width,
  height: SKY_FOYER_DIMENSIONS.height,
  elevationFeet: SKY_FOYER_DIMENSIONS.elevationFeet,
  ceilingHeightFeet: SKY_FOYER_DIMENSIONS.ceilingHeightFeet,
  walkwayWidth: SKY_FOYER_DIMENSIONS.walkwayWidth,
  rampWidth: SKY_FOYER_DIMENSIONS.rampWidth,
};

export default REGISTERED_SKY_FOYER_DIMENSIONS;
