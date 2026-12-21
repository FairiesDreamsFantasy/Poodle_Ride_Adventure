/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import {
  evaluateDoorwayCadenceStep,
  isSouthwardApproach,
} from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/DoorwayCadenceAI';

const WEST_COMMUNAL_SPEC = {
  arcadeDoorY: { min: 970, max: 1010 },
  rampY: { min: 522, max: 980, topThreshold: 975, bottomThreshold: 530 },
  rampUpX: { min: 1, max: 20 },
  rampDownX: { min: 21, max: 36 },
  vendingMaxX: 331,
  vendingMaxY: 498,
  vendingTransitionY: { min: 495, max: 500 },
  spectatorArchX: { min: 485, max: 499 },
} as const;

const clampToRoom = (value: number, maxDim: number, margin = 10): number =>
  Math.max(margin, Math.min(maxDim - margin, value));

export const handleWestCommunalSpaceTransitions = (
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number; height: number }
): TransitionResult | null => {
  let nextArea = 'WestCommunalSpace';
  let nextX_out = nextX;
  let nextY_out = nextY;
  let nextLevel = level;
  let nextDoorwayStep = doorwayStep;
  let msg = "";
  let isBlocked = false;
  let shouldBark = false;
  let barkMsg = "";
  let barkCount = 1;
  let barkArea: string | undefined = undefined;
  let isRampStep = false;
  let isDescending = false;
  let handled = false;

  // East to West Grand Arcade
  if (
    direction === 'East' &&
    nextX >= currentDims.width &&
    nextY >= WEST_COMMUNAL_SPEC.arcadeDoorY.min &&
    nextY <= WEST_COMMUNAL_SPEC.arcadeDoorY.max
  ) {
    msg = "You return to the West Grand Arcade.";
    nextArea = 'WestGrandArcade';
    nextX_out = 10;
    nextY_out = clampToRoom(nextY, AREA_DIMENSIONS.WestGrandArcade.height);
    handled = true;
  }

  // Ramp Up to Upper Level (Mezzanine / Sky — mirrored to West wall x1..20)
  if (
    !handled &&
    nextX >= WEST_COMMUNAL_SPEC.rampUpX.min &&
    nextX <= WEST_COMMUNAL_SPEC.rampUpX.max &&
    nextY >= WEST_COMMUNAL_SPEC.rampY.min &&
    nextY <= WEST_COMMUNAL_SPEC.rampY.max
  ) {
    isRampStep = true;
    if (level === 'Floor' && direction === 'North' && nextY >= WEST_COMMUNAL_SPEC.rampY.topThreshold) {
      msg = "You are now on the upper level of the West Communal Space.";
      nextLevel = 'Sky';
      handled = true;
    } else if (level === 'Sky' && direction === 'South' && nextY <= WEST_COMMUNAL_SPEC.rampY.bottomThreshold) {
      msg = "You return to the floor level.";
      nextLevel = 'Floor';
      handled = true;
    }
  }

  // Ramp Down to Cellar (x21..36)
  if (
    !handled &&
    nextX >= WEST_COMMUNAL_SPEC.rampDownX.min &&
    nextX <= WEST_COMMUNAL_SPEC.rampDownX.max &&
    nextY >= WEST_COMMUNAL_SPEC.rampY.min &&
    nextY <= WEST_COMMUNAL_SPEC.rampY.max
  ) {
    isRampStep = true;
    isDescending = true;
    if (level === 'Floor' && direction === 'South' && nextY <= WEST_COMMUNAL_SPEC.rampY.bottomThreshold) {
      msg = "You descend into the cellar area.";
      nextLevel = 'Cellar';
      handled = true;
    } else if (level === 'Cellar' && direction === 'North' && nextY >= WEST_COMMUNAL_SPEC.rampY.topThreshold) {
      msg = "You return to the 1st floor communal space.";
      nextLevel = 'Floor';
      handled = true;
    }
  }

  // Vending Machine Room transition threshold
  if (
    !handled &&
    nextX >= 1 &&
    nextX <= WEST_COMMUNAL_SPEC.vendingMaxX &&
    nextY >= 1 &&
    nextY <= WEST_COMMUNAL_SPEC.vendingMaxY &&
    nextX <= WEST_COMMUNAL_SPEC.rampUpX.max &&
    nextY >= WEST_COMMUNAL_SPEC.vendingTransitionY.min &&
    nextY <= WEST_COMMUNAL_SPEC.vendingTransitionY.max
  ) {
    msg = "You pass the transition zone into the main communal space.";
  }

  // Upper Level Archway to Spectator Area above Narrow Dressage Gym (South end of West Communal Space) — 4 gallops, 1 bark/gallop
  if (
    !handled &&
    level === 'Sky' &&
    isSouthwardApproach(direction) &&
    nextY <= 1 &&
    nextX >= WEST_COMMUNAL_SPEC.spectatorArchX.min &&
    nextX <= WEST_COMMUNAL_SPEC.spectatorArchX.max
  ) {
    const spectatorDims = AREA_DIMENSIONS.SpectatorArea;
    return evaluateDoorwayCadenceStep({
      cadenceId: 'west_communal_sky_south_to_spectator',
      currentArea: 'WestCommunalSpace',
      currentDoorwayStep: doorwayStep,
      level,
      arrivalLevel: 'Sky',
      holdX: nextX,
      holdY: 1,
      arrivalX: clampToRoom(nextX, spectatorDims.width),
      arrivalY: spectatorDims.height - 10,
    });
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
    barkArea,
    isRampStep,
    isDescending,
  };
};

