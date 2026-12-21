/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction, GameState } from '@/src/System/Engine/Core/Types';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import {
  TO_GYM_Y_MIN,
  TO_GYM_Y_MAX,
  TO_WEST_Y_MIN,
  TO_WEST_Y_MAX,
} from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Narrow_Dressage_Gym/DressageConstants';
import {
  evaluateDoorwayCadenceStep,
  isEastwardApproach,
  isWestwardApproach,
  isNorthwardApproach,
  isSouthwardApproach,
} from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/DoorwayCadenceAI';

const clampToRoom = (value: number, maxDim: number, margin = 10): number =>
  Math.max(margin, Math.min(maxDim - margin, value));

export const handleDressageTransitions = (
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
  // East Transition to The Grand Gym (Center Archway: 7 gallops, strictly 1 elegant bark per gallop)
  const isGymArch =
    isEastwardApproach(direction) &&
    nextX >= currentDims.width &&
    nextY >= TO_GYM_Y_MIN &&
    nextY <= TO_GYM_Y_MAX;
  if (isGymArch) {
    const gymDims = PlaceResolverGeneralEngine.getDimensions('TheGrandGym');
    return evaluateDoorwayCadenceStep({
      cadenceId: 'narrow_dressage_east_to_grand_gym',
      currentArea: 'NarrowDressageGym',
      currentDoorwayStep: doorwayStep,
      level,
      holdX: currentDims.width - 1,
      holdY: clampToRoom(nextY, currentDims.height),
      arrivalX: 10,
      arrivalY: clampToRoom(nextY, gymDims.height),
    });
  }

  // West Transition to West Side Brick Path (3 gallops, strictly 1 elegant bark per gallop)
  const isWestDoor =
    isWestwardApproach(direction) &&
    nextX <= 1 &&
    nextY >= TO_WEST_Y_MIN &&
    nextY <= TO_WEST_Y_MAX;
  if (isWestDoor) {
    const pathDims = PlaceResolverGeneralEngine.getDimensions('WestManorPath');
    return evaluateDoorwayCadenceStep({
      cadenceId: 'narrow_dressage_west_to_path',
      currentArea: 'NarrowDressageGym',
      currentDoorwayStep: doorwayStep,
      level,
      holdX: 1,
      holdY: clampToRoom(nextY, currentDims.height),
      arrivalX: pathDims.width - 5,
      arrivalY: clampToRoom(3250, pathDims.height),
    });
  }

  // North Upper Level Archway to West Communal Space (3 gallops, 1 bark per gallop)
  if (
    level === 'Sky' &&
    isNorthwardApproach(direction) &&
    nextY >= currentDims.height - 1 &&
    nextX >= 485 &&
    nextX <= 499
  ) {
    const communalDims = PlaceResolverGeneralEngine.getDimensions('WestCommunalSpace');
    return evaluateDoorwayCadenceStep({
      cadenceId: 'narrow_dressage_sky_north_to_west_communal',
      currentArea: 'NarrowDressageGym',
      currentDoorwayStep: doorwayStep,
      level,
      holdX: clampToRoom(nextX, currentDims.width),
      holdY: currentDims.height - 1,
      arrivalX: clampToRoom(nextX, communalDims.width),
      arrivalY: 10,
    });
  }

  // South Upper Level Archway to Southwest Mezzanine (3 gallops, 1 bark per gallop)
  if (
    level === 'Sky' &&
    isSouthwardApproach(direction) &&
    nextY <= 1 &&
    nextX >= 494 &&
    nextX <= 506
  ) {
    const mezzDims = PlaceResolverGeneralEngine.getDimensions('SouthwestMezzanineStairwayAndRamps');
    return evaluateDoorwayCadenceStep({
      cadenceId: 'narrow_dressage_sky_south_to_sw_mezzanine',
      currentArea: 'NarrowDressageGym',
      currentDoorwayStep: doorwayStep,
      level,
      holdX: clampToRoom(nextX, currentDims.width),
      holdY: 1,
      arrivalX: 10,
      arrivalY: clampToRoom(500, mezzDims.height),
    });
  }

  return null;
};
