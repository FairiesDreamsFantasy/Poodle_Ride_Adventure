/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Obstacle } from '../../Core/Types';
import { ArenaObstacle } from '../../Core/ArenaObstacleTypes';

export const GARDEN_OBSTACLES: Obstacle[] = [
  { id: 'g1', type: 'Bench', x: 200, y: 300, width: 150, height: 50, isJumpable: true },
  { id: 'g2', type: 'Goat', x: 1000, y: 1000, width: 60, height: 40, isJumpable: true },
  { id: 'g3', type: 'Fence', x: 0, y: 1950, width: 2000, height: 10, isJumpable: false }
];

export const GARDEN_PERIMETER_OBSTACLES: ArenaObstacle[] = [
  {
    id: 'south_barrier',
    area: 'Garden',
    xMin: 0, xMax: 8000, yMin: 0, yMax: 0,
    description: "The 40-foot barrier stops you. Below, you can hear the sound of railway tracks. It stretches 8000 feet across.",
    isWall: true
  },
  {
    id: 'east_fence',
    area: 'Garden',
    xMin: 8000, xMax: 8000, yMin: 0, yMax: 2000,
    description: "You have reached the East garden wall. A 4-foot fence is here. A berry bush sits next to a table.",
    isWall: true
  },
  {
    id: 'west_fence',
    area: 'Garden',
    xMin: 0, xMax: 0, yMin: 0, yMax: 2000,
    description: "You have reached the West garden wall. A 4-foot fence is here. A bench sits next to the fence, and you can hear bushes in the wind.",
    isWall: true
  },
  {
    id: 'north_wall_garden_west',
    area: 'Garden',
    xMin: 0, xMax: 3990, yMin: 2000, yMax: 2000,
    description: "You have reached the North garden wall. The massive house looms above you. To the East is the entrance.",
    isWall: true
  },
  {
    id: 'north_wall_garden_east',
    area: 'Garden',
    xMin: 4010, xMax: 8000, yMin: 2000, yMax: 2000,
    description: "You have reached the North garden wall. The massive house looms above you. To the West is the entrance.",
    isWall: true
  }
];

