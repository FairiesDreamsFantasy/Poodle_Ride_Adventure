/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Pure, Zero-Dependency Spatial Registry for Rasta-Manor's Communal Store (1000 x 2000 ft,
 * West of The Grand Playground, 45 ft ceiling = 25 ft 1st Floor + 20 ft 2nd Floor Mezzanine).
 */

export const COMMUNAL_STORE_DIMENSIONS = {
  width: 1000,
  height: 2000,
  totalCeilingHeightFeet: 45,
  firstFloorHeightFeet: 25,
  secondFloorHeightFeet: 20,
} as const;

// 6 Structural Support Pillars holding up the 20ft 2nd Floor Level (3 pairs across North & South bays)
export const COMMUNAL_STORE_PILLARS = [
  { id: 'sw_pillar', x: 180, y: 500, radius: 15, xRatio: 0.18 },
  { id: 'sc_pillar', x: 500, y: 500, radius: 15, xRatio: 0.5 },
  { id: 'se_pillar', x: 820, y: 500, radius: 15, xRatio: 0.82 },
  { id: 'nw_pillar', x: 180, y: 1500, radius: 15, xRatio: 0.18 },
  { id: 'nc_pillar', x: 500, y: 1500, radius: 15, xRatio: 0.5 },
  { id: 'ne_pillar', x: 820, y: 1500, radius: 15, xRatio: 0.82 },
] as const;

export const COMMUNAL_STORE_BOOTHS = [
  { id: 'rasta_crafts', title: 'RASTA CRAFTS', xMin: 190, xMax: 370, yMin: 920, yMax: 1015, primaryColor: '#2e5a1c', accentColor: '#ffd700', xRatio: 0.2, widthPx: 160 },
  { id: 'empress_herbals', title: 'EMPRESS HERBALS & TEA', xMin: 540, xMax: 740, yMin: 920, yMax: 1015, primaryColor: '#8a3324', accentColor: '#ffffff', xRatio: 0.55, widthPx: 180 },
  { id: 'poodle_accessories', title: 'POODLE ACCESSORIES', xMin: 770, xMax: 950, yMin: 920, yMax: 1015, primaryColor: '#4b0082', accentColor: '#ffc0cb', xRatio: 0.78, widthPx: 160 },
] as const;

export const COMMUNAL_STORE_CELLAR_SHUTTER = {
  xMin: 450,
  xMax: 590,
  yMin: 1910,
  yMax: 1980,
} as const;

export const COMMUNAL_STORE_SKY_STAIRWAY = {
  xMin: 10,
  xMax: 45,
  yMin: 80,
  yMax: 140,
} as const;
