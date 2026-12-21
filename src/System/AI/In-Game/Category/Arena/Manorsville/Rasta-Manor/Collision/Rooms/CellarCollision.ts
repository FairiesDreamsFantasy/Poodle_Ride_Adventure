/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { WALL_CLEARANCE_FEET } from '@/src/System/Engine/Core/Constants/Movement';
import {
  CELLAR_TARCIST_WIDTH,
  CELLAR_B1_WARP_Y_MIN,
  CELLAR_B1_WARP_Y_MAX
} from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Foyer/FoyerConstants';

export const handleCellarCollision = (
  _gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  dims: { width: number, height: number }
) => {
  let isBlocked = false;
  let wallDesc = "";
  let msg = "";

  // Landing Square check (Indigo checked pattern at Northwest corner of Cellar)
  const isAtLanding = nextX <= CELLAR_TARCIST_WIDTH + 0.5 && nextY >= CELLAR_B1_WARP_Y_MAX;
  if (isAtLanding && gridY < CELLAR_B1_WARP_Y_MAX) {
    msg = `You step onto the indigo checked landing square at the northwest corner of the Cellar, where the Cellar Ramp Tarcist (X0-${CELLAR_TARCIST_WIDTH}, Y${CELLAR_B1_WARP_Y_MIN}-${CELLAR_B1_WARP_Y_MAX}) ascends South back up to the Floor Foyer.`;
  }

  // Boiler Room Door (B2 at B1 level visually)
  // Positioned at X: 3-17, Y: 1000
  const isAtBoilerDoor = nextY >= 995 && nextY <= 1005 && nextX >= 3 && nextX <= 17;
  if (isAtBoilerDoor) {
    isBlocked = true;
    wallDesc = "A locked roll-up gate made of steel and brass. A sign on the right says 'Boiler Room' in yellow text on a black background, with a picture of a boiler. This area is restricted to employees.";
  }

  // Southwest Enclosure (X 0-20, Y 0-1000)
  const inSWEnclosure = nextX <= 20 && nextY <= 1000;
  if (inSWEnclosure && !isAtBoilerDoor) {
    if (nextY >= 995 && gridY < 995) {
      isBlocked = true;
      wallDesc = "You've reached the northern wall of the southwest machinery area. The boiler room door is centered here.";
    }
  }

  // Boundary Check with 1ft wall clearance
  if (
    nextX <= WALL_CLEARANCE_FEET ||
    nextX >= dims.width - WALL_CLEARANCE_FEET ||
    nextY <= WALL_CLEARANCE_FEET ||
    nextY >= dims.height - WALL_CLEARANCE_FEET
  ) {
    if (
      nextX < WALL_CLEARANCE_FEET ||
      nextX > dims.width - WALL_CLEARANCE_FEET ||
      nextY < WALL_CLEARANCE_FEET ||
      nextY > dims.height - WALL_CLEARANCE_FEET
    ) {
      isBlocked = true;
      if (nextX <= WALL_CLEARANCE_FEET) {
        wallDesc = "You have reached the West wall of the cellar.";
      } else if (nextY >= dims.height - WALL_CLEARANCE_FEET) {
        wallDesc = "You have reached the North wall of the Cellar. To ascend back to the Floor Foyer, please travel South.";
      } else if (nextY <= WALL_CLEARANCE_FEET) {
        wallDesc = "You have reached the South wall of the cellar.";
      } else if (nextX >= dims.width - WALL_CLEARANCE_FEET) {
        wallDesc = "You have reached the East wall of the cellar.";
      }
    }
  }

  return { isBlocked, wallDesc, msg };
};
