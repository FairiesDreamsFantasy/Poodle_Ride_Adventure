/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import {
  TO_ARCADE_X_MIN,
  TO_ARCADE_X_MAX,
  TO_DRESSAGE_Y_MIN,
  TO_DRESSAGE_Y_MAX,
} from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/The_Grand_Gym/GymConstants';

export function handleGymCollision(
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar'
): { isBlocked: boolean; wallDesc: string; msg: string } {
  let isBlocked = false;
  let wallDesc = '';
  let msg = '';

  const dims = PlaceResolverGeneralEngine.getDimensions('TheGrandGym');

  // Benches along the South perimeter
  if (nextY <= 20) {
    isBlocked = true;
    wallDesc = 'Long benches line the south wall, providing a place for viewers to enjoy the gym activities.';
    return { isBlocked, wallDesc, msg };
  }

  // Dynamic Boundary Checks
  if (nextX < 0 || nextX > dims.width || nextY < 0 || nextY > dims.height) {
    const isAtArcadeArch = nextY >= dims.height && nextX >= TO_ARCADE_X_MIN && nextX <= TO_ARCADE_X_MAX;
    const isAtDressageArch = nextX <= 0 && nextY >= TO_DRESSAGE_Y_MIN && nextY <= TO_DRESSAGE_Y_MAX;

    if (isAtArcadeArch || isAtDressageArch) {
      isBlocked = false;
    } else {
      isBlocked = true;
      if (nextY >= dims.height) {
        wallDesc = "You reach the North wall of the gym. It's white with colorful circles. The archway to the arcade is at the far East end.";
      } else if (nextY <= 0) {
        wallDesc = "A long row of benches lines the South wall here. Windows above overlook the Meditation Hall's Library.";
      } else if (nextX >= dims.width) {
        wallDesc = 'The East wall is a solid white surface with shiny colorful circles.';
      } else if (nextX <= 0) {
        if (nextY < TO_DRESSAGE_Y_MIN) {
          wallDesc = 'This segment of the West wall is white with colorful circles. Benches for spectators line the perimeter here.';
        } else if (nextY > TO_DRESSAGE_Y_MAX) {
          wallDesc = 'This segment of the West wall is white with colorful circles. The archway to the Narrow Dressage Gym is in the center.';
        }
      }
    }
  }

  return { isBlocked, wallDesc, msg };
}
