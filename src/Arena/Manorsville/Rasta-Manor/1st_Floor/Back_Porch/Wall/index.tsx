/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { NorthWall } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Back_Porch/Wall/North';
import { SouthWall } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Back_Porch/Wall/South';
import { EastWall } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Back_Porch/Wall/East';
import { WestWall } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Back_Porch/Wall/West';

export const BackPorchWallRegistry = {
  North: NorthWall,
  South: SouthWall,
  East: EastWall,
  West: WestWall,
};

export default BackPorchWallRegistry;
