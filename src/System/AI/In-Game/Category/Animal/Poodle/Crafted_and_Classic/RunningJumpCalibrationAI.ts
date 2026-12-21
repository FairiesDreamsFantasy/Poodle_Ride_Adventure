/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Animal/Poodle/Crafted_and_Classic/RunningJumpCalibrationAI.ts
 *
 * Scientific Tomb Raider 2–Inspired Gallop Run-Up & Jump Calibration AI for
 * Crafted and Classic Poodles (including all future crafted poodles).
 *
 * KEY SCIENTIFIC GUARANTEES:
 * 1. Running Jump ONLY triggers in 'Gallop' after achieving the mathematically derived
 *    run-up stride count & distance:
 *      N_req = max(2, round(runUpWindowMs / gallopIntervalMs))
 *      D_req = N_req * baseGallopStrideFeet
 *    - 400ms poodles (Abigay, Anninne-Amelia, Dymond, Classic White): 3 gallops (48 ft)
 *    - 300ms poodle (Abigail Marigold Kenyatta): 4 gallops (64 ft)
 *    - Any future gallop rhythm T_g: scales automatically with zero hardcoding.
 * 2. Canter, Trot, Walk, Slow Walk, and Very Slow Walk NEVER trigger Running Jump;
 *    pressing Space while moving forward performs a scientifically calibrated Standard Forward Jump.
 * 3. Short-burst Gallop (below N_req / D_req) uses the calibrated Standard Forward Jump system
 *    scaled smoothly by accumulated gallop momentum (never an instant 35ft leap).
 * 4. Always resolves forward jump translation when moving forward, and standing vertical jump
 *    when stationary.
 * 5. Strictly excludes Olga-Olivia, Chloe, and Priscilla (returns null).
 */

import type { MovementMode } from '@/src/System/Engine/Core/Types/Movement';
import {
  CraftedPoodleKinematicsProfile,
  resolveCraftedClassicKinematics,
} from './Templates';
import {
  getCalibratedForwardStepFeet,
  getGaitKinematicsSpec,
  resolveEffectiveGait,
} from './GaitKinematicsAI';

export interface GallopRunUpState {
  consecutiveGallopStrides: number;
  gallopRunUpDistanceFeet: number;
  lastForwardGallopTimeMs: number;
}

export interface GallopRunUpRequirement {
  requiredGallopStrides: number;
  requiredRunUpFeet: number;
  decayWindowMs: number;
}

export type CalibratedJumpKind =
  | 'STANDING_JUMP'
  | 'STANDARD_FORWARD_JUMP'
  | 'RUNNING_JUMP';

export interface CalibratedPoodleJumpDecision {
  kind: CalibratedJumpKind;
  isRunningJump: boolean;
  soundMode: 'RUNNING_JUMP' | 'STANDARD_JUMP';
  forwardDistanceFeet: number;
  durationMs: number;
  effectiveGait: MovementMode;
  requiredGallopStrides: number;
  requiredRunUpFeet: number;
  achievedGallopStrides: number;
  achievedRunUpFeet: number;
  momentumRatio: number;
  gallopIntervalMs: number;
}

export const INITIAL_GALLOP_RUN_UP_STATE: GallopRunUpState = {
  consecutiveGallopStrides: 0,
  gallopRunUpDistanceFeet: 0,
  lastForwardGallopTimeMs: 0,
};

/**
 * Pure rhythm-agnostic mathematical derivation of gallop run-up thresholds.
 * Works for 400ms, 300ms, or any future gallop rhythm T_g.
 */
export function computeRequiredGallopRunUp(
  profile: CraftedPoodleKinematicsProfile
): GallopRunUpRequirement {
  const requiredGallopStrides = Math.max(
    2,
    Math.round(profile.runUpWindowMs / profile.gallopIntervalMs)
  );
  const requiredRunUpFeet = requiredGallopStrides * profile.baseGallopStrideFeet;
  // Allow slight human/frame jitter (~1.95 gallop beats) before momentum decays
  const decayWindowMs = Math.max(Math.round(profile.gallopIntervalMs * 1.95), 650);

  return {
    requiredGallopStrides,
    requiredRunUpFeet,
    decayWindowMs,
  };
}

export function resetGallopRunUpState(): GallopRunUpState {
  return {
    consecutiveGallopStrides: 0,
    gallopRunUpDistanceFeet: 0,
    lastForwardGallopTimeMs: 0,
  };
}

export interface AdvanceGallopRunUpParams {
  current: GallopRunUpState;
  animalName: string;
  movementMode: MovementMode;
  area?: string;
  level?: string;
  forwardDistanceDeltaFeet: number;
  stridesCompleted: number;
  nowMs: number;
  isForwardIntent: boolean;
  isBlocked?: boolean;
  isReverse?: boolean;
  isStrafing?: boolean;
}

/**
 * Advances or decays the active poodle's uninterrupted forward gallop run-up state.
 */
export function advanceGallopRunUpState(
  params: AdvanceGallopRunUpParams
): GallopRunUpState {
  const {
    current,
    animalName,
    movementMode,
    area,
    level,
    forwardDistanceDeltaFeet,
    stridesCompleted,
    nowMs,
    isForwardIntent,
    isBlocked = false,
    isReverse = false,
    isStrafing = false,
  } = params;

  const profile = resolveCraftedClassicKinematics(animalName);
  if (!profile) {
    return resetGallopRunUpState();
  }

  const effectiveMode = resolveEffectiveGait(movementMode, area, level, animalName);
  const spec = getGaitKinematicsSpec(effectiveMode);

  if (!spec.runningJumpEligible || !isForwardIntent || isBlocked || isReverse || isStrafing) {
    return resetGallopRunUpState();
  }

  const requirement = computeRequiredGallopRunUp(profile);
  const isStale =
    current.lastForwardGallopTimeMs > 0 &&
    nowMs - current.lastForwardGallopTimeMs > requirement.decayWindowMs;

  const baseStrides = isStale ? 0 : current.consecutiveGallopStrides;
  const baseDistance = isStale ? 0 : current.gallopRunUpDistanceFeet;

  const addedDistance = Math.max(0, forwardDistanceDeltaFeet);
  const addedStrides = Math.max(0, stridesCompleted);

  if (addedDistance <= 0 && addedStrides <= 0) {
    return {
      consecutiveGallopStrides: baseStrides,
      gallopRunUpDistanceFeet: baseDistance,
      lastForwardGallopTimeMs: isStale ? 0 : current.lastForwardGallopTimeMs,
    };
  }

  // Cap stored counters slightly above threshold so numbers stay bounded & clean
  const maxTrackStrides = requirement.requiredGallopStrides + 6;
  const maxTrackFeet = requirement.requiredRunUpFeet + profile.baseGallopStrideFeet * 6;

  return {
    consecutiveGallopStrides: Math.min(maxTrackStrides, baseStrides + addedStrides),
    gallopRunUpDistanceFeet: Math.min(maxTrackFeet, baseDistance + addedDistance),
    lastForwardGallopTimeMs: nowMs,
  };
}

export interface EvaluateCalibratedJumpParams {
  animalName: string;
  movementMode: MovementMode;
  area?: string;
  level?: string;
  isForwardIntent: boolean;
  isShift?: boolean;
  runUp: GallopRunUpState;
  nowMs: number;
}

/**
 * Scientifically validates and calibrates jump type, forward distance, and airtime
 * for Crafted and Classic poodles. Returns null for Babylonian characters so they remain
 * on their completely separate pipelines.
 */
export function evaluateCalibratedPoodleJump(
  params: EvaluateCalibratedJumpParams
): CalibratedPoodleJumpDecision | null {
  const {
    animalName,
    movementMode,
    area,
    level,
    isForwardIntent,
    isShift = false,
    runUp,
    nowMs,
  } = params;

  const profile = resolveCraftedClassicKinematics(animalName);
  if (!profile) {
    return null;
  }

  const effectiveGait = resolveEffectiveGait(movementMode, area, level, animalName);
  const spec = getGaitKinematicsSpec(effectiveGait);
  const requirement = computeRequiredGallopRunUp(profile);

  const isRunUpFresh =
    runUp.lastForwardGallopTimeMs > 0 &&
    nowMs - runUp.lastForwardGallopTimeMs <= requirement.decayWindowMs;

  const achievedGallopStrides =
    spec.runningJumpEligible && isRunUpFresh ? runUp.consecutiveGallopStrides : 0;
  const achievedRunUpFeet =
    spec.runningJumpEligible && isRunUpFresh ? runUp.gallopRunUpDistanceFeet : 0;

  const rawMomentumRatio =
    requirement.requiredRunUpFeet > 0
      ? Math.min(1, achievedRunUpFeet / requirement.requiredRunUpFeet)
      : 0;

  // 1. Stationary vertical jump (not pressing forward and not cruising)
  if (!isForwardIntent) {
    return {
      kind: 'STANDING_JUMP',
      isRunningJump: false,
      soundMode: 'STANDARD_JUMP',
      forwardDistanceFeet: 0,
      durationMs: profile.standardJumpDurationMs,
      effectiveGait,
      requiredGallopStrides: requirement.requiredGallopStrides,
      requiredRunUpFeet: requirement.requiredRunUpFeet,
      achievedGallopStrides,
      achievedRunUpFeet,
      momentumRatio: 0,
      gallopIntervalMs: profile.gallopIntervalMs,
    };
  }

  // 2. Validated Scientific Running Jump (Gallop ONLY + full Tomb Raider 2–style run-up)
  const hasSufficientStrides = achievedGallopStrides >= requirement.requiredGallopStrides;
  const hasSufficientDistance = achievedRunUpFeet >= requirement.requiredRunUpFeet * 0.92;

  if (spec.runningJumpEligible && hasSufficientStrides && hasSufficientDistance) {
    const strideScale = profile.baseGallopStrideFeet / 16;
    const calibratedRunningDistance = Math.round(
      profile.runningJumpBaseDistanceFeet * strideScale
    );
    return {
      kind: 'RUNNING_JUMP',
      isRunningJump: true,
      soundMode: 'RUNNING_JUMP',
      forwardDistanceFeet: calibratedRunningDistance,
      durationMs: profile.runningJumpDurationMs,
      effectiveGait,
      requiredGallopStrides: requirement.requiredGallopStrides,
      requiredRunUpFeet: requirement.requiredRunUpFeet,
      achievedGallopStrides,
      achievedRunUpFeet,
      momentumRatio: 1,
      gallopIntervalMs: profile.gallopIntervalMs,
    };
  }

  // 3. Scientifically Calibrated Standard Forward Jump
  //    - Short-burst Gallop (< required run-up) scales smoothly with partial gallop momentum.
  //    - Canter, Trot, Walk, Slow Walk, Very Slow Walk scale mathematically from gait stride physics
  //      and NEVER trigger Running Jump.
  const gaitStepFeet = getCalibratedForwardStepFeet(effectiveGait, animalName, isShift);
  let forwardDistanceFeet: number;

  if (spec.runningJumpEligible) {
    // Short burst in Gallop: calibrated forward standard jump strictly below full running jump
    const clampedMomentum = Math.max(0.2, Math.min(0.85, rawMomentumRatio));
    const maxShortBurstFeet = Math.round(profile.runningJumpBaseDistanceFeet * 0.62);
    forwardDistanceFeet = Math.max(
      10,
      Math.min(maxShortBurstFeet, Math.round(gaitStepFeet * (0.65 + 0.65 * clampedMomentum)))
    );
  } else {
    // Canter, Trot, Walk, Slow Walk, Very Slow Walk: proportional forward standard jump
    forwardDistanceFeet = Math.max(
      1,
      Math.round(gaitStepFeet * spec.standardForwardJumpMultiplier)
    );
  }

  const durationRatio = Math.min(
    1,
    forwardDistanceFeet / Math.max(1, profile.runningJumpBaseDistanceFeet)
  );
  const durationMs = Math.round(profile.standardJumpDurationMs + durationRatio * 140);

  return {
    kind: 'STANDARD_FORWARD_JUMP',
    isRunningJump: false,
    soundMode: 'STANDARD_JUMP',
    forwardDistanceFeet,
    durationMs,
    effectiveGait,
    requiredGallopStrides: requirement.requiredGallopStrides,
    requiredRunUpFeet: requirement.requiredRunUpFeet,
    achievedGallopStrides,
    achievedRunUpFeet,
    momentumRatio: spec.runningJumpEligible ? rawMomentumRatio : 0,
    gallopIntervalMs: profile.gallopIntervalMs,
  };
}
