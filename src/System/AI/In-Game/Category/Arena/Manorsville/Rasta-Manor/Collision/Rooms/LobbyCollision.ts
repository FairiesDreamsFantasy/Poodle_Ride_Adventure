/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { LOBBY_WIDTH, LOBBY_HEIGHT, EAST_ARCH_Y_MIN, EAST_ARCH_Y_MAX, ELEVATOR_X_MIN, ELEVATOR_Y_MIN, RAMP_ENCLOSURE_X_MAX, RAMP_ENCLOSURE_Y_MIN, WEST_DOOR_Y_MIN, WEST_DOOR_Y_MAX } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Lobby_Stairway_and_Ramps_Level/LobbyConstants';

export const handleLobbyCollision = (
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: string,
  nextLevel: string,
  state: any
) => {
  const dims = AREA_DIMENSIONS.LobbyStairwayAndRamps;
  let isBlocked = false;
  let barkMsg = "";
  let wallDesc = "";
  let finalNextLevel = nextLevel;
  let finalNextArea = "LobbyStairwayAndRamps";

  const clampedX = Math.max(0, Math.min(dims.width, nextX));
  const clampedY = Math.max(0, Math.min(dims.height, nextY));

  // Access points
  const isAtWestDoor = clampedX <= 1 && clampedY >= WEST_DOOR_Y_MIN && clampedY <= WEST_DOOR_Y_MAX;
  const isAtEastArch = clampedX >= dims.width - 1 && clampedY >= EAST_ARCH_Y_MIN && clampedY <= EAST_ARCH_Y_MAX;
  
  // Boundary check
  if (clampedX <= 1 || clampedX >= dims.width - 1 || clampedY <= 1 || clampedY >= dims.height - 1) {
    if (!isAtWestDoor && !isAtEastArch) {
      isBlocked = true;
      wallDesc = "You have reached the stone wall of the Lobby Stairway and Ramps area.";
    }
  }

  // Elevator Block (NE Corner: 980-1000, 980-1000; West doorway at x=980, y=982..998)
  const insideElevator = gridX >= ELEVATOR_X_MIN && gridY >= ELEVATOR_Y_MIN;
  const enteringElevator = nextX >= ELEVATOR_X_MIN && nextY >= ELEVATOR_Y_MIN;
  const crossingWestElevatorDoor =
    ((gridX < ELEVATOR_X_MIN && nextX >= ELEVATOR_X_MIN) ||
     (gridX >= ELEVATOR_X_MIN && nextX < ELEVATOR_X_MIN)) &&
    nextY >= 982 && nextY <= 998;

  if (enteringElevator && !insideElevator) {
    if (crossingWestElevatorDoor) {
      if (!state?.isElevatorDoorOpen) {
        isBlocked = true;
        wallDesc = "The steel elevator doors are closed. Press Interact to open the elevator.";
      }
    } else {
      isBlocked = true;
      wallDesc = "The solid steel side wall of the elevator shaft blocks your path. The elevator doors face West.";
    }
  }

  if (insideElevator && !enteringElevator) {
    if (!crossingWestElevatorDoor) {
      isBlocked = true;
      wallDesc = "The solid elevator wall blocks you. Exit West through the elevator doors.";
    } else if (state && state.isElevatorDoorOpen === false) {
      isBlocked = true;
      wallDesc = "The elevator doors are closed. Press Interact to open them before exiting West.";
    }
  }

  // Ramps Enclosure (NW Corner: X 1-220, Y 950-1000)
  // Open entry on the East side at X=220 (corridor Y=950..975 lets player choose any of the 4 ramps before heading North at Y>=976)
  if (clampedX <= RAMP_ENCLOSURE_X_MAX && clampedY >= RAMP_ENCLOSURE_Y_MIN) {
      const isEnteringFromSouth = gridY < RAMP_ENCLOSURE_Y_MIN;
      if (isEnteringFromSouth) {
          isBlocked = true;
          barkMsg = "A sturdy brass railing lines the front of the ramp enclosure. The entrance is further East at the 220 feet marker.";
          wallDesc = barkMsg;
      }
  }

  return { 
    isBlocked, 
    wallDesc,
    gridX: isBlocked ? gridX : nextX, 
    gridY: isBlocked ? gridY : nextY, 
    barkMsg,
    nextLevel: finalNextLevel,
    nextArea: finalNextArea
  };
};
