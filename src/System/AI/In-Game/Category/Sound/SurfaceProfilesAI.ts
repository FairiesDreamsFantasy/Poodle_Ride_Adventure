/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Sound/SurfaceProfilesAI.ts
 *
 * Dynamic 64-Bit Surface Profile Resolution AI.
 * Replaces static hardcoded terrain arrays by querying SurfaceResolverEngine
 * and FlooringRegistry in O(1) time.
 */

import { SurfaceResolverEngine, ResolvedSurfaceContext } from '@/src/System/Engine/Resolver/Surface';
import { SynthSurfaceType } from '@/src/System/Engine/Science/Acoustics';
import { resolveFlooringSFXRegistration, FlooringSFXRegistration } from '@/src/System/Registry/Sound/SFX/Flooring_Specific';

export interface DynamicSurfaceSoundDecision {
  surfaceContext: ResolvedSurfaceContext;
  sfxRegistration: FlooringSFXRegistration;
  synthSurfaceType: SynthSurfaceType;
}

export class SurfaceProfilesAI {
  public static resolveAt(areaId: string, x: number = 0, y: number = 0): DynamicSurfaceSoundDecision {
    const surfaceContext = SurfaceResolverEngine.resolve(areaId, x, y);
    const sfxRegistration = resolveFlooringSFXRegistration(surfaceContext.primarySurfaceId);

    return {
      surfaceContext,
      sfxRegistration,
      synthSurfaceType: surfaceContext.synthSurfaceType,
    };
  }
}
