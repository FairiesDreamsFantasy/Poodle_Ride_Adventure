/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Sound/LayeredSurfaceAI.ts
 *
 * Layered Surface & Rug Acoustic Coupling AI.
 * Computes realistic dual-layer interactions (e.g., woven rug fiber over ceramic tile,
 * plush carpet over oak hardwood, cowhide rug over wood deck) without modifying any
 * crafted poodle synthesizer rhythms or timbres.
 */

import { SurfaceImpactResonance, AcousticStabilizer } from '@/src/System/Engine/Science/Acoustics';
import { ResolvedSurfaceContext } from '@/src/System/Engine/Resolver/Surface';

export interface LayeredAcousticParameters {
  topSurfaceId: string;
  substrateSurfaceId?: string;
  substrateCoupling: number;
  substrateResonanceFreq?: number;
  fiberTextureGain: number;
  substrateThudGain: number;
  effectivePitchScalar: number;
  effectiveDamping: number;
}

export class LayeredSurfaceAI {
  public static computeLayerParameters(
    surface: ResolvedSurfaceContext,
    gaitIntensity: number = 0.65
  ): LayeredAcousticParameters {
    const intensity = AcousticStabilizer.clampFinite(gaitIntensity, 0.25, 1.35, 0.65);
    const topProfile = SurfaceImpactResonance.getProfile(surface.primarySurfaceId);
    const subProfile = surface.substrateSurfaceId
      ? SurfaceImpactResonance.getProfile(surface.substrateSurfaceId)
      : undefined;

    const coupled = surface.substrateSurfaceId
      ? SurfaceImpactResonance.getLayeredProfile(
          surface.primarySurfaceId,
          surface.substrateSurfaceId,
          surface.substrateCoupling
        )
      : topProfile;

    const fiberTextureGain = AcousticStabilizer.clampFinite(
      0.12 * intensity * (0.58 + coupled.highTransientGain * 0.42),
      0.03,
      0.24,
      0.11
    );

    // Realistic audible substrate transmission: paw force through viscoelastic pile reaches solid floor
    const substrateThudGain = surface.substrateSurfaceId
      ? AcousticStabilizer.clampFinite(
          (0.12 + 0.24 * surface.substrateCoupling) * intensity * (0.65 + coupled.restitution * 0.55),
          0.05,
          0.32,
          0.14
        )
      : AcousticStabilizer.clampFinite(0.08 * intensity * coupled.baseGain, 0.03, 0.18, 0.08);

    const effectivePitchScalar = AcousticStabilizer.clampFinite(
      0.85 + coupled.restitution * 0.45,
      0.75,
      1.35,
      1.0
    );

    const effectiveDamping = AcousticStabilizer.clampFinite(1.0 - coupled.restitution * 0.75, 0.1, 0.95, 0.5);

    return {
      topSurfaceId: surface.primarySurfaceId,
      substrateSurfaceId: surface.substrateSurfaceId,
      substrateCoupling: surface.substrateCoupling,
      substrateResonanceFreq: subProfile?.fundamentalFreqHz,
      fiberTextureGain,
      substrateThudGain,
      effectivePitchScalar,
      effectiveDamping,
    };
  }
}
