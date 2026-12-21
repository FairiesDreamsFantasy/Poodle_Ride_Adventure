/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/DoorwayCadenceAI.ts
 *
 * Scientific Doorway & Archway Cadence AI.
 * Strictly enforces the 1-elegant-bark-per-gallop invariant (`barkCount === 1`)
 * across all multi-gallop archway transitions, eliminating hardcoded multi-bark
 * bursts and directional transition asymmetry.
 */

import { Direction } from '@/src/System/Engine/Core/Types';
import { TransitionResult } from '@/src/System/Engine/Transitions';

export interface DoorwayCadenceSpec {
  readonly id: string;
  readonly requiredGallops: number;
  readonly targetArea: string;
  readonly arrivalMessage: string;
  readonly barkMessage: string;
  readonly barkArea?: string;
}

/**
 * Single Source of Truth for multi-gallop doorway/archway traversal cadence.
 * Every single step emits EXACTLY 1 elegant bark (`barkCount = 1`).
 */
export const DOORWAY_GALLOP_CADENCE_REGISTRY = {
  narrow_dressage_east_to_grand_gym: {
    id: 'narrow_dressage_east_to_grand_gym',
    requiredGallops: 7,
    targetArea: 'TheGrandGym',
    arrivalMessage: 'You pass through the equestrian-themed archway and enter the Grand Gym.',
    barkMessage: 'The Poodle Barks Elegantly',
  },
  grand_gym_west_to_narrow_dressage: {
    id: 'grand_gym_west_to_narrow_dressage',
    requiredGallops: 7,
    targetArea: 'NarrowDressageGym',
    arrivalMessage: 'You enter the Narrow Dressage Gym through the equestrian-themed archway.',
    barkMessage: 'The Poodle Barks Elegantly',
  },
  narrow_dressage_west_to_path: {
    id: 'narrow_dressage_west_to_path',
    requiredGallops: 3,
    targetArea: 'WestManorPath',
    arrivalMessage: 'You exit the gym through the door leading to the west side brick path.',
    barkMessage: 'The Poodle Barks Elegantly',
  },
  narrow_dressage_sky_north_to_west_communal: {
    id: 'narrow_dressage_sky_north_to_west_communal',
    requiredGallops: 3,
    targetArea: 'WestCommunalSpace',
    arrivalMessage: 'You return to the upper communal space.',
    barkMessage: 'A Poodle Barks Elegantly',
    barkArea: 'WestCommunalNarrowGymArch',
  },
  narrow_dressage_sky_south_to_sw_mezzanine: {
    id: 'narrow_dressage_sky_south_to_sw_mezzanine',
    requiredGallops: 3,
    targetArea: 'SouthwestMezzanineStairwayAndRamps',
    arrivalMessage: 'You return to the Southwest Mezzanine.',
    barkMessage: 'The Poodle Barks Elegantly',
  },
  grand_gym_north_to_west_arcade: {
    id: 'grand_gym_north_to_west_arcade',
    requiredGallops: 7,
    targetArea: 'WestGrandArcade',
    arrivalMessage: 'You pass through the pixelated space archway and enter the West Grand Arcade.',
    barkMessage: 'The Poodle Barks Elegantly',
    barkArea: 'GymToArcadeArch',
  },
  west_communal_sky_south_to_spectator: {
    id: 'west_communal_sky_south_to_spectator',
    requiredGallops: 4,
    targetArea: 'SpectatorArea',
    arrivalMessage: 'You pass through the archway into the animal spectator area above the Narrow Dressage Gym.',
    barkMessage: 'A Poodle Barks Elegantly',
    barkArea: 'WestCommunalNarrowGymArch',
  },
  grand_ballroom_sky_west_to_foyer: {
    id: 'grand_ballroom_sky_west_to_foyer',
    requiredGallops: 7,
    targetArea: 'Foyer',
    arrivalMessage: 'You return to the Foyer.',
    barkMessage: 'The Poodle Barks Elegantly',
  },
  grand_ballroom_south_to_east_arcade: {
    id: 'grand_ballroom_south_to_east_arcade',
    requiredGallops: 4,
    targetArea: 'EastGrandArcade',
    arrivalMessage: 'You exit the Grand Ballroom and enter the East Grand Arcade.',
    barkMessage: 'The Poodle Barks Elegantly',
  },
  east_arcade_north_to_grand_ballroom: {
    id: 'east_arcade_north_to_grand_ballroom',
    requiredGallops: 6,
    targetArea: 'GrandBallroom',
    arrivalMessage: 'You enter the Grand Ballroom.',
    barkMessage: 'The Poodle Barks Elegantly',
  },
} as const satisfies Record<string, DoorwayCadenceSpec>;

export type DoorwayCadenceId = keyof typeof DOORWAY_GALLOP_CADENCE_REGISTRY;

/** Smooth directional approach helpers (supports Arrow Keys + Cedella Numpad diagonals). */
export const isEastwardApproach = (direction: Direction): boolean =>
  direction === 'East' || direction === 'Northeast' || direction === 'Southeast';

export const isWestwardApproach = (direction: Direction): boolean =>
  direction === 'West' || direction === 'Northwest' || direction === 'Southwest';

export const isNorthwardApproach = (direction: Direction): boolean =>
  direction === 'North' || direction === 'Northeast' || direction === 'Northwest';

export const isSouthwardApproach = (direction: Direction): boolean =>
  direction === 'South' || direction === 'Southeast' || direction === 'Southwest';

export interface DoorwayCadenceEvalParams {
  cadenceId: DoorwayCadenceId;
  currentArea: string;
  currentDoorwayStep: number;
  level: 'Floor' | 'Sky' | 'Cellar';
  arrivalLevel?: 'Floor' | 'Sky' | 'Cellar';
  holdX: number;
  holdY: number;
  arrivalX: number;
  arrivalY: number;
}

/**
 * Evaluates one gallop step through a multi-gallop doorway/archway.
 * Guarantees EXACTLY 1 elegant bark per gallop (`barkCount: 1`) across all
 * `requiredGallops` steps, transitioning cleanly into `targetArea` on the final gallop.
 */
export function evaluateDoorwayCadenceStep(params: DoorwayCadenceEvalParams): TransitionResult {
  const spec: DoorwayCadenceSpec = DOORWAY_GALLOP_CADENCE_REGISTRY[params.cadenceId];
  const nextStepCount = params.currentDoorwayStep + 1;

  if (nextStepCount >= spec.requiredGallops) {
    return {
      nextArea: spec.targetArea as any,
      nextX: params.arrivalX,
      nextY: params.arrivalY,
      nextLevel: params.arrivalLevel ?? params.level,
      nextDoorwayStep: 0,
      msg: spec.arrivalMessage,
      isBlocked: false,
      shouldBark: true,
      barkMsg: spec.barkMessage,
      barkCount: 1,
      barkArea: spec.barkArea,
      isRampStep: false,
      isDescending: false,
    };
  }

  return {
    nextArea: params.currentArea as any,
    nextX: params.holdX,
    nextY: params.holdY,
    nextLevel: params.level,
    nextDoorwayStep: nextStepCount,
    msg: '',
    isBlocked: false,
    shouldBark: true,
    barkMsg: spec.barkMessage,
    barkCount: 1,
    barkArea: spec.barkArea,
    isRampStep: false,
    isDescending: false,
  };
}
