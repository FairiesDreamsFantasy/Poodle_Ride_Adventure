/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/Building_Blocks/Flooring/index.tsx
 *
 * Semantic Flooring Surface Acoustics SFX Category.
 * Unifies physical surface profiles, bit-depth flooring registrations,
 * coordinate-resolved surface lookup, and layered flooring impact rendering.
 */

export { PHYSICAL_SURFACE_PROFILES } from '@/src/System/Sound/SFX/Special_Effects/General/SurfaceProfiles';
export {
  SpecialEffectsEngine,
  specialEffectsEngine,
} from '@/src/System/Sound/SFX/Special_Effects/General/SpecialEffectsEngine';
export type {
  BitDepthMode,
  SurfaceAcousticProfile,
  LayeredSurfaceFXOptions,
} from '@/src/System/Sound/SFX/Special_Effects/General/Types';
export {
  FLOORING_SFX_REGISTRY,
  resolveFlooringSFXRegistration,
} from '@/src/System/Registry/Sound/SFX/Flooring_Specific';
export type {
  AcousticBitMode,
  FlooringSFXRegistration,
} from '@/src/System/Registry/Sound/SFX/Flooring_Specific';
export { SurfaceResolverEngine } from '@/src/System/Engine/Resolver/Surface';
export type { ResolvedSurfaceContext } from '@/src/System/Engine/Resolver/Surface';

import { specialEffectsEngine } from '@/src/System/Sound/SFX/Special_Effects/General/SpecialEffectsEngine';
import type { BitDepthMode, SurfaceAcousticProfile } from '@/src/System/Sound/SFX/Special_Effects/General/Types';
import { SurfaceResolverEngine, ResolvedSurfaceContext } from '@/src/System/Engine/Resolver/Surface';
import { resolveFlooringSFXRegistration, FlooringSFXRegistration } from '@/src/System/Registry/Sound/SFX/Flooring_Specific';

export interface FlooringCategoryResolution {
  context: ResolvedSurfaceContext;
  registration: FlooringSFXRegistration;
  profile: SurfaceAcousticProfile;
}

export function resolveFlooringSurfaceCategory(
  areaId: string,
  x: number = 0,
  y: number = 0
): FlooringCategoryResolution {
  const context = SurfaceResolverEngine.resolve(areaId, x, y);
  const registration = resolveFlooringSFXRegistration(context.primarySurfaceId);
  const profile = specialEffectsEngine.resolveSurfaceProfile(context.primarySurfaceId);
  return {
    context,
    registration,
    profile,
  };
}

export function playFlooringSurfaceStep(
  ctx: AudioContext,
  target: AudioNode,
  surfaceName: string,
  time: number = ctx.currentTime,
  bitDepth: BitDepthMode = 64,
  volume: number = 0.5
): void {
  specialEffectsEngine.playSurfaceInteraction(ctx, target, surfaceName, time, bitDepth, volume);
}
