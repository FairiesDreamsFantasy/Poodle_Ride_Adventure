/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
const WEST_ARCADE_DOOR_SPEC = {
  eastEndArchSpan: 20,
  westOpeningMaxX: 10,
  eastCenterDoorHalfWidth: 10,
  westCommunalDoorY: { min: 970, max: 1010 },
  centerRampHalfWidth: 50,
} as const;

export const handleWestGrandArcadeCollision = (
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: string,
  dims: { width: number; height: number }
) => {
  let isBlocked = false;
  let wallDesc = "";
  const centerY = Math.floor(dims.height / 2);
  const eastEndArchMinX = dims.width - WEST_ARCADE_DOOR_SPEC.eastEndArchSpan;

  // Transition boundaries derived from room dims
  if (nextX < 0 || nextX > dims.width || nextY < 0 || nextY > dims.height) {
    const isAtNorthDoor = nextY >= dims.height && nextX >= eastEndArchMinX && nextX <= dims.width;
    const isAtNorthPlayground =
      nextY >= dims.height && nextX >= 0 && nextX <= WEST_ARCADE_DOOR_SPEC.westOpeningMaxX;
    const isAtSouthDoor = nextY <= 0 && nextX >= eastEndArchMinX && nextX <= dims.width;
    const isAtEastDoor =
      nextX >= dims.width &&
      nextY >= centerY - WEST_ARCADE_DOOR_SPEC.eastCenterDoorHalfWidth &&
      nextY <= centerY + WEST_ARCADE_DOOR_SPEC.eastCenterDoorHalfWidth;
    const isAtWestCommunalDoor =
      nextX <= 0 &&
      nextY >= WEST_ARCADE_DOOR_SPEC.westCommunalDoorY.min &&
      nextY <= WEST_ARCADE_DOOR_SPEC.westCommunalDoorY.max;

    if (isAtNorthDoor || isAtNorthPlayground || isAtSouthDoor || isAtEastDoor || isAtWestCommunalDoor) {
      isBlocked = false;
    } else {
      isBlocked = true;
      if (nextY >= dims.height) wallDesc = "The North wall is solid, except for the archway to the grand indoor playground at the east end and a small opening at the west end.";
      else if (nextY <= 0) wallDesc = "The South wall is solid, except for the archway to the gym at the east end.";
      else if (nextX >= dims.width) wallDesc = "The East wall is solid, with an archway to the rugged play field in the center.";
      else if (nextX <= 0) wallDesc = "The West wall is a solid, elegantly finished surface, with an archway leading West to the West Communal Space.";
    }
  }

  const isOnRamp =
    nextX >= dims.width / 2 - WEST_ARCADE_DOOR_SPEC.centerRampHalfWidth &&
    nextX <= dims.width / 2 + WEST_ARCADE_DOOR_SPEC.centerRampHalfWidth;

  return {
    isBlocked,
    wallDesc,
    isRampStep: isOnRamp,
    isDescending: false,
  };
};

