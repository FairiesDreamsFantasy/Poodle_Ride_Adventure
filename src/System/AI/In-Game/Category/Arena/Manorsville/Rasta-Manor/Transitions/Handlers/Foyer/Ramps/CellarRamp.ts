/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction, GameState } from '@/src/System/Engine/Core/Types';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import { isNorthward, isSouthward } from '@/src/System/Engine/Core/Utils/Direction';
import {
  CELLAR_FLOOR_WARP_Y_MIN,
  CELLAR_FLOOR_WARP_Y_MAX,
  CELLAR_B1_WARP_Y_MIN,
  CELLAR_B1_WARP_Y_MAX,
  CELLAR_TARCIST_DEPTH,
  CELLAR_TARCIST_TOTAL_STEPS,
  CELLAR_FLOOR_LANDING_Y,
  CELLAR_B1_LANDING_Y,
  CELLAR_DOOR_X_MIN,
  CELLAR_DOOR_X_MAX,
  CELLAR_TARCIST_X_MIN,
  CELLAR_TARCIST_X_MAX
} from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Foyer/FoyerConstants';

export const handleCellarRampTransitions = (
  direction: Direction,
  level: string,
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  doorwayStep: number,
  state: GameState
): TransitionResult | null => {
  const segMinY = Math.min(gridY, nextY);
  const segMaxY = Math.max(gridY, nextY);
  const segMinX = Math.min(gridX, nextX);
  const segMaxX = Math.max(gridX, nextX);
  const stepSizeY = CELLAR_TARCIST_DEPTH / CELLAR_TARCIST_TOTAL_STEPS;

  const isInTarcistCorridorX =
    nextX >= CELLAR_TARCIST_X_MIN &&
    nextX <= CELLAR_TARCIST_X_MAX &&
    segMinX <= CELLAR_TARCIST_X_MAX &&
    segMaxX >= CELLAR_TARCIST_X_MIN &&
    (gridX <= CELLAR_TARCIST_X_MAX + 0.5 || level === 'Cellar');

  // Floor Foyer -> Cellar (Descending North across 50-foot Tarcist zone 1340..1390)
  const overlapsFloorWarp =
    segMinY <= CELLAR_FLOOR_WARP_Y_MAX && segMaxY >= CELLAR_FLOOR_WARP_Y_MIN;
  const isContinuingFloorStep =
    doorwayStep > 0 &&
    gridY >= CELLAR_FLOOR_WARP_Y_MIN - 1 &&
    gridY <= CELLAR_FLOOR_WARP_Y_MAX + 1;

  if (
    level === 'Floor' &&
    isNorthward(direction) &&
    isInTarcistCorridorX &&
    (overlapsFloorWarp || isContinuingFloorStep)
  ) {
    const safeClampedX = Math.min(CELLAR_DOOR_X_MAX, Math.max(CELLAR_DOOR_X_MIN, nextX));
    if (doorwayStep >= CELLAR_TARCIST_TOTAL_STEPS) {
      return {
        nextArea: 'Cellar' as any,
        nextX: safeClampedX,
        nextY: CELLAR_B1_LANDING_Y,
        nextLevel: 'Cellar',
        nextDoorwayStep: 0,
        msg: state.hasAnnouncedCellarRampUsed
          ? ""
          : "You have used the Tarcist teleportation zone to descend to the Cellar.",
        isBlocked: false,
        shouldBark: false,
        barkMsg: "",
        barkCount: 1,
        isRampStep: false,
        isDescending: false
      };
    }

    const stepY = CELLAR_FLOOR_WARP_Y_MIN + doorwayStep * stepSizeY;
    return {
      nextArea: 'Foyer' as any,
      nextX: safeClampedX,
      nextY: stepY,
      nextLevel: 'Floor',
      nextDoorwayStep: doorwayStep + 1,
      msg: "",
      isBlocked: false,
      shouldBark: true,
      barkMsg: "The Poodle Barks Elegantly",
      barkCount: 1,
      isRampStep: true,
      isDescending: true
    };
  }

  // Cellar -> Floor Foyer (Ascending South across 50-foot Tarcist zone 1930..1980)
  const overlapsCellarWarp =
    segMinY <= CELLAR_B1_WARP_Y_MAX && segMaxY >= CELLAR_B1_WARP_Y_MIN;
  const isContinuingCellarStep =
    doorwayStep > 0 &&
    gridY >= CELLAR_B1_WARP_Y_MIN - 1 &&
    gridY <= CELLAR_B1_WARP_Y_MAX + 1;

  if (
    level === 'Cellar' &&
    isSouthward(direction) &&
    isInTarcistCorridorX &&
    (overlapsCellarWarp || isContinuingCellarStep)
  ) {
    const safeClampedX = Math.min(CELLAR_DOOR_X_MAX, Math.max(CELLAR_DOOR_X_MIN, nextX));
    if (doorwayStep >= CELLAR_TARCIST_TOTAL_STEPS) {
      return {
        nextArea: 'Foyer' as any,
        nextX: safeClampedX,
        nextY: CELLAR_FLOOR_LANDING_Y,
        nextLevel: 'Floor',
        nextDoorwayStep: 0,
        msg: state.hasAnnouncedCellarRampUsed
          ? ""
          : "You have used the Tarcist teleportation zone to return to the Floor Foyer.",
        isBlocked: false,
        shouldBark: false,
        barkMsg: "",
        barkCount: 1,
        isRampStep: false,
        isDescending: false
      };
    }

    const stepY = CELLAR_B1_WARP_Y_MAX - doorwayStep * stepSizeY;
    return {
      nextArea: 'Cellar' as any,
      nextX: safeClampedX,
      nextY: stepY,
      nextLevel: 'Cellar',
      nextDoorwayStep: doorwayStep + 1,
      msg: "",
      isBlocked: false,
      shouldBark: true,
      barkMsg: "The Poodle Barks Elegantly",
      barkCount: 1,
      isRampStep: true,
      isDescending: false
    };
  }

  return null;
};
