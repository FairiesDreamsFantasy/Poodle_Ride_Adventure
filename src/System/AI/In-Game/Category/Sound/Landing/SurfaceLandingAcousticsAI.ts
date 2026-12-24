/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Sound/Landing/SurfaceLandingAcousticsAI.ts
 *
 * Scientific Surface-Aware Quadruped Landing Acoustics AI.
 *
 * Computes a complete additive touchdown physics plan sitting smoothly beneath the
 * preserved crafted ClassicSynth / AdvancedSynth `playPoodleThump` without altering
 * any crafted jump, running-jump, Advanced Yamaha synth, or movement sounds.
 *
 * Implements three physics pillars derived purely from equations (zero hardcoded magic tables):
 *   1. Standing Jump vs. Standard Forward Jump vs. Running Jump 2D Ballistic Impact Energy
 *      (E_k = 0.5*m*(v_x^2 + v_y^2), normal impulse J_n, and Coulomb tangential braking shear).
 *   2. Full 32-Material Structural Modal Body Resonance (including bare hard slabs: marble,
 *      ceramic_tile, hardwood, deck, concrete, cobblestone, metal_grate, ice) + Acoustic
 *      Impedance Subfloor Coupling T = 4*Z1*Z2 / (Z1 + Z2)^2 for layered rugs/carpets/turf.
 *   3. Quadruped Two-Phase Contact Biomechanics (Forelimbs at t = 0 absorbing ~62% vertical
 *      impulse -> Hindlimbs stabilizing at cadence-derived delta_t absorbing ~38% + braking).
 *
 * STRICT ISOLATION:
 *   - Babylonian characters (Olga-Olivia, Chloe Joseph Gray-Michaels, Priscilla) return null
 *     and never enter this crafted scientific landing pipeline.
 */

import {
  AcousticStabilizer,
  SurfaceImpactResonance,
  ArenaRoomAcousticSpec,
  KineticLandingImpactSolution,
  PhysicalMaterialCategory,
} from '@/src/System/Engine/Science/Acoustics';
import { ResolvedSurfaceContext } from '@/src/System/Engine/Resolver/Surface';
import { isBabylonianCharacter } from '../MovementAcousticsAI';
import { resolveCraftedClassicKinematics } from '../../Animal/Poodle/Crafted_and_Classic';

export type LandingJumpKind = 'STANDING_JUMP' | 'STANDARD_FORWARD_JUMP' | 'RUNNING_JUMP';

export interface LandingKinematicsMetadata {
  jumpKind?: LandingJumpKind;
  forwardDistanceFeet?: number;
  airtimeMs?: number;
  gallopIntervalMs?: number;
  momentumRatio?: number;
  elevationDropFeet?: number;
}

export interface SurfaceAwareLandingPlan {
  topSurfaceId: string;
  substrateSurfaceId?: string;
  substrateCoupling: number;
  materialCategory: PhysicalMaterialCategory;
  isHardSurface: boolean;
  isTextile: boolean;
  jumpKind: LandingJumpKind;
  physics: KineticLandingImpactSolution;
  /** Phase 1: Forelimb primary structural modal resonance (t = 0) */
  forelimbModalFreqHz: number;
  forelimbModalQ: number;
  forelimbModalDecaySec: number;
  forelimbModalGain: number;
  forelimbTransientFreqHz: number;
  forelimbTransientGain: number;
  /** Subfloor substrate coupling thud (via impedance transmission T) */
  substrateResonanceFreqHz: number;
  substrateThudGain: number;
  /** Phase 2: Hindlimb stabilization contact derived from poodle cadence & horizontal speed */
  hindlimbDelaySec: number;
  hindlimbModalFreqHz: number;
  hindlimbModalGain: number;
  hindlimbTransientGain: number;
  /** Tangential braking shear / micro-skid / granular particle scatter (running & forward jumps) */
  shearDurationSec: number;
  shearFilterFreqHz: number;
  shearFilterQ: number;
  shearGain: number;
  skidFreqHz: number;
  skidGain: number;
  granularScatterCount: number;
  granularScatterGain: number;
  /** Room reverberation send level derived from Eyring-Norris room spec */
  reverbSendGain: number;
}

export class SurfaceLandingAcousticsAI {
  /**
   * Computes a mathematically calibrated two-phase quadruped landing synthesis plan
   * for any of the 32 indoor/outdoor surfaces (and any layered substrate combination).
   * Returns null for Babylonian characters to preserve strict isolation.
   */
  public static computeLandingPlan(params: {
    animal: string;
    surface: ResolvedSurfaceContext;
    reverbSpec?: ArenaRoomAcousticSpec;
    kinematics?: LandingKinematicsMetadata;
  }): SurfaceAwareLandingPlan | null {
    const { animal, surface, reverbSpec, kinematics } = params;

    // Zero-Fallback Babylonian isolation
    if (isBabylonianCharacter(animal)) {
      return null;
    }

    const poodleProfile = resolveCraftedClassicKinematics(animal);
    const gallopIntervalMs = AcousticStabilizer.clampFinite(
      kinematics?.gallopIntervalMs ?? poodleProfile?.gallopIntervalMs ?? 400,
      200,
      700,
      400
    );

    const forwardDistanceFeet = Math.max(
      0,
      AcousticStabilizer.sanitizeFinite(kinematics?.forwardDistanceFeet ?? 0, 0)
    );
    const jumpKind: LandingJumpKind =
      kinematics?.jumpKind ??
      (forwardDistanceFeet >= 24
        ? 'RUNNING_JUMP'
        : forwardDistanceFeet > 0.5
        ? 'STANDARD_FORWARD_JUMP'
        : 'STANDING_JUMP');

    const defaultAirtimeMs =
      jumpKind === 'RUNNING_JUMP'
        ? poodleProfile?.runningJumpDurationMs ?? 800
        : poodleProfile?.standardJumpDurationMs ?? 500;
    const airtimeMs = AcousticStabilizer.clampFinite(
      kinematics?.airtimeMs ?? defaultAirtimeMs,
      250,
      1400,
      defaultAirtimeMs
    );

    // Biomechanical poodle + rider effective mass derived smoothly from cadence & stride geometry
    // Faster-cadence nimble poodles (e.g., 300ms Abigail) scale proportionally lighter than 400ms poodles
    const cadenceRatio = gallopIntervalMs / 400.0;
    const strideRatio = (poodleProfile?.baseGallopStrideFeet ?? 16) / 16.0;
    const effectiveMassKg = AcousticStabilizer.clampFinite(
      48.0 * Math.pow(cadenceRatio, 0.25) * Math.pow(strideRatio, 0.2),
      32,
      68,
      48
    );

    const physics = SurfaceImpactResonance.computeLandingImpactPhysics({
      surface: surface.primarySurfaceId,
      substrateSurface: surface.substrateSurfaceId,
      substrateCoupling: surface.substrateCoupling,
      massKg: effectiveMassKg,
      airtimeSeconds: airtimeMs / 1000.0,
      forwardDistanceFeet,
      elevationDropFeet: kinematics?.elevationDropFeet ?? 0,
    });

    const profile = physics.profile;
    const subProfile = surface.substrateSurfaceId
      ? SurfaceImpactResonance.getProfile(surface.substrateSurfaceId)
      : undefined;

    // Quadruped biomechanical impulse split: Forelimbs absorb ~62% vertical load, Hindlimbs ~38%
    const forelimbShare = 0.62;
    const hindlimbShare = 0.38;

    // Phase 1: Structural Modal Body Resonance (ACTIVE on ALL surfaces — including bare hard slabs!)
    // Kept gently balanced so the crafted Classic/Advanced `playPoodleThump` stays front-and-center.
    const forelimbModalFreqHz = AcousticStabilizer.clampNyquistFrequency(
      profile.fundamentalFreqHz * physics.pitchScalar
    );
    const forelimbModalQ = AcousticStabilizer.clampFinite(profile.qFactor, 0.72, 9.4, 2.2);
    const energyTailBoost = 1.0 + 0.35 * Math.min(1.0, physics.horizontalVelocityMs / 13.5);
    const forelimbModalDecaySec = AcousticStabilizer.clampFinite(
      profile.decayTimeSeconds * (1.25 + 0.45 * profile.restitution) * energyTailBoost,
      0.032,
      0.135,
      0.055
    );

    const modalGainBase = profile.isHardSurface
      ? 0.145 * (0.65 + 0.35 * profile.restitution)
      : profile.isTextile
      ? 0.085
      : 0.11;
    const forelimbModalGain = AcousticStabilizer.clampFinite(
      modalGainBase * physics.impactGain * forelimbShare * 1.45,
      0.035,
      0.24,
      0.11
    );

    // Phase 1 Hertzian Contact Transient
    const forelimbTransientFreqHz = physics.transientCutoffHz;
    const forelimbTransientGain = AcousticStabilizer.clampFinite(
      (profile.isTextile ? 0.075 : 0.125) *
        physics.impactGain *
        (0.45 + 0.55 * profile.highTransientGain),
      0.025,
      0.21,
      0.09
    );

    // Acoustic Impedance Subfloor Substrate Coupling Thud
    const substrateResonanceFreqHz = AcousticStabilizer.clampNyquistFrequency(
      (subProfile?.fundamentalFreqHz ?? profile.fundamentalFreqHz * 0.72) * physics.pitchScalar
    );
    const subCouplingFactor = surface.substrateSurfaceId
      ? surface.substrateCoupling * (0.75 + 0.5 * Math.sqrt(physics.impedanceTransmission))
      : profile.isHardSurface
      ? 0.14
      : 0.20;
    const substrateThudGain = AcousticStabilizer.clampFinite(
      (0.065 + 0.24 * subCouplingFactor) * physics.impactGain * (0.72 + 0.28 * (subProfile?.restitution ?? profile.restitution)),
      0.03,
      0.26,
      0.11
    );

    // Phase 2: Quadruped Hindlimb Stabilization Offset derived purely from cadence T_g & forward speed v_x
    const speedNormX = AcousticStabilizer.clampFinite(physics.horizontalVelocityMs / 13.5, 0, 1.15, 0);
    const hindlimbDelaySec = AcousticStabilizer.clampFinite(
      (gallopIntervalMs / 1000.0) * (0.115 + 0.085 * speedNormX),
      0.032,
      0.095,
      0.052
    );
    // Hindlimb contact lands slightly lower in pitch (~0.91x) and gentler (~38% share) as posture stabilizes
    const hindlimbModalFreqHz = AcousticStabilizer.clampNyquistFrequency(forelimbModalFreqHz * 0.91);
    const hindlimbModalGain = AcousticStabilizer.clampFinite(
      forelimbModalGain * (hindlimbShare / forelimbShare) * (0.88 + 0.22 * speedNormX),
      0.022,
      0.16,
      0.068
    );
    const hindlimbTransientGain = AcousticStabilizer.clampFinite(
      forelimbTransientGain * (0.58 + 0.24 * speedNormX),
      0.018,
      0.14,
      0.055
    );

    // Tangential Coulomb Shear / Braking Brush (zero on pure standing jump; builds naturally with v_x)
    const shearDurationSec = AcousticStabilizer.clampFinite(
      0.035 + 0.075 * speedNormX * (1.25 - 0.55 * profile.kineticFriction),
      0.03,
      0.145,
      0.06
    );
    const shearFilterFreqHz = AcousticStabilizer.clampNyquistFrequency(
      profile.isTextile
        ? Math.min(350, profile.transientFreqHz * 0.95)
        : profile.transientFreqHz * (0.82 + 0.32 * speedNormX)
    );
    const shearFilterQ = AcousticStabilizer.clampFinite(
      profile.isTextile ? 0.72 : Math.max(1.1, Math.min(4.8, profile.qFactor * 0.55)),
      0.7,
      4.8,
      1.8
    );
    const shearGain = AcousticStabilizer.clampFinite(
      physics.shearGain * (profile.isTextile ? 0.085 : 0.135) * (0.65 + 0.35 * physics.impactGain),
      0,
      0.18,
      0
    );

    // Low-Friction Hard Micro-Skid (e.g., ice, marble, ceramic_tile on running-jump braking)
    const skidFreqHz = AcousticStabilizer.clampNyquistFrequency(
      Math.max(1150, profile.transientFreqHz * (1.12 + 0.25 * (1.0 - profile.kineticFriction)))
    );
    const skidGain = AcousticStabilizer.clampFinite(physics.skidIntensity * 0.115, 0, 0.12, 0);

    // Granular Particle Scatter Burst (gravel, mulch, dirt, sand, soil, snow)
    const granularScatterCount =
      physics.granularScatterIntensity > 0.12
        ? Math.min(5, Math.max(2, Math.round(2 + physics.granularScatterIntensity * 3.2)))
        : 0;
    const granularScatterGain = AcousticStabilizer.clampFinite(
      physics.granularScatterIntensity * 0.11,
      0,
      0.12,
      0
    );

    // Room reverberation send derived directly from Eyring-Norris room spec
    const reverbSendGain = reverbSpec && reverbSpec.reverbProfile.gain > 0
      ? AcousticStabilizer.clampFinite(reverbSpec.reverbProfile.gain * 0.68, 0, 0.45, 0)
      : 0;

    return {
      topSurfaceId: surface.primarySurfaceId,
      substrateSurfaceId: surface.substrateSurfaceId,
      substrateCoupling: surface.substrateCoupling,
      materialCategory: profile.materialCategory,
      isHardSurface: profile.isHardSurface,
      isTextile: Boolean(profile.isTextile),
      jumpKind,
      physics,
      forelimbModalFreqHz,
      forelimbModalQ,
      forelimbModalDecaySec,
      forelimbModalGain,
      forelimbTransientFreqHz,
      forelimbTransientGain,
      substrateResonanceFreqHz,
      substrateThudGain,
      hindlimbDelaySec,
      hindlimbModalFreqHz,
      hindlimbModalGain,
      hindlimbTransientGain,
      shearDurationSec,
      shearFilterFreqHz,
      shearFilterQ,
      shearGain,
      skidFreqHz,
      skidGain,
      granularScatterCount,
      granularScatterGain,
      reverbSendGain,
    };
  }
}
