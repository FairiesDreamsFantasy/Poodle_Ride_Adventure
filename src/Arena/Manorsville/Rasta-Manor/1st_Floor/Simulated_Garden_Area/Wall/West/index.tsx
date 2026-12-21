/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { WestWallGeneral } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Wall/West/General';
import { WestWallDescription } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Wall/West/Description';
import { WestWallAnimations } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Wall/West/Animations';

export const WestWall = {
  id: 'Simulated_Garden_West_Wall',
  name: 'West Wall',
  general: WestWallGeneral,
  description: WestWallDescription,
  animations: WestWallAnimations,
};

export default WestWall;
