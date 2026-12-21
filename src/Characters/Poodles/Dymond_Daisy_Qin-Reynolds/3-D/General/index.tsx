/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * 3-D Spherical Geometry Calibration for Dymond Daisy Qin-Reynolds
 */

export const DYMOND_3D_CALIBRATION = {
  shoulderHeightFeet: 5.416, // 5 feet 5 inches
  lengthFeet: 7.0,
  tailLengthInches: 38,
  tailBallDiameterInches: 24,
  headWidthInches: 45,
  headHeightInches: 40,
  fov: 800,
  gallopCycleMs: 300,
  headStabilityLocked: true,
  coatPalette: {
    highlight: '#fffff4',
    mid: '#fffacd',
    shadow: '#f0e68c',
    skinPeachYellow: '#ffdfb0',
    noseDarkPink: '#d84a7e',
  },
} as const;
