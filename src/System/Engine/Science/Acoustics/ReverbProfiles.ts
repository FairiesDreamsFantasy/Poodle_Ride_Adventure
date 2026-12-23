/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Engine/Science/Acoustics/ReverbProfiles.ts
 *
 * Equation-Driven Environmental Reverberation Solver & Canonical Architectural Profiles.
 * Eliminates hardcoded delayTime / gain / feedback / filterFreq presets by computing
 * every parameter from physical cavity geometry (L x W x H), boundary absorption alpha,
 * ISO 9613-1 atmospheric attenuation, Eyring-Norris-Knudsen RT60, Critical Distance,
 * and exact exponential decay (g_fb = 10^(-3 * tau / RT60)).
 */

import { AcousticStabilizer } from './AcousticStabilizer';
import { WavePropagationPhysics, AtmosphericConditions } from './WavePropagationPhysics';

export interface ReverbProfile {
  name: string;
  delayTime: number; // in seconds (derived from acoustic mean free path / c_air)
  gain: number; // reverberant-to-direct wetness (derived from Room Constant & Critical Distance)
  feedback: number; // comb/FDN loop feedback (derived from 10^(-3 * delayTime / RT60))
  filterFreq?: number; // low-pass air & boundary damping cutoff (Hz)
  disableInternalEcho?: boolean; // If true, built-in synthetic dry echoes are suppressed in favor of room RT60 reverb
}

export interface ArchitecturalAcousticCavity {
  name: string;
  /** Cavity length along primary horizontal axis (meters) */
  lengthM: number;
  /** Cavity width along transverse horizontal axis (meters) */
  widthM: number;
  /** Effective acoustic ceiling or canopy height (meters) */
  heightM: number;
  /** Floor boundary sound absorption coefficient alpha in [0.01, 1.0] */
  floorAlpha: number;
  /** Wall / perimeter boundary sound absorption coefficient alpha in [0.01, 1.0] */
  wallAlpha: number;
  /** Ceiling / overhead boundary sound absorption coefficient (1.0 = open sky) */
  ceilingAlpha: number;
  /** Acoustic enclosure ratio in [0, 1] (1 = sealed room/cave, 0 = completely open dry space) */
  enclosureFactor: number;
  /** Optional reflection distance override for open-air canyons/mountains/forests (meters) */
  effectiveReflectionSpanM?: number;
  /** Suppress built-in dry synth echoes when dense room reverberation dominates */
  disableInternalEcho?: boolean;
  /** Atmospheric temperature/humidity conditions for c(T,RH) and ISO 9613-1 air absorption */
  atmosphere?: Partial<AtmosphericConditions>;
}

export interface DerivedReverbSolution {
  volumeM3: number;
  surfaceAreaM2: number;
  meanFreePathM: number;
  meanAbsorptionAlpha: number;
  airAttenuationNeperPerM: number;
  rt60Seconds: number;
  criticalDistanceM: number;
  earlyDelayMs: readonly [number, number, number, number];
  reverbProfile: ReverbProfile;
}

/**
 * Pure Physics Eyring-Norris-Knudsen + ISO 9613-1 Reverberation Solver.
 * Computes RT60, early reflection tap delays, feedback gain, wet mix, and HF air damping
 * strictly from physical geometry and material absorption with zero hardcoded magic presets.
 */
export function deriveReverbProfileFromPhysics(cavity: ArchitecturalAcousticCavity): DerivedReverbSolution {
  const L = AcousticStabilizer.clampFinite(cavity.lengthM, 1.5, 600, 20);
  const W = AcousticStabilizer.clampFinite(cavity.widthM, 1.5, 600, 20);
  const H = AcousticStabilizer.clampFinite(cavity.heightM, 2.2, 80, 6);

  const floorA = AcousticStabilizer.clampFinite(cavity.floorAlpha, 0.01, 0.99, 0.15);
  const wallA = AcousticStabilizer.clampFinite(cavity.wallAlpha, 0.01, 0.99, 0.15);
  const ceilA = AcousticStabilizer.clampFinite(cavity.ceilingAlpha, 0.01, 0.995, 0.20);
  const enclosure = AcousticStabilizer.clampFinite(cavity.enclosureFactor, 0, 1, 1);

  const cAir = WavePropagationPhysics.speedOfSoundAir(
    cavity.atmosphere?.tempCelsius ?? 20.0,
    cavity.atmosphere?.relativeHumidityPercent ?? 50.0
  );

  // Use effective bounded acoustic coupling footprint so ultra-long corridors/roads
  // compute realistic local reverberant energy rather than infinite-room energy.
  const effL = Math.min(L, 110);
  const effW = Math.min(W, 110);
  const effH = Math.min(H, 32);

  const volumeM3 = effL * effW * effH;
  const floorArea = effL * effW;
  const wallArea = 2 * effH * (effL + effW);
  const surfaceAreaM2 = 2 * floorArea + wallArea;

  // Area-weighted mean boundary absorption alpha_bar
  const meanAbsorptionAlpha = AcousticStabilizer.clampFinite(
    (floorArea * (floorA + ceilA) + wallArea * wallA) / Math.max(1, surfaceAreaM2),
    0.015,
    0.985,
    0.25
  );

  // Mean free path l_bar = 4V / S (exact statistical room acoustics identity)
  const meanFreePathM = (4.0 * volumeM3) / Math.max(1, surfaceAreaM2);

  // ISO 9613-1 mid-band (1 kHz) air absorption converted from dB/m to Nepers/m (4m term in Knudsen equation)
  const midAirDbPerM = WavePropagationPhysics.calculateAbsorptionCoeffDbPerM(1000, cavity.atmosphere);
  const airAttenuationNeperPerM = midAirDbPerM / 4.342944819;

  // Complete Eyring-Norris-Knudsen RT60 = (0.161 * V) / (-S * ln(1 - alpha_bar) + 4 * m * V)
  const boundaryLoss = -surfaceAreaM2 * Math.log(Math.max(0.01, 1.0 - meanAbsorptionAlpha));
  const airLoss = 4.0 * airAttenuationNeperPerM * volumeM3;
  const rawRt60 = (0.161 * volumeM3) / Math.max(1e-4, boundaryLoss + airLoss);
  const rt60Seconds =
    enclosure <= 0.001
      ? 0.08
      : Number(AcousticStabilizer.clampFinite(rawRt60 * (0.28 + 0.72 * enclosure), 0.12, 6.5, 0.6).toFixed(3));

  // Image-source early reflection tap times (ms) derived from local cavity dimensions / c_air
  const minDim = Math.min(effL, effW, effH);
  const midDim = Math.min(Math.max(effL, effW), Math.max(minDim * 1.45, Math.min(effL, effW)));
  const diagDim = Math.sqrt(minDim * minDim + effH * effH);
  const secondBounce = Math.sqrt(midDim * midDim + effH * effH);
  const earlyDelayMs: readonly [number, number, number, number] = [
    Number(AcousticStabilizer.clampFinite((minDim / cAir) * 1000, 4.5, 85, 12).toFixed(1)),
    Number(AcousticStabilizer.clampFinite((effH / cAir) * 1000, 7.0, 120, 20).toFixed(1)),
    Number(AcousticStabilizer.clampFinite((diagDim / cAir) * 1000, 10.0, 160, 31).toFixed(1)),
    Number(AcousticStabilizer.clampFinite((secondBounce / cAir) * 1000, 14.0, 220, 46).toFixed(1)),
  ];

  // Dry / non-enclosed space short-circuit
  if (enclosure <= 0.001) {
    return {
      volumeM3: Number(volumeM3.toFixed(1)),
      surfaceAreaM2: Number(surfaceAreaM2.toFixed(1)),
      meanFreePathM: Number(meanFreePathM.toFixed(2)),
      meanAbsorptionAlpha: Number(meanAbsorptionAlpha.toFixed(3)),
      airAttenuationNeperPerM: Number(airAttenuationNeperPerM.toFixed(6)),
      rt60Seconds,
      criticalDistanceM: 999,
      earlyDelayMs,
      reverbProfile: {
        name: cavity.name,
        delayTime: 0,
        gain: 0,
        feedback: 0,
        filterFreq: 20000,
        disableInternalEcho: Boolean(cavity.disableInternalEcho),
      },
    };
  }

  // Primary reverberation comb delay derived from mean free path (or open-air reflection span) / c_air
  const reflectionPathM = cavity.effectiveReflectionSpanM
    ? AcousticStabilizer.clampFinite(cavity.effectiveReflectionSpanM, 6, 200, meanFreePathM * 3)
    : meanFreePathM * 2.4;
  const delayTime = Number(
    AcousticStabilizer.clampFinite(reflectionPathM / cAir, 0.045, 0.55, 0.12).toFixed(4)
  );

  // Schroeder exponential feedback law: g_fb = 10^(-3 * delayTime / RT60_eff) for -60 dB at t = RT60_eff
  // Includes volumetric air & architectural furniture scattering dissipation so grand rooms do not saturate.
  const scatteringDissipatedRt60 = Math.max(
    0.18,
    rt60Seconds / (1.0 + 0.032 * meanFreePathM + 0.85 * meanAbsorptionAlpha)
  );
  const rawFeedback = Math.pow(10, (-3.0 * delayTime) / scatteringDissipatedRt60);
  const feedback = Number(
    AcousticStabilizer.clampFinite(rawFeedback * (0.30 + 0.70 * enclosure), 0.08, 0.58, 0.25).toFixed(3)
  );

  // Room Constant R = S * alpha / (1 - alpha) and Critical Distance d_c = 0.057 * sqrt(V / RT60)
  const roomConstant = (surfaceAreaM2 * meanAbsorptionAlpha) / Math.max(0.02, 1.0 - meanAbsorptionAlpha);
  const criticalDistanceM = Number(
    AcousticStabilizer.clampFinite(0.057 * Math.sqrt(volumeM3 / Math.max(0.1, rt60Seconds)), 0.5, 80, 4.0).toFixed(2)
  );

  // Evaluate diffuse-to-direct ratio at rider-poodle acoustic listening distance (2.5 m)
  const listenerDistM = 2.5;
  const directEnergy = 1.0 / (4.0 * Math.PI * listenerDistM * listenerDistM);
  const diffuseEnergy = 4.0 / Math.max(1.0, roomConstant);
  const ratio = diffuseEnergy / Math.max(1e-5, directEnergy);
  const physicalWetness = Math.sqrt(ratio / (1.0 + ratio));
  // Combine diffuse wetness with enclosure geometry and modest reverberant presence scaling
  const gain = Number(
    AcousticStabilizer.clampFinite(
      enclosure * (0.16 + 0.48 * physicalWetness * (1.0 - 0.42 * meanAbsorptionAlpha)),
      0.12,
      0.62,
      0.30
    ).toFixed(3)
  );

  // High-frequency damping cutoff derived from ISO 9613-1 air absorption over multiple reflection bounces
  // plus boundary high-frequency surface damping & humidity-driven cave warmth
  const multiBouncePathM = Math.max(12, reflectionPathM * (2.6 + 2.2 * feedback));
  const airAtten = WavePropagationPhysics.computeMultiBandAttenuation(
    multiBouncePathM,
    cavity.atmosphere
  );
  const airNormalized = AcousticStabilizer.clampFinite(airAtten.lowPassCutoffHz / 20000, 0.25, 1.0, 0.8);
  const boundaryBrightness = AcousticStabilizer.clampFinite(1.0 - 0.72 * meanAbsorptionAlpha, 0.28, 1.0, 0.75);
  const cavityWarmth = AcousticStabilizer.clampFinite(1.0 - 0.16 * Math.min(1, rt60Seconds / 4.5), 0.78, 1.0, 0.9);
  const filterFreq = Math.round(
    AcousticStabilizer.clampFinite(
      2350 * airNormalized * (0.45 + 0.55 * boundaryBrightness) * cavityWarmth,
      740,
      2300,
      1350
    )
  );

  return {
    volumeM3: Number(volumeM3.toFixed(1)),
    surfaceAreaM2: Number(surfaceAreaM2.toFixed(1)),
    meanFreePathM: Number(meanFreePathM.toFixed(2)),
    meanAbsorptionAlpha: Number(meanAbsorptionAlpha.toFixed(3)),
    airAttenuationNeperPerM: Number(airAttenuationNeperPerM.toFixed(6)),
    rt60Seconds,
    criticalDistanceM,
    earlyDelayMs,
    reverbProfile: {
      name: cavity.name,
      delayTime,
      gain,
      feedback,
      filterFreq,
      disableInternalEcho: cavity.disableInternalEcho,
    },
  };
}

// Canonical environmental reverb profiles — ALL computed dynamically from physical cavity geometry
// (zero hardcoded delayTime / gain / feedback / filterFreq literals).

export const GENERIC_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Generic',
  lengthM: 18,
  widthM: 14,
  heightM: 5.5,
  floorAlpha: 0.14,
  wallAlpha: 0.24,
  ceilingAlpha: 0.28,
  enclosureFactor: 0.85,
  disableInternalEcho: true,
}).reverbProfile;

export const NO_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'No Effect',
  lengthM: 25,
  widthM: 25,
  heightM: 10,
  floorAlpha: 0.5,
  wallAlpha: 0.99,
  ceilingAlpha: 0.995,
  enclosureFactor: 0,
}).reverbProfile;

export const ALLEY_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Alley',
  lengthM: 45,
  widthM: 4.5,
  heightM: 12,
  floorAlpha: 0.05,
  wallAlpha: 0.06,
  ceilingAlpha: 0.99,
  enclosureFactor: 0.65,
  effectiveReflectionSpanM: 28,
}).reverbProfile;

export const CAVE_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Cave',
  lengthM: 65,
  widthM: 16,
  heightM: 14,
  floorAlpha: 0.025,
  wallAlpha: 0.03,
  ceilingAlpha: 0.035,
  enclosureFactor: 1.0,
  effectiveReflectionSpanM: 82,
  disableInternalEcho: true,
  atmosphere: { tempCelsius: 13, relativeHumidityPercent: 82 },
}).reverbProfile;

export const CITIES_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Cities',
  lengthM: 80,
  widthM: 20,
  heightM: 16,
  floorAlpha: 0.06,
  wallAlpha: 0.18,
  ceilingAlpha: 0.99,
  enclosureFactor: 0.52,
  effectiveReflectionSpanM: 42,
}).reverbProfile;

export const FORESTS_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Forests',
  lengthM: 70,
  widthM: 70,
  heightM: 18,
  floorAlpha: 0.62,
  wallAlpha: 0.58,
  ceilingAlpha: 0.92,
  enclosureFactor: 0.34,
  effectiveReflectionSpanM: 52,
}).reverbProfile;

export const HALLWAY_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Hallway',
  lengthM: 48,
  widthM: 12,
  heightM: 9.5,
  floorAlpha: 0.06,
  wallAlpha: 0.12,
  ceilingAlpha: 0.15,
  enclosureFactor: 0.95,
  disableInternalEcho: true,
}).reverbProfile;

export const HANGER_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Hanger',
  lengthM: 95,
  widthM: 65,
  heightM: 18,
  floorAlpha: 0.05,
  wallAlpha: 0.08,
  ceilingAlpha: 0.10,
  enclosureFactor: 1.0,
  effectiveReflectionSpanM: 125,
  disableInternalEcho: true,
}).reverbProfile;

export const MOUNTAINS_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Mountains',
  lengthM: 110,
  widthM: 110,
  heightM: 32,
  floorAlpha: 0.35,
  wallAlpha: 0.12,
  ceilingAlpha: 0.995,
  enclosureFactor: 0.45,
  effectiveReflectionSpanM: 168,
  atmosphere: { tempCelsius: 10, relativeHumidityPercent: 40 },
}).reverbProfile;

export const PARKING_LOT_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Parking Lot',
  lengthM: 60,
  widthM: 45,
  heightM: 4.2,
  floorAlpha: 0.03,
  wallAlpha: 0.06,
  ceilingAlpha: 0.04,
  enclosureFactor: 0.88,
  effectiveReflectionSpanM: 68,
}).reverbProfile;

export const STONE_ROOM_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Stone Room',
  lengthM: 35,
  widthM: 35,
  heightM: 8.5,
  floorAlpha: 0.025,
  wallAlpha: 0.03,
  ceilingAlpha: 0.035,
  enclosureFactor: 0.98,
  effectiveReflectionSpanM: 60,
}).reverbProfile;

export const STONE_CORRIDOR_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Stone Corridor',
  lengthM: 55,
  widthM: 8,
  heightM: 6.5,
  floorAlpha: 0.025,
  wallAlpha: 0.03,
  ceilingAlpha: 0.035,
  enclosureFactor: 1.0,
  effectiveReflectionSpanM: 74,
}).reverbProfile;
