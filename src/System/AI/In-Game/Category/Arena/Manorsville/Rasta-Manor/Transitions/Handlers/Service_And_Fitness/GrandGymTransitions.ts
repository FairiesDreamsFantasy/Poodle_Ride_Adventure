/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction, GameState } from '@/src/System/Engine/Core/Types';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import {
  TO_ARCADE_X_MIN,
  TO_ARCADE_X_MAX,
  TO_DRESSAGE_Y_MIN,
  TO_DRESSAGE_Y_MAX,
} from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/The_Grand_Gym/GymConstants';
import {
  evaluateDoorwayCadenceStep,
  isNorthwardApproach,
  isWestwardApproach,
} from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/DoorwayCadenceAI';

const clampToRoom = (value: number, maxDim: number, margin = 10): number =>
  Math.max(margin, Math.min(maxDim - margin, value));

export const handleGymTransitions = (
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number; height: number },
  state: GameState
): TransitionResult | null => {
  // North Transition to West Grand Arcade (7 gallops, 1 elegant bark per gallop)
  const isArcadeArch =
    isNorthwardApproach(direction) &&
    nextY >= currentDims.height &&
    nextX >= TO_ARCADE_X_MIN &&
    nextX <= TO_ARCADE_X_MAX;
  if (isArcadeArch) {
    const arcadeDims = PlaceResolverGeneralEngine.getDimensions('WestGrandArcade');
    return evaluateDoorwayCadenceStep({
      cadenceId: 'grand_gym_north_to_west_arcade',
      currentArea: 'TheGrandGym',
      currentDoorwayStep: doorwayStep,
      level,
      holdX: clampToRoom(nextX, currentDims.width),
      holdY: currentDims.height - 1,
      arrivalX: clampToRoom(nextX, arcadeDims.width),
      arrivalY: 10,
    });
  }

  // West Transition to Narrow Dressage Gym (Symmetric 7 gallops, strictly 1 elegant bark per gallop)
  const isDressageArch =
    isWestwardApproach(direction) &&
    nextX <= 1 &&
    nextY >= TO_DRESSAGE_Y_MIN &&
    nextY <= TO_DRESSAGE_Y_MAX;
  if (isDressageArch) {
    const dressageDims = PlaceResolverGeneralEngine.getDimensions('NarrowDressageGym');
    return evaluateDoorwayCadenceStep({
      cadenceId: 'grand_gym_west_to_narrow_dressage',
      currentArea: 'TheGrandGym',
      currentDoorwayStep: doorwayStep,
      level,
      holdX: 1,
      holdY: clampToRoom(nextY, currentDims.height),
      arrivalX: dressageDims.width - 10,
      arrivalY: clampToRoom(nextY, dressageDims.height),
    });
  }

  return null;
};
