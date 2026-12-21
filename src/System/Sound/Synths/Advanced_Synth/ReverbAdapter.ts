/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/Synths/Advanced_Synth/ReverbAdapter.ts
 *
 * Bridges AdvancedSynth dynamically to System/AI/In-Game/Category/Sound (ReverbProfileAI)
 * so any place's reverb and echo characteristics resolve without hardcoded area logic.
 */

import { ReverbProfileAI, DynamicBarkAcoustics } from '@/src/System/AI/In-Game/Category/Sound';

export interface ResolvedAdvancedReverb {
  hasReverb: boolean;
  disableInternalEcho: boolean;
  echoDelays: number[];
  acoustics: DynamicBarkAcoustics;
}

export function resolveAdvancedSynthReverb(
  area: string,
  animal: string = 'Abigay Rose Kone',
  x: number = 0,
  y: number = 0
): ResolvedAdvancedReverb {
  const acoustics = ReverbProfileAI.resolveBarkAcoustics(area, animal, x, y);
  return {
    hasReverb: acoustics.hasReverb,
    disableInternalEcho: acoustics.disableInternalEcho,
    echoDelays: acoustics.echoDelays,
    acoustics,
  };
}

export function resolveBarkCallParameters(
  area: string,
  hasReverbArg: boolean,
  disableInternalEchoOrAnimal: boolean | string | undefined,
  animalArg: string
): {
  animal: string;
  hasReverb: boolean;
  disableInternalEcho: boolean;
  echoDelays: number[];
} {
  const resolvedAnimal =
    typeof disableInternalEchoOrAnimal === 'string' ? disableInternalEchoOrAnimal : animalArg;
  const resolved = resolveAdvancedSynthReverb(area, resolvedAnimal);
  const disableInternalEcho =
    typeof disableInternalEchoOrAnimal === 'boolean'
      ? disableInternalEchoOrAnimal
      : resolved.disableInternalEcho;

  return {
    animal: resolvedAnimal,
    hasReverb: hasReverbArg || resolved.hasReverb,
    disableInternalEcho,
    echoDelays: resolved.echoDelays,
  };
}
