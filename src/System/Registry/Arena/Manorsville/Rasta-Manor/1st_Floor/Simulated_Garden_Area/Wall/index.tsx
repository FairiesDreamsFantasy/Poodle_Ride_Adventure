/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { NorthWall } from './North';
import { SouthWall } from './South';
import { EastWall } from './East';
import { WestWall } from './West';

export const SimulatedGardenWallRegistry = {
  North: NorthWall,
  South: SouthWall,
  East: EastWall,
  West: WestWall,
};

export default SimulatedGardenWallRegistry;
