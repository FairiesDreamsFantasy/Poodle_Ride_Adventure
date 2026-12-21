/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction, GameState } from '@/src/System/Engine/Core/Types';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { TransitionResult } from '@/src/System/Engine/Transitions';

const TARSIS_RAMP_CONFIG = {
  maxX: 20,
  floorYMin: 1341,
  floorYMax: 1359,
  skyYMin: 1960,
  skyYMax: 1979,
  totalSteps: 40,
  barkStep: 5,
  skyLandingY: 1950,
  floorLandingY: 1365,
  landingX: 10,
} as const;

const clampToRoom = (value: number, maxDim: number, margin = 10): number =>
  Math.max(margin, Math.min(maxDim - margin, value));

export const handleGrandDiningRoomTransitions = (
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
  let nextArea = 'GrandDiningRoom';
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

  // North to East Grand Arcade (centered doorway: centerX ± 20)
  if (direction === 'North' && nextY >= currentDims.height && nextX >= centerX - 20 && nextX <= centerX + 20) {
    msg = "You enter the East Grand Arcade.";
    nextArea = 'EastGrandArcade';
    nextY_out = 10;
    nextX_out = clampToRoom(nextX, AREA_DIMENSIONS.EastGrandArcade.width);
    handled = true;
  }

  // South to Kitchen (West half) / Dishwasher Area (East half) — clamped into target room widths
  if (!handled && direction === 'South' && nextY <= 1) {
    if (nextX < centerX) {
      const kitchenDims = AREA_DIMENSIONS.Kitchen;
      msg = "You enter the Kitchen.";
      nextArea = 'Kitchen';
      nextX_out = clampToRoom(nextX, kitchenDims.width);
      nextY_out = kitchenDims.height - 10;
    } else {
      const dishwasherDims = AREA_DIMENSIONS.DishWasherArea;
      msg = "You enter the Dishwasher Area.";
      nextArea = 'DishWasherArea';
      nextX_out = clampToRoom(nextX - centerX, dishwasherDims.width);
      nextY_out = dishwasherDims.height - 10;
    }
    handled = true;
  }

  // East wall: central doorway to The Grand Playground (centerY ± 10), otherwise East wing (GrandDiningRoomEast)
  if (!handled && direction === 'East' && nextX >= currentDims.width) {
    if (nextY >= centerY - 10 && nextY <= centerY + 10) {
      msg = "You enter The Grand Playground.";
      nextArea = 'TheGrandPlayground';
      nextX_out = 10;
      nextY_out = clampToRoom(nextY, AREA_DIMENSIONS.TheGrandPlayground.height);
    } else {
      msg = "You enter the East wing of the dining area.";
      nextArea = 'GrandDiningRoomEast';
      nextX_out = 10;
      nextY_out = clampToRoom(nextY, AREA_DIMENSIONS.GrandDiningRoomEast.height);
    }
    handled = true;
  }

  // West Tarsis Teleportation Ramp with 40-step Craftsmanship
  const inFloorZone =
    nextX <= TARSIS_RAMP_CONFIG.maxX &&
    nextY >= TARSIS_RAMP_CONFIG.floorYMin &&
    nextY <= TARSIS_RAMP_CONFIG.floorYMax &&
    level === 'Floor';
  const inSkyZone =
    nextX <= TARSIS_RAMP_CONFIG.maxX &&
    nextY >= TARSIS_RAMP_CONFIG.skyYMin &&
    nextY <= TARSIS_RAMP_CONFIG.skyYMax &&
    level === 'Sky';

  if (!handled && ((inFloorZone && direction === 'North') || (doorwayStep > 0 && level === 'Floor' && nextX <= TARSIS_RAMP_CONFIG.maxX))) {
    // This 40-step system exclusively works via "Gallop" mode.
    if (state.movementMode !== 'Gallop' && doorwayStep === 0) {
      msg = "You need to be in Gallop mode to use the Tarsis teleportation ramp.";
      isBlocked = true;
      handled = true;
    } else {
      isRampStep = true;
      isDescending = false;
      nextDoorwayStep = doorwayStep === 0 ? 1 : doorwayStep + 1;

      if (nextDoorwayStep === TARSIS_RAMP_CONFIG.barkStep) {
        shouldBark = true;
        barkMsg = "The Poodle Barks Elegantly";
        barkCount = 1;
      }

      if (nextDoorwayStep >= TARSIS_RAMP_CONFIG.totalSteps) {
        msg = "Tarsis Effect: You have successfully ascended the 40 steps to the Sky Dining Room.";
        nextLevel = 'Sky';
        nextY_out = TARSIS_RAMP_CONFIG.skyLandingY;
        nextX_out = TARSIS_RAMP_CONFIG.landingX;
        nextDoorwayStep = 0;
      } else {
        nextY_out = nextY;
        nextX_out = nextX;
      }
      handled = true;
    }
  } else if (!handled && ((inSkyZone && direction === 'South') || (doorwayStep > 0 && level === 'Sky' && nextX <= TARSIS_RAMP_CONFIG.maxX))) {
    // This 40-step system exclusively works via "Gallop" mode.
    if (state.movementMode !== 'Gallop' && doorwayStep === 0) {
      msg = "You need to be in Gallop mode to use the Tarsis teleportation ramp.";
      isBlocked = true;
      handled = true;
    } else {
      isRampStep = true;
      isDescending = true;
      nextDoorwayStep = doorwayStep === 0 ? TARSIS_RAMP_CONFIG.totalSteps : doorwayStep - 1;

      if (nextDoorwayStep === TARSIS_RAMP_CONFIG.barkStep) {
        shouldBark = true;
        barkMsg = "The Poodle Barks Elegantly";
        barkCount = 1;
      }

      if (nextDoorwayStep <= 1) {
        msg = "Tarsis Effect: You have successfully descended the 40 steps to the Floor Dining Room.";
        nextLevel = 'Floor';
        nextY_out = TARSIS_RAMP_CONFIG.floorLandingY;
        nextX_out = TARSIS_RAMP_CONFIG.landingX;
        nextDoorwayStep = 0;
      } else {
        nextY_out = nextY;
        nextX_out = nextX;
      }
      handled = true;
    }
  }

  // West to Placeholders (if not on ramp)
  if (!handled && direction === 'West' && nextX <= 1) {
    const westDims = AREA_DIMENSIONS.RuggedPlayFieldWest1;
    msg = "You enter the West placeholder area.";
    nextArea = 'RuggedPlayFieldWest1';
    nextX_out = westDims.width - 10;
    nextY_out = clampToRoom(nextY, westDims.height);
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

