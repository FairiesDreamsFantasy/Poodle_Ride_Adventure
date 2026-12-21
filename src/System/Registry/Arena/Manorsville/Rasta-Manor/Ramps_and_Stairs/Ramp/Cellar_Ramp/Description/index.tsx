/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { CELLAR_DESCRIPTIONS, FOYER_DESCRIPTIONS } from '@/src/System/AI/In-Game/Category/Accessibility/Narration/Rooms';
import { CellarRampDimensions } from './Dimensions';

export const CellarRampDescription = {
  id: 'Cellar_Ramp',
  name: 'Cellar Ramp (Deepened 50ft Tarcist)',
  text: CELLAR_DESCRIPTIONS.RAMP,
  foyerEntranceText: FOYER_DESCRIPTIONS.CELLAR_RAMP,
  exteriorMirrorText: FOYER_DESCRIPTIONS.CELLAR_RAMP_EXTERIOR_MIRROR,
  dimensions: CellarRampDimensions,
};

export default CellarRampDescription;
