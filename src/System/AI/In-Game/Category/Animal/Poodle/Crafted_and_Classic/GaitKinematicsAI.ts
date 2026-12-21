/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Animal/Poodle/Crafted_and_Classic/GaitKinematicsAI.ts
 *
 * Single-Source Scientific Gait Physics Table for Crafted and Classic Poodles.
 * Eliminates duplicated step-size switches and hardcoded 400ms cooldown assumptions across
 * Movement.ts, MovementLoop.ts, MovementDispatcher.ts, InputHandler, and useGameLoop.ts.
 */

import type { MovementMode } from '@/src/System/Engine/Core/Types/Movement';
import {
  CraftedPoodleKinematicsProfile,
  resolveCraftedClassicKinematics,
} from './Templates';

export interface GaitKinematicsSpec {
  readonly mode: MovementMode;
  /** Fraction of the poodle's base gallop stride covered per forward step (Gallop = 1.0). */
  readonly forwardStrideRatio: number;
  /** Fraction of the poodle's base gallop stride covered per reverse step. */
  readonly reverseStrideRatio: number;
  /** Continuous movement peak speed (units/sec). */
  readonly maxSpeed: number;
  /** Continuous movement acceleration (units/sec^2). */
  readonly accel: number;
  /** Cadence period multiplier relative to gallopIntervalMs (slower gaits breathe slightly wider). */
  readonly cooldownMultiplier: number;
  /** Forward displacement multiplier for scientifically calibrated Standard Forward Jump. */
  readonly standardForwardJumpMultiplier: number;
  /** Only Gallop can accumulate momentum toward a validated Running Jump. */
  readonly runningJumpEligible: boolean;
}

export const CRAFTED_GAIT_ORDER: readonly MovementMode[] = [
  'Very Slow Walk',
  'Slow Walk',
  'Walk',
  'Trot',
  'Canter',
  'Gallop',
] as const;

export const CEDELLA_CYCLE_ORDER: readonly MovementMode[] = [
  'Gallop',
  'Canter',
  'Trot',
  'Walk',
  'Slow Walk',
  'Very Slow Walk',
] as const;

export const GAIT_KINEMATICS_TABLE: Readonly<Record<MovementMode, GaitKinematicsSpec>> = {
  'Very Slow Walk': {
    mode: 'Very Slow Walk',
    forwardStrideRatio: 1 / 16,
    reverseStrideRatio: 1 / 16,
    maxSpeed: 25,
    accel: 12.5,
    cooldownMultiplier: 1.25,
    standardForwardJumpMultiplier: 1.0, // ~1 ft gentle forward hop
    runningJumpEligible: false,
  },
  'Slow Walk': {
    mode: 'Slow Walk',
    forwardStrideRatio: 2 / 16,
    reverseStrideRatio: 2 / 16,
    maxSpeed: 50,
    accel: 25,
    cooldownMultiplier: 1.15,
    standardForwardJumpMultiplier: 1.0, // ~2 ft forward hop
    runningJumpEligible: false,
  },
  Walk: {
    mode: 'Walk',
    forwardStrideRatio: 4 / 16,
    reverseStrideRatio: 4 / 16,
    maxSpeed: 100,
    accel: 50,
    cooldownMultiplier: 1.05,
    standardForwardJumpMultiplier: 1.1, // ~4.4 -> 4 ft forward hop
    runningJumpEligible: false,
  },
  Trot: {
    mode: 'Trot',
    forwardStrideRatio: 8 / 16,
    reverseStrideRatio: 6 / 16,
    maxSpeed: 250,
    accel: 125,
    cooldownMultiplier: 1.0,
    standardForwardJumpMultiplier: 1.125, // ~9 ft forward hop
    runningJumpEligible: false,
  },
  Canter: {
    mode: 'Canter',
    forwardStrideRatio: 12 / 16,
    reverseStrideRatio: 8 / 16,
    maxSpeed: 450,
    accel: 225,
    cooldownMultiplier: 1.0,
    standardForwardJumpMultiplier: 1.17, // ~14 ft forward hop (never running jump)
    runningJumpEligible: false,
  },
  Gallop: {
    mode: 'Gallop',
    forwardStrideRatio: 1.0,
    reverseStrideRatio: 10 / 16,
    maxSpeed: 600,
    accel: 300,
    cooldownMultiplier: 1.0,
    standardForwardJumpMultiplier: 1.0, // Short-burst Gallop uses calibrated momentum hop
    runningJumpEligible: true,
  },
};

export function getGaitKinematicsSpec(mode: MovementMode | string): GaitKinematicsSpec {
  if (mode in GAIT_KINEMATICS_TABLE) {
    return GAIT_KINEMATICS_TABLE[mode as MovementMode];
  }
  return GAIT_KINEMATICS_TABLE.Walk;
}

/**
 * Resolves the true active gait respecting indoor speed caps (MeditationHallLibrary,
 * NarrowDressageGym Sky) and Classic White Poodle's Gallop lock.
 */
export function resolveEffectiveGait(
  requestedMode: MovementMode,
  area?: string,
  level?: string,
  animalName?: string
): MovementMode {
  const profile = resolveCraftedClassicKinematics(animalName);
  let effectiveMode: MovementMode = profile?.lockedGait ?? requestedMode;

  if (area === 'MeditationHallLibrary') {
    if (effectiveMode === 'Gallop' || effectiveMode === 'Canter' || effectiveMode === 'Trot') {
      effectiveMode = 'Walk';
    }
  } else if (area === 'NarrowDressageGym' && level === 'Sky') {
    if (effectiveMode === 'Gallop' || effectiveMode === 'Canter' || effectiveMode === 'Trot') {
      effectiveMode = 'Walk';
    }
  }

  return effectiveMode;
}

/**
 * Computes exact calibrated forward step distance (feet) for a Crafted or Classic poodle.
 * Adapts automatically if any future crafted poodle registers a custom baseGallopStrideFeet.
 */
export function getCalibratedForwardStepFeet(
  mode: MovementMode | string,
  animalName?: string,
  isShift: boolean = false
): number {
  const profile = resolveCraftedClassicKinematics(animalName);
  const spec = getGaitKinematicsSpec(mode);
  const baseGallopStride = profile?.baseGallopStrideFeet ?? 16;
  const baseStep = baseGallopStride * spec.forwardStrideRatio;
  if (isShift && baseStep < baseGallopStride) {
    return baseStep * 1.5;
  }
  return baseStep;
}

/**
 * Computes exact calibrated reverse step distance (feet) for a Crafted or Classic poodle.
 */
export function getCalibratedReverseStepFeet(
  mode: MovementMode | string,
  animalName?: string
): number {
  const profile = resolveCraftedClassicKinematics(animalName);
  const spec = getGaitKinematicsSpec(mode);
  const baseGallopStride = profile?.baseGallopStrideFeet ?? 16;
  return baseGallopStride * spec.reverseStrideRatio;
}

/**
 * Computes calibrated continuous movement limits (maxSpeed & accel) for Crafted and Classic poodles.
 * Scales smoothly with any future poodle's gallop rhythm cadence (e.g., 300ms vs 400ms).
 */
export function getCalibratedContinuousSpeedProfile(
  requestedMode: MovementMode,
  animalName?: string,
  area?: string,
  level?: string,
  isShift: boolean = false
): {
  effectiveMode: MovementMode;
  maxSpeed: number;
  accel: number;
  stepFeet: number;
  profile: CraftedPoodleKinematicsProfile | null;
} {
  const profile = resolveCraftedClassicKinematics(animalName);
  const effectiveMode = resolveEffectiveGait(requestedMode, area, level, animalName);
  const spec = getGaitKinematicsSpec(effectiveMode);

  let maxSpeed = spec.maxSpeed;
  let accel = spec.accel;

  if (isShift) {
    maxSpeed *= 1.5;
    accel *= 1.5;
  }

  return {
    effectiveMode,
    maxSpeed,
    accel,
    stepFeet: getCalibratedForwardStepFeet(effectiveMode, animalName, isShift),
    profile,
  };
}

/**
 * Dynamically derives the discrete movement cadence cooldown (ms) from the active poodle's
 * authentic gallopIntervalMs (400ms, 300ms, or any future cadence) and cruise targetSpeed.
 * Never hardcodes 400ms for Crafted/Classic poodles.
 */
export function getCalibratedMovementCooldownMs(
  animalName: string | undefined,
  mode: MovementMode | string,
  targetSpeed: number,
  fallbackCooldownMs: number
): number {
  const profile = resolveCraftedClassicKinematics(animalName);
  if (!profile) {
    // Non-crafted / Babylonian mounts keep their own independent baseline timing
    if (targetSpeed > 0) {
      return Math.max(50, fallbackCooldownMs - (targetSpeed / 300) * 200);
    }
    if (targetSpeed < 0) {
      return Math.min(500, fallbackCooldownMs + (Math.abs(targetSpeed) / 150) * 250);
    }
    return fallbackCooldownMs;
  }

  const spec = getGaitKinematicsSpec(mode);
  const baseInterval = Math.round(profile.gallopIntervalMs * spec.cooldownMultiplier);

  if (targetSpeed > 0) {
    // Smooth cruise compression relative to the poodle's native cadence
    const compressionRatio = Math.min(0.45, (targetSpeed / 100) * 0.3);
    return Math.max(120, Math.round(baseInterval * (1 - compressionRatio)));
  }
  if (targetSpeed < 0) {
    return Math.min(600, Math.round(baseInterval + (Math.abs(targetSpeed) / 150) * 200));
  }
  return baseInterval;
}
