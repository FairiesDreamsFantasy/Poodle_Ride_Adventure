/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { NorthWallGeneral } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Wall/North/General';
import { NorthWallDescription } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Wall/North/Description';
import { NorthWallAnimations } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Wall/North/Animations';

export const NorthWall = {
  id: 'Simulated_Garden_North_Wall',
  name: 'North Wall',
  general: NorthWallGeneral,
  description: NorthWallDescription,
  animations: NorthWallAnimations,
};

export default NorthWall;
