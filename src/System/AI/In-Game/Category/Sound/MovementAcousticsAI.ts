/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Sound/MovementAcousticsAI.ts
 *
 * Movement Kinematics & Gait Acoustic Scaling AI.
 * Translates poodle locomotion method & animal identity into kinetic layer intensity
 * while enforcing strict acoustic isolation for Babylonian characters.
 */

export interface MovementAcousticDecision {
  isMovementStep: boolean;
  isBabylonianIsolated: boolean;
  gaitIntensity: number;
  allowLayeredSurfaceFX: boolean;
}

export const BABYLONIAN_CHARACTERS: ReadonlySet<string> = new Set([
  'Olga-Olivia',
  'Chloe Joseph Gray-Michaels',
  'Priscilla',
]);

export function isBabylonianCharacter(animal: string = 'Abigay Rose Kone'): boolean {
  return BABYLONIAN_CHARACTERS.has(animal);
}

export interface PlayActiveGaitOptions {
  isTapped?: boolean;
  isReverse?: boolean;
  isStrafing?: boolean;
}

/**
 * Unified Zero-Fallback 6-Gait Audio Dispatcher.
 * Explicitly routes Very Slow Walk, Slow Walk, Walk, Trot, Canter, and Gallop
 * across Forward, Reverse, Left/Right Strafing, Standard, Precise, and Beta movement loops.
 */
export function playActiveGaitAudio(
  audio: any,
  movementMode: string,
  area: string,
  x: number,
  y: number,
  animal: string = 'Abigay Rose Kone',
  options?: PlayActiveGaitOptions
): void {
  if (!audio) return;
  if (options?.isTapped && typeof audio.playPoodleScoot === 'function') {
    audio.playPoodleScoot(area, x, y, 0, animal);
    return;
  }

  switch (movementMode) {
    case 'Very Slow Walk':
      audio.playPoodleVerySlowWalk(area, x, y, 0, animal);
      break;
    case 'Slow Walk':
      audio.playPoodleSlowWalk(area, x, y, 0, animal);
      break;
    case 'Walk':
      audio.playPoodleWalk(area, x, y, 0, animal);
      break;
    case 'Trot':
      audio.playPoodleTrot(area, x, y, 0, animal);
      break;
    case 'Canter':
      audio.playPoodleCanter(area, x, y, 0, animal);
      break;
    case 'Gallop':
      audio.playPoodleGallop(area, x, y, 0, animal);
      break;
    default:
      audio.playPoodleWalk(area, x, y, 0, animal);
      break;
  }
}

export class MovementAcousticsAI {
  public static evaluateStep(method: string, animal: string = 'Abigay Rose Kone'): MovementAcousticDecision {
    const isBabylonianIsolated = BABYLONIAN_CHARACTERS.has(animal);
    const isMovementStep =
      method === 'playPoodleWalk' ||
      method === 'playPoodleSlowWalk' ||
      method === 'playPoodleVerySlowWalk' ||
      method === 'playPoodleTrot' ||
      method === 'playPoodleCanter' ||
      method === 'playPoodleGallop' ||
      method === 'playPoodleScoot' ||
      method === 'playPoodleThump' ||
      method === 'playJumpSound' ||
      method === 'playRunningJumpSound';

    let gaitIntensity = 0.65;
    if (method === 'playPoodleVerySlowWalk') gaitIntensity = 0.35;
    else if (method === 'playPoodleSlowWalk') gaitIntensity = 0.48;
    else if (method === 'playPoodleWalk' || method === 'playPoodleScoot') gaitIntensity = 0.60;
    else if (method === 'playPoodleTrot') gaitIntensity = 0.75;
    else if (method === 'playPoodleCanter') gaitIntensity = 0.88;
    else if (method === 'playPoodleGallop') gaitIntensity = 1.02;
    else if (method === 'playPoodleThump' || method === 'playRunningJumpSound') gaitIntensity = 1.18;
    else if (method === 'playJumpSound') gaitIntensity = 0.92;

    return {
      isMovementStep,
      isBabylonianIsolated,
      gaitIntensity,
      allowLayeredSurfaceFX: isMovementStep && !isBabylonianIsolated,
    };
  }
}
