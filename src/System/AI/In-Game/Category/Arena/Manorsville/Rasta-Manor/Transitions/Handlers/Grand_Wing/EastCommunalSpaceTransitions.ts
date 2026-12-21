/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { TransitionResult } from '@/src/System/Engine/Transitions';

const EAST_COMMUNAL_SPEC = {
  arcadeDoorY: { min: 970, max: 1010 },
  rampY: { min: 522, max: 980, topThreshold: 975, bottomThreshold: 530 },
  rampUpWidth: 20,
  rampDownWidth: 15,
  vendingWidth: 331,
  vendingMaxY: 498,
  vendingTransitionY: { min: 495, max: 500 },
} as const;

const clampToRoom = (value: number, maxDim: number, margin = 10): number =>
  Math.max(margin, Math.min(maxDim - margin, value));

export const handleEastCommunalSpaceTransitions = (
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number; height: number }
): TransitionResult | null => {
  let nextArea = 'EastCommunalSpace';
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

  const width = currentDims.width;
  const rampUpMinX = width - EAST_COMMUNAL_SPEC.rampUpWidth;
  const rampDownMaxX = rampUpMinX - 1;
  const rampDownMinX = rampDownMaxX - EAST_COMMUNAL_SPEC.rampDownWidth;
  const vendingMinX = width - EAST_COMMUNAL_SPEC.vendingWidth;

  // West to East Grand Arcade
  if (
    direction === 'West' &&
    nextX <= 1 &&
    nextY >= EAST_COMMUNAL_SPEC.arcadeDoorY.min &&
    nextY <= EAST_COMMUNAL_SPEC.arcadeDoorY.max
  ) {
    const arcadeDims = AREA_DIMENSIONS.EastGrandArcade;
    msg = "You return to the East Grand Arcade.";
    nextArea = 'EastGrandArcade';
    nextX_out = arcadeDims.width - 10;
    nextY_out = clampToRoom(nextY, arcadeDims.height);
    handled = true;
  }

  // Ramp Up to Upper Level (Mezzanine / Sky)
  if (
    !handled &&
    nextX >= rampUpMinX &&
    nextX <= width &&
    nextY >= EAST_COMMUNAL_SPEC.rampY.min &&
    nextY <= EAST_COMMUNAL_SPEC.rampY.max
  ) {
    isRampStep = true;
    if (level === 'Floor' && direction === 'North' && nextY >= EAST_COMMUNAL_SPEC.rampY.topThreshold) {
      msg = "You are now on the upper level of the Communal Space.";
      nextLevel = 'Sky';
      handled = true;
    } else if (level === 'Sky' && direction === 'South' && nextY <= EAST_COMMUNAL_SPEC.rampY.bottomThreshold) {
      msg = "You return to the floor level.";
      nextLevel = 'Floor';
      handled = true;
    }
  }

  // Ramp Down to Cellar
  if (
    !handled &&
    nextX >= rampDownMinX &&
    nextX <= rampDownMaxX &&
    nextY >= EAST_COMMUNAL_SPEC.rampY.min &&
    nextY <= EAST_COMMUNAL_SPEC.rampY.max
  ) {
    isRampStep = true;
    isDescending = true;
    if (level === 'Floor' && direction === 'South' && nextY <= EAST_COMMUNAL_SPEC.rampY.bottomThreshold) {
      msg = "You descend into the cellar area.";
      nextLevel = 'Cellar';
      handled = true;
    } else if (level === 'Cellar' && direction === 'North' && nextY >= EAST_COMMUNAL_SPEC.rampY.topThreshold) {
      msg = "You return to the 1st floor communal space.";
      nextLevel = 'Floor';
      handled = true;
    }
  }

  // Vending Machine Room transition threshold
  if (
    !handled &&
    nextX >= vendingMinX &&
    nextX <= width &&
    nextY >= 1 &&
    nextY <= EAST_COMMUNAL_SPEC.vendingMaxY &&
    nextX >= rampUpMinX &&
    nextY >= EAST_COMMUNAL_SPEC.vendingTransitionY.min &&
    nextY <= EAST_COMMUNAL_SPEC.vendingTransitionY.max
  ) {
    msg = "You pass the transition zone into the main communal space.";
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

