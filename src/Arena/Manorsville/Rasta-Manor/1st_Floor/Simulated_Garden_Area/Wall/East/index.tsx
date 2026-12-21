/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { EastWallGeneral } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Wall/East/General';
import { EastWallDescription } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Wall/East/Description';
import { EastWallAnimations } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Wall/East/Animations';

export const EastWall = {
  id: 'Simulated_Garden_East_Wall',
  name: 'East Wall',
  general: EastWallGeneral,
  description: EastWallDescription,
  animations: EastWallAnimations,
};

export default EastWall;
