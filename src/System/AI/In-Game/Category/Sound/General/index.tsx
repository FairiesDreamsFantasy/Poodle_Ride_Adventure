/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { RoomReverbAcoustics } from '@/src/System/Engine/Science/Acoustics';
import { ReverbProfileAI } from '../ReverbProfileAI';

/**
 * System/AI/In-Game/Category/Sound/General/index.tsx
 * Controls dynamic reverberation mappings, acoustic priority curves,
 * and environmental echo configurations.
 */

export const getPoodleEchoDelaysAI = (animal: string): number[] => {
  return ReverbProfileAI.resolveEchoDelays(animal);
};

export const checkInternalReverbStatusAI = (area: string): boolean => {
  return RoomReverbAcoustics.isInternalReverbEnabled(area);
};

export const getDynamicEchoToggleAI = (area: string, baseDisableInternalEcho: boolean): boolean => {
  return RoomReverbAcoustics.resolveEchoState(area, baseDisableInternalEcho);
};

export { SurfaceProfilesAI } from '../SurfaceProfilesAI';
export { LayeredSurfaceAI } from '../LayeredSurfaceAI';
export { MovementAcousticsAI } from '../MovementAcousticsAI';
export { ReverbProfileAI } from '../ReverbProfileAI';
