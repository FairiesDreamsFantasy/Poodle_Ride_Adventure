/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  playRedEmeraldSlidingDoorOpenAction,
  playRedEmeraldSlidingDoorCloseAction,
} from '@/src/System/Sound/SFX/Category/Building_Blocks/Doors/Sliding_Door/Crafted/Red_Emerald_-and-Gold_Decorated_Sliding_Door';

export const RedEmeraldSoundSynthesizer = {
  playOpen: playRedEmeraldSlidingDoorOpenAction,
  playClose: playRedEmeraldSlidingDoorCloseAction,
};

export default RedEmeraldSoundSynthesizer;
