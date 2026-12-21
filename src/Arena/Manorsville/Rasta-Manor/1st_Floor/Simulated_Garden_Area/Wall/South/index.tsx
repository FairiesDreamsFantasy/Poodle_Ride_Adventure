/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { SouthWallGeneral } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Wall/South/General';
import { SouthWallDescription } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Wall/South/Description';
import { SouthWallAnimations } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Simulated_Garden_Area/Wall/South/Animations';

export const SouthWall = {
  id: 'Simulated_Garden_South_Wall',
  name: 'South Wall',
  general: SouthWallGeneral,
  description: SouthWallDescription,
  animations: SouthWallAnimations,
};

export default SouthWall;
