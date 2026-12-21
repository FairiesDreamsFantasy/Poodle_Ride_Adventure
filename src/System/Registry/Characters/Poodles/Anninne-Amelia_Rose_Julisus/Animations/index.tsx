/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { drawAnninneAmeliaRiderView } from '@/src/Characters/Poodles/Anninne-Amelia_Rose_Julisus/Animations/2-D';
import { drawAnninneAmelia3D } from '@/src/Characters/Poodles/Anninne-Amelia_Rose_Julisus/Animations/3-D';
import { ANNINNE_AMELIA_3D_CALIBRATION } from '@/src/Characters/Poodles/Anninne-Amelia_Rose_Julisus/3-D/General';

export const AnninneAmeliaAnimationsRegistry = {
  gallopCycleMs: 400,
  tailAngleDegrees: 45,
  headStabilityLocked: true,
  supportsActive3D: true,
  calibration3D: ANNINNE_AMELIA_3D_CALIBRATION,
  render2D: drawAnninneAmeliaRiderView,
  render3D: drawAnninneAmelia3D,
};
