/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';

export interface CollisionResult {
  isBlocked: boolean;
  wallDesc: string;
}

const NORTH_ARCADE_DOOR_HALF_WIDTH = 20;

/**
 * Handles collision logic specifically for the Grand Dining Room.
 * Uses dimension-derived bounds from AREA_DIMENSIONS with independent X/Y checks
 * so corner steps never clip and valid doorway openings pass cleanly to transitions.
 */
export const handleGrandDiningRoomCollision = (
  nextX: number,
  nextY: number
): CollisionResult => {
  const currentDims = AREA_DIMENSIONS['GrandDiningRoom'];
  const centerX = Math.floor(currentDims.width / 2);
  let isBlocked = false;
  let wallDesc = "";

  const isAtNorthArcadeDoor =
    nextY >= currentDims.height &&
    nextX >= centerX - NORTH_ARCADE_DOOR_HALF_WIDTH &&
    nextX <= centerX + NORTH_ARCADE_DOOR_HALF_WIDTH;

  if (nextX < 0) {
    isBlocked = true;
    wallDesc = "The West wall of the Grand Dining Room is adorned with fine tapestries.";
  } else if (nextX > currentDims.width) {
    isBlocked = true;
    wallDesc = "The East wall features grand windows overlooking the garden.";
  }

  if (nextY < 0) {
    isBlocked = true;
    wallDesc = "The South wall leads back towards the main corridor.";
  } else if (nextY > currentDims.height && !isAtNorthArcadeDoor) {
    isBlocked = true;
    wallDesc = "The North wall is where the grand fireplace stands.";
  }

  return { isBlocked, wallDesc };
};

