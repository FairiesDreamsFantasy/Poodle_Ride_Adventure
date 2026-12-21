/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { WestWallGeneral } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Back_Porch/Wall/West/General';
import { WestWallDescription } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Back_Porch/Wall/West/Description';
import { WestWallAnimations } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Back_Porch/Wall/West/Animations';

export const WestWall = {
  id: 'Back_Porch_West_Wall',
  name: 'West Wall',
  general: WestWallGeneral,
  description: WestWallDescription,
  animations: WestWallAnimations,
};

export default WestWall;
