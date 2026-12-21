/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaObstacle } from '../../Core/ArenaObstacleTypes';

export const CELLAR_OBSTACLES: ArenaObstacle[] = [
  {
    id: 'cellar_west_wall',
    area: 'Cellar',
    level: 'Cellar',
    xMin: 0, xMax: 0, yMin: 0, yMax: 2000,
    description: "You have reached the West wall of the cellar, reinforced with stone beside the indigo cellar ramp landing.",
    isWall: true
  },
  {
    id: 'cellar_boiler_partition_east',
    area: 'Cellar',
    level: 'Cellar',
    xMin: 21, xMax: 2000, yMin: 2000, yMax: 2000,
    description: "You have reached the North cellar wall beside the Boiler Room entrance gate.",
    isWall: true
  }
];
