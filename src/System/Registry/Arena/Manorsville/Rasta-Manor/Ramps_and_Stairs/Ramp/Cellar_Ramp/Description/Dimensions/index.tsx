/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  CELLAR_RAMP_X_MIN,
  CELLAR_RAMP_X_MAX,
  CELLAR_RAMP_Y_MIN,
  CELLAR_RAMP_Y_MAX,
  CELLAR_TARCIST_WIDTH,
  CELLAR_TARCIST_DEPTH,
  CELLAR_FLOOR_WARP_Y_MIN,
  CELLAR_FLOOR_WARP_Y_MAX,
  CELLAR_B1_WARP_Y_MIN,
  CELLAR_B1_WARP_Y_MAX,
  CELLAR_DOOR_Y,
  CELLAR_DOOR_X_MIN,
  CELLAR_DOOR_X_MAX,
  CELLAR_EXTERIOR_MIRROR_X,
  CELLAR_EXTERIOR_MIRROR_Y_MIN,
  CELLAR_EXTERIOR_MIRROR_Y_MAX,
} from '../../../../../../../../../../Arena/Manorsville/Rasta-Manor/1st_Floor/Foyer/FoyerConstants';

export const CellarRampDimensions = {
  width: CELLAR_RAMP_X_MAX - CELLAR_RAMP_X_MIN,
  length: CELLAR_RAMP_Y_MAX - CELLAR_RAMP_Y_MIN,
  tarcistWidth: CELLAR_TARCIST_WIDTH,
  tarcistDepth: CELLAR_TARCIST_DEPTH,
  floorWarpZone: { yMin: CELLAR_FLOOR_WARP_Y_MIN, yMax: CELLAR_FLOOR_WARP_Y_MAX },
  cellarWarpZone: { yMin: CELLAR_B1_WARP_Y_MIN, yMax: CELLAR_B1_WARP_Y_MAX },
  doorway: { y: CELLAR_DOOR_Y, xMin: CELLAR_DOOR_X_MIN, xMax: CELLAR_DOOR_X_MAX },
  exteriorSquareMirror: {
    x: CELLAR_EXTERIOR_MIRROR_X,
    yMin: CELLAR_EXTERIOR_MIRROR_Y_MIN,
    yMax: CELLAR_EXTERIOR_MIRROR_Y_MAX,
    width: 20,
    height: 20,
    shape: 'Square',
    pattern: 'Blue and black triangular pattern',
  },
  unit: 'feet',
};

export default CellarRampDimensions;
