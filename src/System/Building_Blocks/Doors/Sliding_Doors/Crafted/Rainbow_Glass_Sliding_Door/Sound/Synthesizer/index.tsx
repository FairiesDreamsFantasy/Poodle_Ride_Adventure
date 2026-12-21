/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  playRainbowGlassSlidingDoorOpenAction,
  playRainbowGlassSlidingDoorCloseAction,
} from '@/src/System/Sound/SFX/Category/Building_Blocks/Doors/Sliding_Door/Crafted/Rainbow_Glass_Sliding_Door';

export const RainbowGlassSoundSynthesizer = {
  playOpen: playRainbowGlassSlidingDoorOpenAction,
  playClose: playRainbowGlassSlidingDoorCloseAction,
};

export default RainbowGlassSoundSynthesizer;
