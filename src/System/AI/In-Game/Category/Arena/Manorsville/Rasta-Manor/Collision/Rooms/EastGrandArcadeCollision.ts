/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';

export interface CollisionResult {
  isBlocked: boolean;
  wallDesc: string;
}

const EAST_ARCADE_DOORS = {
  northBallroomSpan: 20,
  centerDoorHalfWidth: 20,
  eastCommunalY: { min: 970, max: 1005 },
  eastExtensionY: { min: 1002, max: 1018 },
} as const;

/**
 * Handles collision logic specifically for the East Grand Arcade.
 * Uses dimension-derived doorway bounds across all four walls so 16-ft gallops
 * cross doorways cleanly without clipping into solid walls.
 */
export const handleEastGrandArcadeCollision = (
  nextX: number,
  nextY: number
): CollisionResult => {
  const currentDims = AREA_DIMENSIONS['EastGrandArcade'];
  const centerX = Math.floor(currentDims.width / 2);
  const centerY = Math.floor(currentDims.height / 2);
  let isBlocked = false;
  let wallDesc = "";

  if (nextX < 0 || nextX > currentDims.width || nextY < 0 || nextY > currentDims.height) {
    const isAtNorthDoor =
      nextY >= currentDims.height &&
      nextX >= currentDims.width - EAST_ARCADE_DOORS.northBallroomSpan &&
      nextX <= currentDims.width;
    const isAtSouthDoor =
      nextY <= 0 &&
      nextX >= centerX - EAST_ARCADE_DOORS.centerDoorHalfWidth &&
      nextX <= centerX + EAST_ARCADE_DOORS.centerDoorHalfWidth;
    const isAtWestDoor =
      nextX <= 0 &&
      nextY >= centerY - EAST_ARCADE_DOORS.centerDoorHalfWidth &&
      nextY <= centerY + EAST_ARCADE_DOORS.centerDoorHalfWidth;
    const isAtEastDoor =
      nextX >= currentDims.width &&
      ((nextY >= EAST_ARCADE_DOORS.eastCommunalY.min && nextY <= EAST_ARCADE_DOORS.eastCommunalY.max) ||
        (nextY >= EAST_ARCADE_DOORS.eastExtensionY.min && nextY <= EAST_ARCADE_DOORS.eastExtensionY.max));

    if (isAtNorthDoor || isAtSouthDoor || isAtWestDoor || isAtEastDoor) {
      isBlocked = false;
    } else {
      isBlocked = true;
      if (nextY >= currentDims.height) wallDesc = "The North wall is solid, except for the entrance to the Grand Ballroom.";
      else if (nextY <= 0) wallDesc = "The South wall of the East Grand Arcade is a grand, finished surface.";
      else if (nextX >= currentDims.width) wallDesc = "The East wall is solid stone.";
      else if (nextX <= 0) wallDesc = "The West wall is solid stone.";
    }
  }

  return { isBlocked, wallDesc };
};

