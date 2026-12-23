/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Registry/Sound/SFX/Flooring_Specific/Registry.ts
 *
 * Equation-Driven Scientific Database & Resolver for Flooring-Specific Acoustic Profiles.
 * Dynamically synthesizes all 32 physical flooring registrations from SurfaceImpactResonance
 * constitutive physics with zero hardcoded per-surface gain tables.
 */

import {
  SurfaceImpactResonance,
  SurfaceAcousticResonanceProfile,
  AcousticStabilizer,
} from '@/src/System/Engine/Science/Acoustics';
import { FlooringSFXRegistration } from './Types';

function deriveFlooringSFXRegistration(surfaceId: string): FlooringSFXRegistration {
  const baseProfile: SurfaceAcousticResonanceProfile = SurfaceImpactResonance.getProfile(surfaceId);

  // Soft/compliant materials transmit more viscoelastic energy to an underlying solid subfloor;
  // rigid slabs still couple structurally to foundations proportionally to base radiation gain.
  const compliance = 1.0 - baseProfile.restitution;
  const substrateLayeringGain = Number(
    AcousticStabilizer.clampFinite(
      0.19 + compliance * 0.14 + (baseProfile.isTextile ? 0.04 : 0),
      0.18,
      0.35,
      0.24
    ).toFixed(3)
  );

  // Micro-friction texture ceiling scales with grain roughness & high-frequency radiation efficiency
  const grainFactor = Math.min(1, Math.log10(1 + baseProfile.grainSizeMm * 2.0) * 0.55);
  const maxTextureLayerGain = Number(
    AcousticStabilizer.clampFinite(
      0.145 + grainFactor * 0.065 + (baseProfile.materialCategory === 'metallic' ? 0.045 : 0),
      0.14,
      0.23,
      0.17
    ).toFixed(3)
  );

  // Transient emphasis derived directly from restitution, high-transient gain, and low-friction crispness
  const rawEmphasis = baseProfile.isTextile
    ? 0.66 + baseProfile.restitution * 0.78
    : 0.65 + baseProfile.highTransientGain * 0.45 + (1.0 - baseProfile.kineticFriction) * 0.22;
  const transientEmphasis = Number(AcousticStabilizer.clampFinite(rawEmphasis, 0.65, 1.30, 1.0).toFixed(3));

  return {
    surfaceId: baseProfile.surfaceKey,
    baseProfile,
    substrateLayeringGain,
    maxTextureLayerGain,
    transientEmphasis,
    supportsSubstrateThud: true,
  };
}

export const FLOORING_SFX_REGISTRY: Readonly<Record<string, FlooringSFXRegistration>> = Object.fromEntries(
  SurfaceImpactResonance.getAllSurfaceKeys().map((key) => [key, deriveFlooringSFXRegistration(key)])
);

export function resolveFlooringSFXRegistration(surfaceId: string): FlooringSFXRegistration {
  const normalized = SurfaceImpactResonance.normalizeSurfaceId(surfaceId);
  return FLOORING_SFX_REGISTRY[normalized] ?? deriveFlooringSFXRegistration(normalized);
}
