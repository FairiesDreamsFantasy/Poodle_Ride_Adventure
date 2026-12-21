/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { RoomReverbAcoustics } from '@/src/System/Engine/Science/Acoustics';
import { ReverbProfileAI } from '@/src/System/AI/In-Game/Category/Sound';

/**
 * System/AI/In-Game/Reverb_Control/index.tsx
 * Controls and maps local reverberation settings, dynamic vocal echoes for barks,
 * and integrates with the active game sound environment.
 */

export const getPoodleEchoDelays = (animal: string): number[] => {
  return ReverbProfileAI.resolveEchoDelays(animal);
};

export const checkInternalReverbStatus = (area: string): boolean => {
  return RoomReverbAcoustics.isInternalReverbEnabled(area);
};

export const getDynamicEchoToggle = (area: string, baseDisableInternalEcho: boolean): boolean => {
  return RoomReverbAcoustics.resolveEchoState(area, baseDisableInternalEcho);
};
