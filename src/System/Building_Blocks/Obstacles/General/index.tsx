/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaObstacle, ExteriorMirrorSpec } from '../Core/ArenaObstacleTypes';
import {
  FOYER_OBSTACLES,
  CELLAR_ENTRANCE_SQUARE_MIRROR,
  RHINO_BARRIER,
  isCollidingWithRampBarrier,
  ALLISONS_MANOR_OBSTACLES,
  CELLAR_OBSTACLES,
  GRAND_PLAYGROUND_OBSTACLES,
  ANIMAL_RIDE_OBSTACLES,
  GARDEN_PERIMETER_OBSTACLES,
  GARDEN_INTERACTIVE_OBSTACLES,
  ADVENTURE_HOUSE_OBSTACLES,
  ADVENTURE_PATH_OBSTACLES,
} from '../Areas';
import { CRAFTED_OBSTACLES } from '../Crafted';

export type { ArenaObstacle, ExteriorMirrorSpec };
export {
  FOYER_OBSTACLES,
  CELLAR_ENTRANCE_SQUARE_MIRROR,
  RHINO_BARRIER,
  isCollidingWithRampBarrier,
  ALLISONS_MANOR_OBSTACLES,
  CELLAR_OBSTACLES,
  GRAND_PLAYGROUND_OBSTACLES,
  ANIMAL_RIDE_OBSTACLES,
  GARDEN_PERIMETER_OBSTACLES,
  GARDEN_INTERACTIVE_OBSTACLES,
  ADVENTURE_HOUSE_OBSTACLES,
  ADVENTURE_PATH_OBSTACLES,
  CRAFTED_OBSTACLES,
};

export const ALL_ARENA_OBSTACLES: ArenaObstacle[] = [
  ...FOYER_OBSTACLES,
  ...CELLAR_OBSTACLES,
  ...GRAND_PLAYGROUND_OBSTACLES,
  ...ALLISONS_MANOR_OBSTACLES,
  ...GARDEN_PERIMETER_OBSTACLES,
  ...ANIMAL_RIDE_OBSTACLES,
];

export const getObstaclesForArena = (
  area: string,
  level?: 'Floor' | 'Sky' | 'Cellar'
): ArenaObstacle[] => {
  return ALL_ARENA_OBSTACLES.filter(
    (obs) => obs.area === area && (!obs.level || !level || obs.level === level)
  );
};
