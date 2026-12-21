/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction } from '@/src/types';
import { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { MEDITATION_HALL_DESCRIPTIONS } from '@/src/System/AI/In-Game/Category/Accessibility/Narration/Rooms';

export function handleMeditationHallCollision(
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  hasAnnouncedLanding: boolean,
  hasAnnouncedSkyLanding: boolean,
  isDoorOpen: boolean
): { isBlocked: boolean; wallDesc: string; msg: string; nextArea?: GameState['area']; nextX_out?: number; nextY_out?: number; nextDirection?: Direction; setAnnouncedLanding?: boolean; setAnnouncedSkyLanding?: boolean } {
  let isBlocked = false;
  let wallDesc = "";
  let msg = "";
  let nextArea: GameState['area'] | undefined;
  let nextX_out: number | undefined;
  let nextY_out: number | undefined;
  let nextDirection: Direction | undefined;
  let setAnnouncedLanding = false;
  let setAnnouncedSkyLanding = false;

  const width = AREA_DIMENSIONS.MeditationHall.width;
  const height = AREA_DIMENSIONS.MeditationHall.height;
  const doorCenterX = Math.floor(width / 2);
  const doorHalfWidth = 10; // 20-foot wide central doors

  // Boundaries - Clamp to actual grid limits for feature checks
  const clampedX = Math.max(0, Math.min(width, nextX));
  const clampedY = Math.max(0, Math.min(height, nextY));

  // Door/Archway segments centered on room width
  const isAtCentralDoorX = clampedX >= doorCenterX - doorHalfWidth && clampedX <= doorCenterX + doorHalfWidth;
  const isAtWestLibraryArch = clampedY >= 1 && clampedY <= 21;
  const isAtWestAnimalRideDoor = clampedY >= height - 200;

  // Independent X-axis wall checks (prevents corner bypass when hitting X and Y simultaneously)
  if (nextX < 1) {
    if (!isAtWestLibraryArch && !isAtWestAnimalRideDoor) {
      isBlocked = true;
      wallDesc = "The West wall here is made of solid, calming wood. To the right of the archway at the south end, a 12-inch embossed gold label on a blue background reads 'Meditation Hall's Library'. Below it is an embossed orange book with white pages and green paragraph lines. A detailed picture shows a person riding a large white mouse with a pink bow tie among blue flowers and a tea party under a golden sun.";
    } else {
      // Reached an opening without triggering transition (e.g., diagonal/reverse): clamp cleanly at frame
      isBlocked = true;
      wallDesc = isAtWestLibraryArch
        ? "You are right beside the West archway to the Meditation Hall's Library. Face West to enter."
        : "You are right beside the Northwest entrance to the Animal Ride Meditation Room. Face West to enter.";
    }
  } else if (nextX > width - 1) {
    isBlocked = true;
    wallDesc = MEDITATION_HALL_DESCRIPTIONS.EAST_WALL;
  }

  // Independent Y-axis wall checks (North & South walls)
  if (nextY > height - 1) {
    if (isAtCentralDoorX) {
      if (!isDoorOpen) {
        isBlocked = true;
        wallDesc = "The 20-foot wide sliding door to the Simulated Garden Area is currently closed. It is made of steel and brass with beautiful Japanese and Ethiopian themed windows.";
      } else {
        // Reached open North door without facing North (diagonal/reverse): prevent OOB clipping
        isBlocked = true;
        wallDesc = wallDesc || "You are at the open North sliding door to the Simulated Garden Area. Face North to pass through.";
      }
    } else {
      isBlocked = true;
      wallDesc = wallDesc || `The North wall features ${doorCenterX - doorHalfWidth}-foot segments of solid wood on either side of the ${doorHalfWidth * 2}-foot wide door.`;
    }
  } else if (nextY < 1) {
    if (isAtCentralDoorX) {
      // Reached South rainbow door without facing South (diagonal/reverse): prevent OOB clipping
      isBlocked = true;
      wallDesc = wallDesc || "You are at the South rainbow doors leading to the Back Porch. Face South to exit.";
    } else {
      isBlocked = true;
      wallDesc = wallDesc || `The South wall features ${doorCenterX - doorHalfWidth}-foot segments of solid wood on either side of the ${doorHalfWidth * 2}-foot wide door.`;
    }
  }

  // Southwest 20x20 Landing Square (Floor Level - North end of ramp)
  const isLandingSquareFloor = level === 'Floor' && clampedX <= 20 && clampedY >= 180 && clampedY <= 200;
  if (isLandingSquareFloor && !hasAnnouncedLanding) {
    msg = MEDITATION_HALL_DESCRIPTIONS.SKY_RAMP_LANDING;
    setAnnouncedLanding = true;
  }

  // Southwest 20x20 Landing Square (Sky Level - South end of ramp)
  const isLandingSquareSky = level === 'Sky' && clampedX <= 20 && clampedY <= 140;
  if (isLandingSquareSky && !hasAnnouncedSkyLanding) {
    msg = MEDITATION_HALL_DESCRIPTIONS.SKY_LANDING;
    setAnnouncedSkyLanding = true;
  }

  // Sky Level Perimeter Walkway (50 feet wide)
  if (level === 'Sky') {
    const perimeterWidth = 50;
    const inPerimeter = clampedX <= perimeterWidth || clampedX >= width - perimeterWidth || clampedY <= perimeterWidth || clampedY >= height - perimeterWidth;
    
    if (!inPerimeter) {
      isBlocked = true;
      wallDesc = MEDITATION_HALL_DESCRIPTIONS.BARRIER;
    }
  }

  // Ramp Barrier (x20, y141 to x20, y179)
  // This barrier prevents falling off the side of the ramp
  if (level === 'Floor' || level === 'Sky') {
    if (clampedX > 20 && clampedX < 25 && clampedY > 140 && clampedY < 180) {
      isBlocked = true;
      wallDesc = "A safety barrier prevents you from falling off the side of the Sky Ramp.";
    }
  }

  return { isBlocked, wallDesc, msg, nextArea, nextX_out, nextY_out, nextDirection, setAnnouncedLanding, setAnnouncedSkyLanding };
}
