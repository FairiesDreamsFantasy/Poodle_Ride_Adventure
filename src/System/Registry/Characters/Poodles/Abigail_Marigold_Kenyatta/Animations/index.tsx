/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { drawAbigailRiderView } from '@/src/Characters/Poodles/Abigail_Marigold_Kenyatta/Animations/2-D';
import { drawAbigail3D, ABIGAIL_3D_CALIBRATION } from '@/src/Characters/Poodles/Abigail_Marigold_Kenyatta/Animations/3-D';

export const AbigailAnimationsRegistry = {
  gallopCycleMs: 300,
  headStabilityLocked: true,
  supportsActive3D: true,
  calibration3D: ABIGAIL_3D_CALIBRATION,
  render2D: drawAbigailRiderView,
  render3D: drawAbigail3D,
};
