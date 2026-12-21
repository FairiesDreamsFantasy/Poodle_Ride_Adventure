/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/Sound/GeminiAcousticMapper.ts
 *
 * Maps Poodle Ride Adventure's 64-bit SurfaceResolverEngine and RoomReverbAcoustics
 * data into structured acoustic context for Gemini synthesis and narration.
 */

import { SurfaceResolverEngine, ResolvedSurfaceContext } from '@/src/System/Engine/Resolver/Surface';
import { ReverbProfileAI } from '@/src/System/AI/In-Game/Category/Sound';
import { ArenaTemplateArchetype } from '../../Arena/Template/Types';

export interface GeminiAcousticContext {
  areaId: string;
  surfaceLabel: string;
  primarySurfaceId: string;
  substrateSurfaceId?: string;
  isLayered: boolean;
  rt60Seconds: number;
  helmholtzHz: number;
  isOutdoor: boolean;
  summaryLine: string;
}

export class GeminiAcousticMapper {
  public static mapLocationToAcousticContext(areaId: string, x: number = 0, y: number = 0): GeminiAcousticContext {
    const surface: ResolvedSurfaceContext = SurfaceResolverEngine.resolve(areaId, x, y);
    const blueprint = SurfaceResolverEngine.resolveBlueprint(areaId);
    const roomSpec = ReverbProfileAI.resolveAreaSpec(areaId, x, y);

    const substrateNote = surface.substrateSurfaceId
      ? ` layered over ${surface.substrateSurfaceId} (coupling ${Math.round(surface.substrateCoupling * 100)}%)`
      : '';

    return {
      areaId,
      surfaceLabel: surface.flooringMaterialLabel,
      primarySurfaceId: surface.primarySurfaceId,
      substrateSurfaceId: surface.substrateSurfaceId,
      isLayered: surface.isLayered,
      rt60Seconds: roomSpec.rt60Seconds,
      helmholtzHz: surface.acousticProfile.fundamentalFreqHz,
      isOutdoor: blueprint.isOutdoor,
      summaryLine: `${surface.flooringMaterialLabel}${substrateNote}; RT60=${roomSpec.rt60Seconds.toFixed(2)}s; fundamental=${surface.acousticProfile.fundamentalFreqHz}Hz.`,
    };
  }

  public static describeTemplateAcoustics(template: ArenaTemplateArchetype): string {
    return `${template.surfaceType} (${template.movementMode}, ${template.dimensions.width}ft x ${template.dimensions.height}ft, RT60 ${template.acoustics.reverbDecaySec}s, ${template.acoustics.helmholtzHz}Hz)`;
  }
}
