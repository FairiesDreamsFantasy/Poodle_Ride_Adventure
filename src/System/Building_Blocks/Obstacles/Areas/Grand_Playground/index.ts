/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaObstacle } from '../../Core/ArenaObstacleTypes';

export const GRAND_PLAYGROUND_OBSTACLES: ArenaObstacle[] = [
  {
    id: 'playground_ramp_railing_left',
    area: 'TheGrandPlayground',
    xMin: 1980.5, xMax: 1980.5, yMin: 1361, yMax: 1959, // Left room for both warp zones
    description: "A decorative glass barrier with a shiny brass rail that connects the side of the ramp structure.",
    isWall: true
  },
  {
    id: 'playground_ramp_railing_right',
    area: 'TheGrandPlayground',
    xMin: 2000, xMax: 2000, yMin: 1361, yMax: 1959, // Left room
    description: "A decorative glass barrier with a shiny brass rail that connects the side of the ramp structure.",
    isWall: true
  }
];
