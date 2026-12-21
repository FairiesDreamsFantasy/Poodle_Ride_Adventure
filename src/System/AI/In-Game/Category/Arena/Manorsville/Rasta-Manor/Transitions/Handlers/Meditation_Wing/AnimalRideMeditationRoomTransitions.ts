/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction } from '@/src/types';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { TransitionResult } from '@/src/System/Engine/Transitions';

export const handleAnimalRideMeditationRoomTransitions = (
  nextX: number,
  nextY: number,
  direction: Direction,
  currentDims: { width: number, height: number }
): TransitionResult | null => {
  let nextArea = 'AnimalRideMeditationRoom';
  let nextX_out = nextX;
  let nextY_out = nextY;
  let msg = "";
  let handled = false;

  // East Door back to Meditation Hall (Northwest entrance)
  if (direction === 'East' && nextX >= currentDims.width) {
    msg = "You exit the Animal Ride Meditation Room and return to the Meditation Hall.";
    nextArea = 'MeditationHall';
    nextX_out = 10;
    nextY_out = AREA_DIMENSIONS.MeditationHall.height - 150;
    handled = true;
  }

  if (!handled) return null;

  return {
    nextArea: nextArea as any, nextX: nextX_out, nextY: nextY_out, nextLevel: 'Floor', nextDoorwayStep: 0,
    msg: msg || "", isBlocked: false, shouldBark: false, barkMsg: "", isRampStep: false, isDescending: false
  };
};
