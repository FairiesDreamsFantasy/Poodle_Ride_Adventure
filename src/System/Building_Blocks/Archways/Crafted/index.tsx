/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export * from '@/src/System/Building_Blocks/Archways/Crafted/Green_and_Gold_Archway';
export * from '@/src/System/Building_Blocks/Archways/Crafted/Pink_and_White_Archway';

import GreenAndGoldArchway from '@/src/System/Building_Blocks/Archways/Crafted/Green_and_Gold_Archway';
import PinkAndWhiteArchway from '@/src/System/Building_Blocks/Archways/Crafted/Pink_and_White_Archway';

export { default as GreenAndGoldArchway } from '@/src/System/Building_Blocks/Archways/Crafted/Green_and_Gold_Archway';
export { default as PinkAndWhiteArchway } from '@/src/System/Building_Blocks/Archways/Crafted/Pink_and_White_Archway';

export const CraftedArchways = {
  GreenAndGoldArchway,
  PinkAndWhiteArchway,
};

export default CraftedArchways;
