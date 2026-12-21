/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  playBlueDoorOpenAction,
  playBlueDoorCloseAction,
} from '@/src/System/Sound/SFX/Category/Building_Blocks/Doors/Sliding_Door/Crafted/Blue_Door';

export const BlueDoorSoundSynthesizer = {
  playOpen: playBlueDoorOpenAction,
  playClose: playBlueDoorCloseAction,
};

export default BlueDoorSoundSynthesizer;
