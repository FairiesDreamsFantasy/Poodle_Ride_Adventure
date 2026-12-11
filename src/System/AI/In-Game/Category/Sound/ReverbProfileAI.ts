/**
 * System/AI/In-Game/Category/Sound/ReverbProfileAI.ts
 *
 * Dynamic Room Reverberation AI backed by Eyring-Norris RT60 & Helmholtz Physics.
 */

import { RoomReverbAcoustics, ArenaRoomAcousticSpec } from '@/src/System/Engine/Science/Acoustics';
import { ReverbProfile } from '@/src/System/Sound/Reverberation_Effects_List';
import { SurfaceResolverEngine } from '@/src/System/Engine/Resolver/Surface';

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
}
