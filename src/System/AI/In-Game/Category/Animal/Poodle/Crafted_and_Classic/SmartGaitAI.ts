/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Animal/Poodle/Crafted_and_Classic/SmartGaitAI.ts
 *
 * Scientific Gait Control AI:
 * 1. Cedella Adjustable Gait Controller (exclusive to Cedella keyboard layout).
 * 2. Arden Denis "Smart Gait" Controller (exclusive to Arden Denis cruise control).
 *
 * STRICT ISOLATION:
 * - Only applies to Crafted poodles (and future Crafted poodles registered via Templates/).
 * - Classic White Poodle stays locked to 'Gallop'.
 * - Olga-Olivia, Chloe Joseph Gray-Michaels, and Priscilla are strictly excluded.
 */

import type { MovementMode } from '@/src/System/Engine/Core/Types/Movement';
import { resolveCraftedClassicKinematics } from './Templates';
import { CEDELLA_CYCLE_ORDER, resolveEffectiveGait } from './GaitKinematicsAI';

export interface SmartGaitBand {
  readonly mode: MovementMode;
  readonly minSpeed: number;
  readonly maxSpeed: number;
}

/**
 * Calibrated Cruise-Control Speed Bands (targetSpeed 1..100) for Arden Denis Smart Gait.
 * Seamless progression across all 6 crafted gaits.
 */
export const ARDEN_DENIS_SMART_GAIT_BANDS: readonly SmartGaitBand[] = [
  { mode: 'Very Slow Walk', minSpeed: 1, maxSpeed: 17 },
  { mode: 'Slow Walk', minSpeed: 18, maxSpeed: 32 },
  { mode: 'Walk', minSpeed: 33, maxSpeed: 52 },
  { mode: 'Trot', minSpeed: 53, maxSpeed: 72 },
  { mode: 'Canter', minSpeed: 73, maxSpeed: 87 },
  { mode: 'Gallop', minSpeed: 88, maxSpeed: 100 },
] as const;

const SMART_GAIT_HYSTERESIS_MARGIN = 1;

export interface SmartGaitDecision {
  applied: boolean;
  nextMode: MovementMode;
  changed: boolean;
  resetGallopRunUp: boolean;
  announcement?: string;
}

/**
 * Arden Denis Exclusive "Smart Gait" Resolver (triggered when cruise control targetSpeed changes).
 * Uses hysteresis bands to prevent gait chatter and enforces quiet-area speed caps cleanly.
 */
export function resolveArdenDenisSmartGait(params: {
  currentMode: MovementMode;
  targetSpeed: number;
  animalName: string;
  area?: string;
  level?: string;
}): SmartGaitDecision {
  const { currentMode, targetSpeed, animalName, area, level } = params;
  const profile = resolveCraftedClassicKinematics(animalName);

  // Exclude Babylonian characters and Gallop-locked Classic White Poodle
  if (!profile || !profile.allowsSmartGait) {
    return {
      applied: false,
      nextMode: profile?.lockedGait ?? currentMode,
      changed: false,
      resetGallopRunUp: false,
    };
  }

  // Cruise stopped (targetSpeed === 0): preserve current gait cleanly, reset gallop momentum
  if (targetSpeed <= 0) {
    return {
      applied: true,
      nextMode: currentMode,
      changed: false,
      resetGallopRunUp: true,
    };
  }

  // Check hysteresis window of current band first to prevent rapid oscillation
  const currentBand = ARDEN_DENIS_SMART_GAIT_BANDS.find((b) => b.mode === currentMode);
  let targetBand = ARDEN_DENIS_SMART_GAIT_BANDS.find(
    (b) => targetSpeed >= b.minSpeed && targetSpeed <= b.maxSpeed
  );
  if (!targetBand) {
    targetBand = ARDEN_DENIS_SMART_GAIT_BANDS[ARDEN_DENIS_SMART_GAIT_BANDS.length - 1];
  }

  let chosenMode: MovementMode = targetBand.mode;
  if (
    currentBand &&
    chosenMode !== currentBand.mode &&
    targetSpeed >= currentBand.minSpeed - SMART_GAIT_HYSTERESIS_MARGIN &&
    targetSpeed <= currentBand.maxSpeed + SMART_GAIT_HYSTERESIS_MARGIN
  ) {
    // Only hold hysteresis if still strictly inside margin; discrete steps of 5 cross cleanly
    chosenMode = currentBand.mode;
  }

  // Respect indoor caps (MeditationHallLibrary, NarrowDressageGym Sky)
  const effectiveMode = resolveEffectiveGait(chosenMode, area, level, animalName);
  const changed = effectiveMode !== currentMode;

  return {
    applied: true,
    nextMode: effectiveMode,
    changed,
    resetGallopRunUp: effectiveMode !== 'Gallop',
    announcement: changed ? `Smart Gait: ${effectiveMode}.` : undefined,
  };
}

export interface CedellaGaitCycleDecision {
  allowed: boolean;
  nextMode: MovementMode;
  resetGallopRunUp: boolean;
  announcement?: string;
}

/**
 * Cedella Exclusive Adjustable Gait Cycler (W key).
 * Uses the canonical crafted 6-gait cycle while respecting Classic White Poodle's Gallop lock.
 */
export function cycleCedellaAdjustableGait(
  currentMode: MovementMode,
  animalName: string
): CedellaGaitCycleDecision {
  const profile = resolveCraftedClassicKinematics(animalName);

  // Classic White Poodle is strictly locked to Gallop
  if (profile && !profile.allowsAdjustableGait) {
    return {
      allowed: false,
      nextMode: profile.lockedGait ?? currentMode,
      resetGallopRunUp: false,
    };
  }

  const currentIndex = CEDELLA_CYCLE_ORDER.indexOf(currentMode);
  const nextIndex = (currentIndex + 1) % CEDELLA_CYCLE_ORDER.length;
  const nextMode = CEDELLA_CYCLE_ORDER[nextIndex];

  return {
    allowed: true,
    nextMode,
    resetGallopRunUp: nextMode !== 'Gallop',
    announcement: `Movement mode toggled to ${nextMode}.`,
  };
}
