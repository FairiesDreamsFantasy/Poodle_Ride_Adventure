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

  // Effective acoustic coupling footprint with gentle logarithmic scaling for vast arenas
  // so 200ft rooms, 2000ft halls, and 8000ft wings remain acoustically distinct instead of saturating.
  const effL = L <= 60 ? L : 60 + 28 * Math.log1p((L - 60) / 45);
  const effW = W <= 60 ? W : 60 + 28 * Math.log1p((W - 60) / 45);
  const effH = Math.min(H, 34);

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

  // Smooth hyperbolic compression prevents vast halls from pinning identically at the ceiling
  const isOpenAir = enclosure > 0.001 && enclosure < 0.75;
  const horizontalReflectivity = Math.max(0.05, 1.0 - (0.65 * wallA + 0.35 * floorA));
  const openAirSpanM = cavity.effectiveReflectionSpanM ?? Math.max(18, Math.min(90, meanFreePathM * 2.2));
  // Open-air reflections escape upward into the open sky; returning energy scales with solid-angle capture (enclosure^2)
  const solidAngleCapture = enclosure * enclosure;
  const openAirRt60 = (openAirSpanM / cAir) * (1.1 + 3.4 * horizontalReflectivity * solidAngleCapture);

  const scaledRawRt60 = isOpenAir
    ? Math.max(rawRt60 * solidAngleCapture, openAirRt60)
    : rawRt60 * (0.28 + 0.72 * enclosure);
  const softRt60 = 5.4 * (scaledRawRt60 / (scaledRawRt60 + 2.8));
  const rt60Seconds =
    enclosure <= 0.001
      ? 0.08
      : Number(AcousticStabilizer.clampFinite(softRt60, 0.14, 5.2, 0.6).toFixed(3));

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
        disableInternalEcho: cavity.disableInternalEcho ?? true,
      },
    };
  }

  // Primary reverberation comb delay derived from mean free path (or open-air reflection span) / c_air
  const reflectionPathM = cavity.effectiveReflectionSpanM
    ? AcousticStabilizer.clampFinite(cavity.effectiveReflectionSpanM, 8, 200, meanFreePathM * 3.1)
    : meanFreePathM * 3.1;
  const delayTime = Number(
    AcousticStabilizer.clampFinite(reflectionPathM / cAir, 0.052, 0.55, 0.12).toFixed(4)
  );

  // Schroeder-Eyring feedback law:
  // - Open air loses energy into the open upper hemisphere proportional to solid-angle capture (enclosure^2).
  // - Enclosed spaces sustain energy monotonically with Eyring RT60, boundary reflectivity (1 - alpha_bar),
  //   air transmission exp(-m * d), and Schroeder comb decay 10^(-k * tau / RT60) — with zero backward
  //   meanFreePathM penalty that previously inverted large halls below outdoor streets.
  const airBounceFactor = Math.exp(-airAttenuationNeperPerM * reflectionPathM);
  let rawFeedback: number;
  if (isOpenAir) {
    rawFeedback = 0.055 + 0.62 * horizontalReflectivity * airBounceFactor * solidAngleCapture;
  } else {
    const boundaryRetention = Math.pow(Math.max(0.05, 1.0 - meanAbsorptionAlpha), 1.45);
    const rtSustenance = rt60Seconds / (rt60Seconds + 1.25);
    const schroeder = Math.pow(10, (-0.52 * delayTime) / Math.max(0.35, rt60Seconds));
    rawFeedback = 0.66 * enclosure * boundaryRetention * rtSustenance * schroeder * airBounceFactor;
  }
  const feedback = Number(
    AcousticStabilizer.clampFinite(rawFeedback, 0.09, 0.56, 0.25).toFixed(3)
  );

  // Room Constant R = S * alpha / (1 - alpha) and Critical Distance d_c = 0.057 * sqrt(V / RT60)
  const roomConstant = (surfaceAreaM2 * meanAbsorptionAlpha) / Math.max(0.02, 1.0 - meanAbsorptionAlpha);
  const criticalDistanceM = Number(
    AcousticStabilizer.clampFinite(0.057 * Math.sqrt(volumeM3 / Math.max(0.1, rt60Seconds)), 0.5, 80, 4.0).toFixed(2)
  );

  // Reverberant wetness scales monotonically with diffuse reflectance and reverberant field buildup
  // (preventing huge vaulted halls with large Room Constant R from losing wet presence relative to small rooms).
  let rawGain: number;
  if (isOpenAir) {
    rawGain = 0.08 + 0.48 * enclosure * (0.35 + 0.65 * horizontalReflectivity);
  } else {
    const diffuseReflectance = Math.pow(Math.max(0.05, 1.0 - meanAbsorptionAlpha), 1.45);
    const reverberantBuildup = rt60Seconds / (rt60Seconds + 0.95);
    // Subtle room-constant coupling adds intimate presence in tighter stone corridors without inverting halls
    const listenerDistM = 2.5;
    const directEnergy = 1.0 / (4.0 * Math.PI * listenerDistM * listenerDistM);
    const diffuseEnergy = 4.0 / Math.max(1.0, roomConstant);
    const intimateCoupling = Math.sqrt(diffuseEnergy / (directEnergy + diffuseEnergy));
    rawGain =
      enclosure *
      (0.12 + 0.50 * diffuseReflectance * reverberantBuildup + 0.07 * intimateCoupling * diffuseReflectance);
  }
  const gain = Number(
    AcousticStabilizer.clampFinite(rawGain, 0.11, 0.60, 0.28).toFixed(3)
  );

  // High-frequency damping cutoff derived from ISO 9613-1 air absorption, atmospheric humidity,
  // boundary surface HF absorption, and cumulative enclosed-cavity scattering warmth.
  const rh = AcousticStabilizer.clampFinite(cavity.atmosphere?.relativeHumidityPercent ?? 50.0, 10, 95, 50);
  const tempC = AcousticStabilizer.clampFinite(cavity.atmosphere?.tempCelsius ?? 20.0, -10, 45, 20);
  const multiBouncePathM = Math.max(12, reflectionPathM * (2.4 + 2.0 * feedback));
  const airAtten = WavePropagationPhysics.computeMultiBandAttenuation(
    multiBouncePathM,
    cavity.atmosphere
  );
  const airNormalized = AcousticStabilizer.clampFinite(airAtten.lowPassCutoffHz / 20000, 0.35, 1.0, 0.85);
  const humidityFactor = AcousticStabilizer.clampFinite(1.18 - 0.0052 * rh + 0.004 * (tempC - 15), 0.62, 1.15, 0.94);

  let rawFilterFreq: number;
  if (isOpenAir) {
    // Open-air reflections stay crisp on hard brick/alpine rock (~1500-2000 Hz) and warm through foliage (~1200 Hz)
    const crispness = 0.48 + 0.66 * horizontalReflectivity;
    rawFilterFreq = 1920 * crispness * airNormalized * humidityFactor;
  } else {
    // Enclosed rooms: porous wood/plaster & damp subterranean rock damp HF more than dry concrete/metal vaults
    const wallBright = AcousticStabilizer.clampFinite(1.0 - 0.85 * wallA, 0.35, 1.0, 0.8);
    // Low-ceiling wide decks (e.g., concrete parking deck) exhibit crisp early flutter slap;
    // tall/deep subterranean stone caves exhibit deep warm HF roll-off over dense multi-bounce tails.
    const aspectCrispness = AcousticStabilizer.clampFinite(Math.sqrt(Math.max(0.25, meanFreePathM / Math.max(3.5, effH))), 0.62, 1.45, 0.95);
    const tailWarmth = AcousticStabilizer.clampFinite(1.0 - 0.32 * Math.min(1, (rt60Seconds * (rh / 50)) / 5.2), 0.56, 0.98, 0.82);
    rawFilterFreq = 1650 * wallBright * aspectCrispness * tailWarmth * airNormalized * humidityFactor;
  }

  const filterFreq = Math.round(
    AcousticStabilizer.clampFinite(rawFilterFreq, 780, 2100, 1200)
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
      disableInternalEcho: cavity.disableInternalEcho ?? true,
    },
  };
}

// Canonical environmental reverb profiles — ALL computed dynamically from physical cavity geometry
// (zero hardcoded delayTime / gain / feedback / filterFreq literals).
// All canonical profiles suppress synthetic post-bark echoes (disableInternalEcho: true) so
// scientific reverberation profiles govern acoustic space cleanly without double-echo artifacts.

export const GENERIC_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Generic',
  lengthM: 22,
  widthM: 16,
  heightM: 6.0,
  floorAlpha: 0.16,
  wallAlpha: 0.25,
  ceilingAlpha: 0.28,
  enclosureFactor: 0.85,
  effectiveReflectionSpanM: 35,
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
  disableInternalEcho: true,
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
  disableInternalEcho: true,
}).reverbProfile;

export const CAVE_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Cave',
  lengthM: 65,
  widthM: 16,
  heightM: 14,
  floorAlpha: 0.02,
  wallAlpha: 0.025,
  ceilingAlpha: 0.03,
  enclosureFactor: 1.0,
  effectiveReflectionSpanM: 86,
  disableInternalEcho: true,
  atmosphere: { tempCelsius: 12, relativeHumidityPercent: 86 },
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
  disableInternalEcho: true,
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
  disableInternalEcho: true,
}).reverbProfile;

export const HALLWAY_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Hallway',
  lengthM: 48,
  widthM: 12,
  heightM: 9.5,
  floorAlpha: 0.08,
  wallAlpha: 0.13,
  ceilingAlpha: 0.16,
  enclosureFactor: 0.95,
  effectiveReflectionSpanM: 52,
  disableInternalEcho: true,
}).reverbProfile;

export const HANGER_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Hanger',
  lengthM: 95,
  widthM: 65,
  heightM: 18,
  floorAlpha: 0.05,
  wallAlpha: 0.07,
  ceilingAlpha: 0.09,
  enclosureFactor: 1.0,
  effectiveReflectionSpanM: 136,
  disableInternalEcho: true,
  atmosphere: { tempCelsius: 19, relativeHumidityPercent: 45 },
}).reverbProfile;

export const MOUNTAINS_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Mountains',
  lengthM: 110,
  widthM: 110,
  heightM: 32,
  floorAlpha: 0.35,
  wallAlpha: 0.12,
  ceilingAlpha: 0.995,
  enclosureFactor: 0.53,
  effectiveReflectionSpanM: 170,
  disableInternalEcho: true,
  atmosphere: { tempCelsius: 10, relativeHumidityPercent: 38 },
}).reverbProfile;

export const PARKING_LOT_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Parking Lot',
  lengthM: 60,
  widthM: 45,
  heightM: 4.2,
  floorAlpha: 0.035,
  wallAlpha: 0.06,
  ceilingAlpha: 0.045,
  enclosureFactor: 0.90,
  effectiveReflectionSpanM: 68,
  disableInternalEcho: true,
  atmosphere: { tempCelsius: 21, relativeHumidityPercent: 40 },
}).reverbProfile;

export const STONE_ROOM_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Stone Room',
  lengthM: 35,
  widthM: 35,
  heightM: 8.5,
  floorAlpha: 0.04,
  wallAlpha: 0.06,
  ceilingAlpha: 0.06,
  enclosureFactor: 0.96,
  effectiveReflectionSpanM: 62,
  disableInternalEcho: true,
  atmosphere: { tempCelsius: 15, relativeHumidityPercent: 72 },
}).reverbProfile;

export const STONE_CORRIDOR_REVERB: ReverbProfile = deriveReverbProfileFromPhysics({
  name: 'Stone Corridor',
  lengthM: 55,
  widthM: 8,
  heightM: 6.5,
  floorAlpha: 0.03,
  wallAlpha: 0.04,
  ceilingAlpha: 0.045,
  enclosureFactor: 1.0,
  effectiveReflectionSpanM: 75,
  disableInternalEcho: true,
  atmosphere: { tempCelsius: 15, relativeHumidityPercent: 68 },
}).reverbProfile;
