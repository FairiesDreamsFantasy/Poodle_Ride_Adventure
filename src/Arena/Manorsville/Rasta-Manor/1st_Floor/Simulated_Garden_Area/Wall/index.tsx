/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { NorthWall } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Wall/North';
import { SouthWall } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Wall/South';
import { EastWall } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Wall/East';
import { WestWall } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Wall/West';

export const SimulatedGardenWallRegistry = {
  North: NorthWall,
  South: SouthWall,
  East: EastWall,
  West: WestWall,
};

export default SimulatedGardenWallRegistry;
