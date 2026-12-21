/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Sound/ReverbProfileAI.ts
 *
 * Dynamic Room Reverberation AI backed by Eyring-Norris RT60 & Helmholtz Physics.
 * Eliminates hardcoded area maps so barks and synthesizers adapt to ANY place.
 */

import {
  RoomReverbAcoustics,
  ArenaRoomAcousticSpec,
  ReverbProfile,
} from '@/src/System/Engine/Science/Acoustics';
import { SurfaceResolverEngine } from '@/src/System/Engine/Resolver/Surface';
import { ELEGANT_BARK_TEMPLATES } from '@/src/System/Registry/Poodles/Templates/Elegant_Bark';

export interface DynamicBarkAcoustics {
  spec: ArenaRoomAcousticSpec;
  reverbProfile: ReverbProfile;
  hasReverb: boolean;
  disableInternalEcho: boolean;
  internalReverbEnabled: boolean;
  echoDelays: number[];
}

export class ReverbProfileAI {
  public static resolveAreaSpec(areaId: string, x: number = 0, y: number = 0): ArenaRoomAcousticSpec {
    const blueprint = SurfaceResolverEngine.resolveBlueprint(areaId);
    const surface = SurfaceResolverEngine.resolve(areaId, x, y);
    return RoomReverbAcoustics.resolveArenaSpec(areaId, {
      isOutdoor: blueprint.isOutdoor,
      surfaceId: surface.primarySurfaceId,
    });
  }

  public static resolveAreaReverbProfile(areaId: string, x: number = 0, y: number = 0): ReverbProfile {
    return this.resolveAreaSpec(areaId, x, y).reverbProfile;
  }

  public static resolveEchoDelays(animal: string): number[] {
    if (animal === 'Anninne-Amelia Rose Julisus') {
      return ELEGANT_BARK_TEMPLATES.BOW.acousticEchoes.anninneAmeliaDelay;
    }
    return ELEGANT_BARK_TEMPLATES.BOW.acousticEchoes.standardDelay;
  }

  public static resolveBarkAcoustics(
    areaId: string,
    animal: string = 'Abigay Rose Kone',
    x: number = 0,
    y: number = 0
  ): DynamicBarkAcoustics {
    const spec = this.resolveAreaSpec(areaId, x, y);
    const reverbProfile = spec.reverbProfile;
    const hasReverb = Boolean(reverbProfile && reverbProfile.gain > 0);
    return {
      spec,
      reverbProfile,
      hasReverb,
      disableInternalEcho: spec.disableInternalEcho,
      internalReverbEnabled: spec.internalReverbEnabled,
      echoDelays: this.resolveEchoDelays(animal),
    };
  }
}

