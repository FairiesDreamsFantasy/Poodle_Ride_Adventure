/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { drawDymondRiderView } from '@/src/Characters/Poodles/Dymond_Daisy_Qin-Reynolds/Animations/2-D';
import { drawDymond3D } from '@/src/Characters/Poodles/Dymond_Daisy_Qin-Reynolds/Animations/3-D';
import { DYMOND_3D_CALIBRATION } from '@/src/Characters/Poodles/Dymond_Daisy_Qin-Reynolds/3-D/General';

export const DymondAnimationsRegistry = {
  gallopCycleMs: 300,
  headStabilityLocked: true,
  supportsActive3D: true,
  calibration3D: DYMOND_3D_CALIBRATION,
  render2D: drawDymondRiderView,
  render3D: drawDymond3D,
};
