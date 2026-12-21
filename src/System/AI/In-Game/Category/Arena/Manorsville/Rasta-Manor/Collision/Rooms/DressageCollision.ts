/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import {
  TO_GYM_Y_MIN,
  TO_GYM_Y_MAX,
  TO_WEST_Y_MIN,
  TO_WEST_Y_MAX,
} from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Narrow_Dressage_Gym/DressageConstants';

export function handleDressageCollision(
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar'
): { isBlocked: boolean; wallDesc: string; msg: string } {
  let isBlocked = false;
  let wallDesc = '';
  let msg = '';

  const dims = PlaceResolverGeneralEngine.getDimensions('NarrowDressageGym');

  // 1st Floor & Sky Boundary Checks using live resolved room dimensions
  if (nextX < 0 || nextX > dims.width || nextY < 0 || nextY > dims.height) {
    const isAtGymArch = nextX >= dims.width && nextY >= TO_GYM_Y_MIN && nextY <= TO_GYM_Y_MAX;
    const isAtWestDoor = nextX <= 0 && nextY >= TO_WEST_Y_MIN && nextY <= TO_WEST_Y_MAX;
    const isAtSkyNorthArch = level === 'Sky' && nextY >= dims.height && nextX >= 485 && nextX <= 499;
    const isAtSkySouthArch = level === 'Sky' && nextY <= 0 && nextX >= 494 && nextX <= 506;

    if (isAtGymArch || isAtWestDoor || isAtSkyNorthArch || isAtSkySouthArch) {
      isBlocked = false;
    } else {
      isBlocked = true;
      if (nextY >= dims.height) {
        wallDesc = 'The North wall is made of brick. Retractable benches for spectators line the segments flanking the pillars.';
      } else if (nextY <= 0) {
        wallDesc = 'The South wall is made of brick. Retractable benches for spectators line the segments flanking the pillars.';
      } else if (nextX >= dims.width) {
        wallDesc = 'The East wall is brick. The thematic equestrian archway to the Grand Gym is in the center.';
      } else if (nextX <= 0) {
        wallDesc = 'The West wall features grand windows reaching the ceiling. A 20-foot wide door is in the center.';
      }
    }
  }

  return { isBlocked, wallDesc, msg };
}
