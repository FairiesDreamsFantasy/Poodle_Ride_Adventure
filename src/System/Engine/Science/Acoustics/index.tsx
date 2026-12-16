/**
 * Acoustics Engine (Science Subsystem)
 * Mathematical and scientific acoustic calculations for Poodle Ride Adventure.
 */

export * from './AcousticStabilizer';
export * from './WavePropagationPhysics';
export * from './SurfaceImpactResonance';
export * from './RoomReverbAcoustics';

import { RoomReverbAcoustics } from './RoomReverbAcoustics';
import { ReverbProfile } from '@/src/System/Sound/Reverberation_Effects_List';

export function resolveAcousticReverbProfile(
  area: string,
  options?: { isOutdoor?: boolean; surfaceId?: string }
): ReverbProfile {
  return RoomReverbAcoustics.resolveArenaSpec(area, options).reverbProfile;
}

export function calculateFMCarrierFrequency(basePitch: number, ratio: number): number {
  return basePitch * ratio;
}

export function calculateExponentialDecay(
  initialVal: number,
  decayRate: number,
  timeDelta: number
): number {
  return initialVal * Math.exp(-decayRate * timeDelta);
}
