/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import {
  evaluateDoorwayCadenceStep,
  isNorthwardApproach,
} from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/DoorwayCadenceAI';

const EAST_ARCADE_TRANSITION_SPEC = {
  centerHalfWidth: 20,
  northBallroomSpan: 20,
  eastCommunalY: { min: 970, max: 1005 },
  eastExtensionY: { min: 1002, max: 1018 },
} as const;

const clampToRoom = (value: number, maxDim: number, margin = 10): number =>
  Math.max(margin, Math.min(maxDim - margin, value));

export const handleEastGrandArcadeTransitions = (
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number; height: number }
): TransitionResult | null => {
  let nextArea = 'EastGrandArcade';
  let nextX_out = nextX;
  let nextY_out = nextY;
  let nextLevel = level;
  let nextDoorwayStep = doorwayStep;
  let msg = "";
  let isBlocked = false;
  let shouldBark = false;
  let barkMsg = "";
  let barkCount = 1;
  let isRampStep = false;
  let isDescending = false;
  let handled = false;

  const centerX = Math.floor(currentDims.width / 2);
  const centerY = Math.floor(currentDims.height / 2);

  // West to Rugged Play Field (centered doorway)
  if (
    direction === 'West' &&
    nextX <= 1 &&
    nextY >= centerY - EAST_ARCADE_TRANSITION_SPEC.centerHalfWidth &&
    nextY <= centerY + EAST_ARCADE_TRANSITION_SPEC.centerHalfWidth
  ) {
    const fieldDims = AREA_DIMENSIONS.RuggedPlayField;
    msg = "You return to the Rugged Play Field.";
    nextArea = 'RuggedPlayField';
    nextX_out = fieldDims.width - 10;
    nextY_out = clampToRoom(nextY, fieldDims.height);
    handled = true;
  }

  // South to Grand Dining Room (centered doorway)
  if (
    !handled &&
    direction === 'South' &&
    nextY <= 1 &&
    nextX >= centerX - EAST_ARCADE_TRANSITION_SPEC.centerHalfWidth &&
    nextX <= centerX + EAST_ARCADE_TRANSITION_SPEC.centerHalfWidth
  ) {
    const diningDims = AREA_DIMENSIONS.GrandDiningRoom;
    msg = "You enter the Grand Dining Room.";
    nextArea = 'GrandDiningRoom';
    nextY_out = diningDims.height - 10;
    nextX_out = clampToRoom(nextX, diningDims.width);
    handled = true;
  }

  // North end connected to Grand Ballroom (Northeast corner door) — 6 gallops, strictly 1 elegant bark per gallop
  if (
    !handled &&
    isNorthwardApproach(direction) &&
    nextY >= currentDims.height &&
    nextX >= currentDims.width - EAST_ARCADE_TRANSITION_SPEC.northBallroomSpan &&
    nextX <= currentDims.width
  ) {
    return evaluateDoorwayCadenceStep({
      cadenceId: 'east_arcade_north_to_grand_ballroom',
      currentArea: 'EastGrandArcade',
      currentDoorwayStep: doorwayStep,
      level,
      holdX: nextX,
      holdY: currentDims.height - 1,
      arrivalX: clampToRoom(nextX, AREA_DIMENSIONS.GrandBallroom.width),
      arrivalY: 10,
    });
  }

  // East to East Communal Space
  if (
    !handled &&
    direction === 'East' &&
    nextX >= currentDims.width &&
    nextY >= EAST_ARCADE_TRANSITION_SPEC.eastCommunalY.min &&
    nextY <= EAST_ARCADE_TRANSITION_SPEC.eastCommunalY.max
  ) {
    msg = "You enter the East Communal Space.";
    nextArea = 'EastCommunalSpace';
    nextX_out = 10;
    nextY_out = clampToRoom(nextY, AREA_DIMENSIONS.EastCommunalSpace.height);
    handled = true;
  }

  // East to Grand Arcade Extension
  if (
    !handled &&
    direction === 'East' &&
    nextX >= currentDims.width &&
    nextY >= EAST_ARCADE_TRANSITION_SPEC.eastExtensionY.min &&
    nextY <= EAST_ARCADE_TRANSITION_SPEC.eastExtensionY.max
  ) {
    const extDims = AREA_DIMENSIONS.GrandArcadeExtension || { width: 1000, height: 1000 };
    msg = "You enter the Grand Arcade extension.";
    nextArea = 'GrandArcadeExtension';
    nextX_out = 10;
    nextY_out = clampToRoom(nextY - centerY, extDims.height);
    handled = true;
  }

  if (!handled) return null;

  return {
    nextArea: nextArea as any,
    nextX: nextX_out,
    nextY: nextY_out,
    nextLevel,
    nextDoorwayStep,
    msg,
    isBlocked,
    shouldBark,
    barkMsg,
    barkCount,
    isRampStep,
    isDescending,
  };
};

