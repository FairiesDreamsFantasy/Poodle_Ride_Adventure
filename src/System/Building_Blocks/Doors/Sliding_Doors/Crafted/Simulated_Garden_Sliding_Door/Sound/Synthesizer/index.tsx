/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  playSimulatedGardenSlidingDoorOpenAction,
  playSimulatedGardenSlidingDoorCloseAction,
} from '@/src/System/Sound/SFX/Category/Building_Blocks/Doors/Sliding_Door/Crafted/Simulated_Garden_Sliding_Door';

export const SimulatedGardenSoundSynthesizer = {
  playOpen: playSimulatedGardenSlidingDoorOpenAction,
  playClose: playSimulatedGardenSlidingDoorCloseAction,
};

export default SimulatedGardenSoundSynthesizer;
