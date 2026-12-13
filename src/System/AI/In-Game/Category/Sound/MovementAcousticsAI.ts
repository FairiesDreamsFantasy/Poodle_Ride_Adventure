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

const BABYLONIAN_CHARACTERS = new Set([
  'Olga-Olivia',
  'Chloe Joseph Gray-Michaels',
  'Priscilla',
]);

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
