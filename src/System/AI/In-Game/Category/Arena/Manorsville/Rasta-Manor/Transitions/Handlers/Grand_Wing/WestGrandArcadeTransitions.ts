/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { TransitionResult } from '@/src/System/Engine/Transitions';

const WEST_ARCADE_SPEC = {
  westOpeningMaxX: 10,
  eastEndArchSpan: 20,
  eastCenterHalfWidth: 10,
  westCommunalDoorY: { min: 970, max: 1010 },
} as const;

const clampToRoom = (value: number, maxDim: number, margin = 10): number =>
  Math.max(margin, Math.min(maxDim - margin, value));

export const handleWestGrandArcadeTransitions = (
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number; height: number }
): TransitionResult | null => {
  let nextArea = 'WestGrandArcade';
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

  const centerY = Math.floor(currentDims.height / 2);
  const eastEndArchMinX = currentDims.width - WEST_ARCADE_SPEC.eastEndArchSpan;

  // North to The Grand Playground (West opening: 0..10)
  if (direction === 'North' && nextY >= currentDims.height && nextX >= 0 && nextX <= WEST_ARCADE_SPEC.westOpeningMaxX) {
    msg = "You enter the Grand Playground.";
    nextArea = 'TheGrandPlayground';
    nextY_out = 10;
    nextX_out = clampToRoom(nextX, AREA_DIMENSIONS.TheGrandPlayground.width);
    handled = true;
  }

  // North to The Grand Indoor Playground (East archway: width-20..width)
  if (!handled && direction === 'North' && nextY >= currentDims.height && nextX >= eastEndArchMinX && nextX <= currentDims.width) {
    msg = "You enter the Grand Indoor Playground.";
    nextArea = 'TheGrandPlayground';
    nextY_out = 10;
    nextX_out = clampToRoom(nextX, AREA_DIMENSIONS.TheGrandPlayground.width);
    handled = true;
  }

  // East to Rugged Play Field (centered doorway)
  if (
    !handled &&
    direction === 'East' &&
    nextX >= currentDims.width &&
    nextY >= centerY - WEST_ARCADE_SPEC.eastCenterHalfWidth &&
    nextY <= centerY + WEST_ARCADE_SPEC.eastCenterHalfWidth
  ) {
    msg = "You return to the Rugged Play Field.";
    nextArea = 'RuggedPlayField';
    nextX_out = 10;
    nextY_out = clampToRoom(nextY, AREA_DIMENSIONS.RuggedPlayField.height);
    handled = true;
  }

  // West to West Communal Space (matches East return doorway in WestCommunalSpaceTransitions)
  if (
    !handled &&
    direction === 'West' &&
    nextX <= 1 &&
    nextY >= WEST_ARCADE_SPEC.westCommunalDoorY.min &&
    nextY <= WEST_ARCADE_SPEC.westCommunalDoorY.max
  ) {
    const communalDims = AREA_DIMENSIONS.WestCommunalSpace;
    msg = "You enter the West Communal Space.";
    nextArea = 'WestCommunalSpace';
    nextX_out = communalDims.width - 10;
    nextY_out = clampToRoom(nextY, communalDims.height);
    handled = true;
  }

  // South to The Grand Gym (East-end archway)
  if (!handled && direction === 'South' && nextY <= 1 && nextX >= eastEndArchMinX && nextX <= currentDims.width) {
    if (nextDoorwayStep === 8) {
      const gymDims = AREA_DIMENSIONS.TheGrandGym;
      msg = "You enter The Grand Gym through the pixelated space archway.";
      nextArea = 'TheGrandGym';
      nextY_out = gymDims.height - 10;
      nextX_out = clampToRoom(nextX, gymDims.width);
      nextDoorwayStep = 0;
      handled = true;
    } else {
      shouldBark = true;
      barkMsg = "The Poodle Barks Elegantly";
      nextDoorwayStep = nextDoorwayStep + 1;
      nextY_out = 1;
      handled = true;
    }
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

