/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaObstacle, ExteriorMirrorSpec } from '../../Core/ArenaObstacleTypes';
export * from './RampBarrier';

export const CELLAR_ENTRANCE_SQUARE_MIRROR: ExteriorMirrorSpec = {
  id: 'cellar_entrance_square_mirror',
  area: 'Foyer',
  level: 'Floor',
  wall: 'Cellar Ramp Exterior Wall with Blue and Black Triangles',
  shape: 'Square',
  x: 20,
  yMin: 1340,
  yMax: 1360,
  widthFeet: 20,
  heightFeet: 20,
  description:
    'A framed 20-foot by 20-foot square mirror mounted on the cellar ramp wall featuring a blue and black triangular design (X20, Y1340-1360), reflecting the pink-and-white checked Floor Foyer.'
};

export const FOYER_OBSTACLES: ArenaObstacle[] = [
  {
    id: 'cellar_entrance_square_mirror',
    area: 'Foyer',
    level: 'Floor',
    xMin: 20,
    xMax: 20,
    yMin: 1340,
    yMax: 1360,
    description:
      'You encounter the cellar ramp exterior wall featuring a blue and black triangular design, where a framed 20-foot by 20-foot square mirror is mounted cleanly at X20, Y1340-1360.',
    isWall: true
  },
  {
    id: 'ramp_wall_right',
    area: 'Foyer',
    level: 'Floor',
    xMin: 20,
    xMax: 20,
    yMin: 1340,
    yMax: 2000,
    description:
      'A decorative wall with embossed light-blue and black triangles connects the side of the ramp below the perimeter walkway.',
    isWall: true
  },
  {
    id: 'ramp_wall_left',
    area: 'Foyer',
    level: 'Floor',
    xMin: 0,
    xMax: 0,
    yMin: 1320,
    yMax: 2000,
    description:
      'You have reached the West wall of the Foyer, which supports the Sky Ramp and Cellar Ramp here.',
    isWall: true
  }
];
