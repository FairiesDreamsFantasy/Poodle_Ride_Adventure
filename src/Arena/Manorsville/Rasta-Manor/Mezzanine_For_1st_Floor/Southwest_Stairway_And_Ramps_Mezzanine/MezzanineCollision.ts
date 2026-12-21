/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { MEZZANINE_WIDTH, MEZZANINE_HEIGHT, ELEVATOR_X_MIN, ELEVATOR_Y_MIN } from '@/src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Southwest_Stairway_And_Ramps_Mezzanine/MezzanineConstants';

export function handleMezzanineCollision(
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  state?: any
): { isBlocked: boolean; wallDesc: string; msg?: string } {
  // Area boundaries
  if (nextX < 0 || nextX > MEZZANINE_WIDTH || nextY < 0 || nextY > MEZZANINE_HEIGHT) {
    return { isBlocked: true, wallDesc: "The wall of the stairway and ramps mezzanine level." };
  }

  // Elevator Shaft (NE Corner: x >= 980, y >= 980; West doorway at y = 982..998)
  const inShaft = nextX >= ELEVATOR_X_MIN && nextY >= ELEVATOR_Y_MIN;
  const wasInShaft = gridX >= ELEVATOR_X_MIN && gridY >= ELEVATOR_Y_MIN;
  const crossingWestElevatorDoor =
    ((gridX < ELEVATOR_X_MIN && nextX >= ELEVATOR_X_MIN) ||
     (gridX >= ELEVATOR_X_MIN && nextX < ELEVATOR_X_MIN)) &&
    nextY >= 982 && nextY <= 998;

  if (inShaft && !wasInShaft) {
    if (crossingWestElevatorDoor) {
      if (!state?.isElevatorDoorOpen) {
        return { isBlocked: true, wallDesc: "The mezzanine elevator doors are closed. Press Interact to open the elevator." };
      }
    } else {
      return { isBlocked: true, wallDesc: "The solid steel wall of the elevator shaft blocks your path. The elevator doors face West." };
    }
  }

  if (wasInShaft && !inShaft) {
    if (!crossingWestElevatorDoor) {
      return { isBlocked: true, wallDesc: "The solid elevator wall blocks you. Exit West through the elevator doors." };
    } else if (state && state.isElevatorDoorOpen === false) {
      return { isBlocked: true, wallDesc: "The elevator doors are closed. Press Interact to open them before exiting West." };
    }
  }

  // Barrier at 220 feet from west wall (North wall 30-foot railing: y >= 976, leaving y=950..975 open as corridor entrance)
  if (Math.abs(nextX - 220) < 4 && nextY >= 976) {
    return { isBlocked: true, wallDesc: "A sturdy brass railing." };
  }

  return { isBlocked: false, wallDesc: "" };
}
