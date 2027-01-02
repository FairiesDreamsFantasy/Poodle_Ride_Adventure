/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Registry/Arena/Manorsville/Rasta-Manor/1st_Floor/Floor_Foyer/index.tsx
 *
 * Canonical, Zero-Dependency Floor Foyer Spatial & Architectural Registry.
 * Single source of truth for all protected Floor Foyer dimensions, Sky Ramp (19.5 ft),
 * Cellar Ramp (19.5 ft x 50 ft Tarcist), Cellar Doorway, and 20x20 Square Exterior Mirror.
 *
 * Architectural Rule (Acyclic DAG):
 * This Registry module MUST remain free of runtime renderer, GameLogic, PlaceResolver,
 * and Architecture_3D imports so ArenaRegistryConfig, Building_Blocks/Ramps, and
 * Core/Constants can consume these constants without circular TDZ initialization errors.
 */

import { FoyerWallsRegistry } from '../Foyer/Wall';

// ============================================================================
// 1. Canonical Floor Foyer Spatial Constants (Protected Masterpiece Dimensions)
// ============================================================================

export const RAMP_X_MAX = 20.5;
export const RAMP_Y_MIN = 1320; // Top of ramp (Sky end - South)
export const RAMP_Y_MAX = 2000; // Bottom of ramp (Floor end - North) - 680 feet long

export const SKY_LANDING_X_MIN = 0;
export const SKY_LANDING_X_MAX = 20;
export const SKY_LANDING_Y_MIN = 1300;
export const SKY_LANDING_Y_MAX = 1320;

export const CELLAR_RAMP_X_MIN = 0;
export const CELLAR_RAMP_X_MAX = 20;
export const CELLAR_RAMP_Y_MIN = 1320;
export const CELLAR_RAMP_Y_MAX = 2000;

export const CELLAR_LANDING_X_MIN = 0;
export const CELLAR_LANDING_X_MAX = 20;
export const CELLAR_LANDING_Y_MIN = 1300;
export const CELLAR_LANDING_Y_MAX = 1320;

export const SW_RECT_X_MAX = 20;
export const SW_RECT_Y_MAX = 1320;

export const RAMP_WALL_X = 20;
export const RAMP_WALL_Y_MIN = 1320;
export const RAMP_WALL_Y_MAX = 2000;

// Tarcist Teleportation Zones (Strictly 19.5 feet wide)
export const SKY_TARCIST_WIDTH = 19.5;
export const CELLAR_TARCIST_WIDTH = 19.5;
export const CELLAR_TARCIST_DEPTH = 50;

export const FOYER_FLOOR_WARP_Y_MIN = 1920;
export const FOYER_FLOOR_WARP_Y_MAX = 1980;
export const FOYER_SKY_WARP_Y_MIN = 1340;
export const FOYER_SKY_WARP_Y_MAX = 1400;

export const PLAYGROUND_WARP_X_MIN_SKY = 2000 - SKY_TARCIST_WIDTH;
export const PLAYGROUND_WARP_Y_LOW_MIN = 1341;
export const PLAYGROUND_WARP_Y_LOW_MAX = 1360.5;
export const PLAYGROUND_WARP_Y_HIGH_MIN = 1959.5;
export const PLAYGROUND_WARP_Y_HIGH_MAX = 1979;

// Cellar Tarcist Teleportation Zones (50-foot horizontal North-South depth)
export const CELLAR_FLOOR_WARP_Y_MIN = 1340;
export const CELLAR_FLOOR_WARP_Y_MAX = 1390;
export const CELLAR_B1_WARP_Y_MIN = 1930;
export const CELLAR_B1_WARP_Y_MAX = 1980;
export const CELLAR_TARCIST_TOTAL_STEPS = 10;
export const CELLAR_FLOOR_LANDING_Y = 1315;
export const CELLAR_B1_LANDING_Y = 1950;
export const CELLAR_TARCIST_X_MIN = 0;
export const CELLAR_TARCIST_X_MAX = CELLAR_TARCIST_WIDTH;

// Cellar Doorway & Square Mirror on Exterior Wall of Cellar Ramp Entrance
export const CELLAR_DOOR_Y = 1320;
export const CELLAR_DOOR_X_MIN = 2;
export const CELLAR_DOOR_X_MAX = 18;
export const CELLAR_EXTERIOR_MIRROR_X = 20;
export const CELLAR_EXTERIOR_MIRROR_Y_MIN = 1340;
export const CELLAR_EXTERIOR_MIRROR_Y_MAX = 1360;

export const FOYER_DIMENSIONS = {
  width: 2000,
  height: 2000,
  ceilingHeightFeet: 45,
  skylightCount: 75,
  skyRampWidth: SKY_TARCIST_WIDTH, // 19.5 feet
  rampLength: RAMP_Y_MAX - RAMP_Y_MIN, // 680 feet
  rampYMin: RAMP_Y_MIN,
  rampYMax: RAMP_Y_MAX,
  skyLandingYMin: SKY_LANDING_Y_MIN,
  skyLandingYMax: SKY_LANDING_Y_MAX,
  tarcistTeleportWidth: SKY_TARCIST_WIDTH,
};

export const FLOOR_FOYER_CONFIG = {
  id: 'floor_foyer',
  areaId: 'Foyer',
  name: 'Floor Foyer',
  description:
    'The 2000x2000-foot grand entrance hall of Rasta-Manor with pink-and-white checkered ceramic tiles over stone (no rug), a 45-foot solid white ceiling with 75 skylights, seven-band rainbow horizontal striped walls, and an overhead Sky Foyer mezzanine.',
  dimensions: FOYER_DIMENSIONS,
};

export const FOYER_CONFIG = {
  id: 'foyer',
  name: 'Floor Foyer',
  description: FLOOR_FOYER_CONFIG.description,
};

export const FloorFoyerRegistry = {
  id: 'Floor_Foyer',
  name: 'Floor Foyer',
  areaId: 'Foyer',
  dimensions: FOYER_DIMENSIONS,
  config: FLOOR_FOYER_CONFIG,
  walls: FoyerWallsRegistry,
};

export default FloorFoyerRegistry;
