/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import { checkEmployeeDoorClearance } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Collision/Rooms/GrandBallroomCollision';
import {
  evaluateDoorwayCadenceStep,
  isSouthwardApproach,
  isWestwardApproach,
} from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/DoorwayCadenceAI';

const EMPLOYEE_DOOR_Y = { min: 485, max: 515 } as const;

const clampToRoom = (value: number, maxDim: number, margin = 10): number =>
  Math.max(margin, Math.min(maxDim - margin, value));

export const handleGrandBallroomTransitions = (
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number; height: number },
  state?: any
): TransitionResult | null => {
  const westSkyNorthMin = currentDims.height - 16;
  const westSkyNorthMax = currentDims.height - 6;
  const southDoorMinX = currentDims.width - 20;

  // West to Foyer (Sky archways) — 7 gallops, strictly 1 elegant bark per gallop
  const isAtFoyerSkyNorthArchway = level === 'Sky' && nextY >= westSkyNorthMin && nextY <= westSkyNorthMax;
  const isAtFoyerSkySouthArchway = level === 'Sky' && nextY >= 1 && nextY <= 10;

  if (isWestwardApproach(direction) && nextX <= 1 && (isAtFoyerSkyNorthArchway || isAtFoyerSkySouthArchway)) {
    return evaluateDoorwayCadenceStep({
      cadenceId: 'grand_ballroom_sky_west_to_foyer',
      currentArea: 'GrandBallroom',
      currentDoorwayStep: doorwayStep,
      level,
      holdX: 1,
      holdY: nextY,
      arrivalX: AREA_DIMENSIONS.Foyer.width - 10,
      arrivalY: clampToRoom(nextY, AREA_DIMENSIONS.Foyer.height),
    });
  }

  // South to East Grand Arcade (Southeast corner of Ballroom, matches Northeast of Arcade) — 4 gallops, 1 bark/gallop
  const isAtSouthDoor = nextX >= southDoorMinX && nextX <= currentDims.width && nextY <= 1;
  if (isSouthwardApproach(direction) && isAtSouthDoor) {
    return evaluateDoorwayCadenceStep({
      cadenceId: 'grand_ballroom_south_to_east_arcade',
      currentArea: 'GrandBallroom',
      currentDoorwayStep: doorwayStep,
      level,
      holdX: nextX,
      holdY: 1,
      arrivalX: clampToRoom(nextX, AREA_DIMENSIONS.EastGrandArcade.width),
      arrivalY: AREA_DIMENSIONS.EastGrandArcade.height - 10,
    });
  }

  // East to Employees' Living Quarters (Doors at y=485 to 515, 8-foot head-height clearance enforced)
  const isAtEastDoor =
    level === 'Floor' &&
    nextX >= currentDims.width - 1 &&
    nextY >= EMPLOYEE_DOOR_Y.min &&
    nextY <= EMPLOYEE_DOOR_Y.max;
  if (direction === 'East' && isAtEastDoor) {
    const clearance = checkEmployeeDoorClearance(state);
    if (clearance.isBlocked) {
      return {
        nextArea: 'GrandBallroom' as any,
        nextX: gridX,
        nextY: gridY,
        nextLevel: level,
        nextDoorwayStep: doorwayStep,
        msg: clearance.wallDesc,
        isBlocked: true,
        shouldBark: false,
        barkMsg: '',
        barkCount: 1,
        isRampStep: false,
        isDescending: false,
      };
    }

    return {
      nextArea: 'EmployeesLivingQuarters' as any,
      nextX: 10,
      nextY: clampToRoom(nextY, AREA_DIMENSIONS.EmployeesLivingQuarters.height),
      nextLevel: level,
      nextDoorwayStep: 0,
      msg: "You slide open the wooden Rastafari-themed doors and enter the Employees' Living Quarters.",
      isBlocked: false,
      shouldBark: false,
      barkMsg: '',
      barkCount: 1,
      isRampStep: false,
      isDescending: false,
    };
  }

  return null;
};

