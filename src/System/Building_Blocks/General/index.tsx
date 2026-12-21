/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { TILES, BRICKS } from '../BlocksConstants';
import { FLOORING_REGISTRY } from '../Flooring';
import {
  ALL_ARENA_OBSTACLES,
  FOYER_OBSTACLES,
  CELLAR_OBSTACLES,
  GRAND_PLAYGROUND_OBSTACLES,
  ALLISONS_MANOR_OBSTACLES,
  GARDEN_PERIMETER_OBSTACLES,
  ANIMAL_RIDE_OBSTACLES,
  CELLAR_ENTRANCE_SQUARE_MIRROR,
  CRAFTED_OBSTACLES,
  getObstaclesForArena,
  ArenaObstacle,
} from '../Obstacles/General';
import { SKY_RAMP_SPEC, CELLAR_RAMP_SPEC, RASTA_MANOR_RAMPS } from '../Ramps/General';
import { DOORWAY_METRICS, CELLAR_DOORWAY_SPEC } from '../Doorways/General';
import { CRAFTED_WALLS } from '../Walls_and_Barriers/Crafted';

export interface BuildingBlocksCatalog {
  tilesCount: number;
  bricksCount: number;
  flooringCount: number;
  obstaclesCount: number;
  ramps: typeof RASTA_MANOR_RAMPS;
  cellarDoorway: typeof CELLAR_DOORWAY_SPEC;
  cellarExteriorMirror: typeof CELLAR_ENTRANCE_SQUARE_MIRROR;
  craftedWalls: typeof CRAFTED_WALLS;
  craftedObstacles: typeof CRAFTED_OBSTACLES;
}

export const BUILDING_BLOCKS_CATALOG: BuildingBlocksCatalog = {
  tilesCount: TILES.length,
  bricksCount: BRICKS.length,
  flooringCount:
    FLOORING_REGISTRY.tiles.length +
    FLOORING_REGISTRY.carpets.length +
    FLOORING_REGISTRY.hardwood.length +
    FLOORING_REGISTRY.rugs.length,
  obstaclesCount: ALL_ARENA_OBSTACLES.length,
  ramps: RASTA_MANOR_RAMPS,
  cellarDoorway: CELLAR_DOORWAY_SPEC,
  cellarExteriorMirror: CELLAR_ENTRANCE_SQUARE_MIRROR,
  craftedWalls: CRAFTED_WALLS,
  craftedObstacles: CRAFTED_OBSTACLES,
};

export const getBuildingBlocksCatalog = (): BuildingBlocksCatalog => BUILDING_BLOCKS_CATALOG;

export const getTarcistRampSpecs = () => RASTA_MANOR_RAMPS;

export const getObstacleRegistryByArena = (
  area: string,
  level?: 'Floor' | 'Sky' | 'Cellar'
): ArenaObstacle[] => getObstaclesForArena(area, level);

export {
  TILES,
  BRICKS,
  FLOORING_REGISTRY,
  DOORWAY_METRICS,
  CELLAR_DOORWAY_SPEC,
  SKY_RAMP_SPEC,
  CELLAR_RAMP_SPEC,
  RASTA_MANOR_RAMPS,
  CRAFTED_WALLS,
  CRAFTED_OBSTACLES,
  ALL_ARENA_OBSTACLES,
  FOYER_OBSTACLES,
  CELLAR_OBSTACLES,
  GRAND_PLAYGROUND_OBSTACLES,
  ALLISONS_MANOR_OBSTACLES,
  GARDEN_PERIMETER_OBSTACLES,
  ANIMAL_RIDE_OBSTACLES,
  CELLAR_ENTRANCE_SQUARE_MIRROR,
  getObstaclesForArena,
};
