/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { drawPoodleRiderView } from '@/src/Characters/Poodles/Abigay_Rose_Kone';
import { drawPoodle3D } from '@/src/Characters/Poodles/Abigay_Rose_Kone';
import { ABIGAY_3D_CALIBRATION } from '@/src/Characters/Poodles/Abigay_Rose_Kone';

export const AbigayAnimationsRegistry = {
  gallopCycleMs: 400,
  headStabilityLocked: true,
  supportsActive3D: true,
  calibration3D: ABIGAY_3D_CALIBRATION,
  render2D: drawPoodleRiderView,
  render3D: drawPoodle3D,
};
