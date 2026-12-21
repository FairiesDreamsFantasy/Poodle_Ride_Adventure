/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { GRAND_PLAYGROUND_OBSTACLES } from '@/src/System/Engine/Core/O/Obstacles';
import {
  PLAYGROUND_WARP_X_MIN_SKY,
  PLAYGROUND_WARP_Y_LOW_MIN,
  PLAYGROUND_WARP_Y_LOW_MAX,
  PLAYGROUND_WARP_Y_HIGH_MIN,
  PLAYGROUND_WARP_Y_HIGH_MAX,
} from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Foyer/FoyerConstants';

const PLAYGROUND_SPEC = {
  skyPerimeterWidth: 90,
  eastFloorArchwayY: { min: 410, max: 430 },
  eastSkyArchwayY: { min: 1320, max: 1340 },
  westCommunalDoorHalfWidth: 10,
  southWestOpeningMaxX: 10,
  southEastOpeningSpan: 10,
  cornerDoorSpan: 20,
} as const;

export function handleTheGrandPlaygroundCollision(
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar'
): { isBlocked: boolean; wallDesc: string; msg: string } {
  let isBlocked = false;
  let wallDesc = "";
  let msg = "";

  const width = AREA_DIMENSIONS.TheGrandPlayground.width;
  const height = AREA_DIMENSIONS.TheGrandPlayground.height;
  const centerY = Math.floor(height / 2);

  // Sky Level Perimeter Walkway (90 feet wide)
  if (level === 'Sky') {
    const pw = PLAYGROUND_SPEC.skyPerimeterWidth;
    const inPerimeter = nextX <= pw || nextX >= width - pw || nextY <= pw || nextY >= height - pw;

    // Ramp transition zone anchored to FoyerConstants
    const onRampArea =
      nextX >= PLAYGROUND_WARP_X_MIN_SKY &&
      ((nextY >= PLAYGROUND_WARP_Y_LOW_MIN && nextY <= PLAYGROUND_WARP_Y_LOW_MAX) ||
        (nextY >= PLAYGROUND_WARP_Y_HIGH_MIN && nextY <= PLAYGROUND_WARP_Y_HIGH_MAX));

    if (!inPerimeter && !onRampArea) {
      isBlocked = true;
      wallDesc = `A glass barrier with a shiny brass rail prevents you from falling into the center of the playground. The perimeter walkway is ${pw} feet wide here.`;
    }
  }

  // Obstacles
  GRAND_PLAYGROUND_OBSTACLES.forEach((obs) => {
    if (obs.id === 'playground_ramp_railing_left' || obs.id === 'playground_ramp_railing_right') {
      const isTopLanding = nextY >= height - PLAYGROUND_SPEC.cornerDoorSpan && nextY <= height;
      const isBottomLanding =
        nextY >= PLAYGROUND_SPEC.eastSkyArchwayY.min && nextY <= PLAYGROUND_SPEC.eastSkyArchwayY.max;
      if (isTopLanding || isBottomLanding) return;
    }

    if (obs.isWall) {
      if (obs.xMin === obs.xMax) {
        if (((gridX < obs.xMin && nextX >= obs.xMin) || (gridX > obs.xMin && nextX <= obs.xMin)) && nextY >= obs.yMin && nextY <= obs.yMax) {
          isBlocked = true;
          wallDesc = obs.description;
        }
      } else if (obs.yMin === obs.yMax) {
        if (((gridY < obs.yMin && nextY >= obs.yMin) || (gridY > obs.yMin && nextY <= obs.yMin)) && nextX >= obs.xMin && nextX <= obs.xMax) {
          isBlocked = true;
          wallDesc = obs.description;
        }
      }
    } else if (nextX >= obs.xMin && nextX <= obs.xMax && nextY >= obs.yMin && nextY <= obs.yMax) {
      isBlocked = true;
      wallDesc = obs.description;
    }
  });

  // Boundaries for all levels
  if (nextX < 0 || nextX > width || nextY < 0 || nextY > height) {
    // East wall transitions
    const isAtFloorDoor = nextY >= height - PLAYGROUND_SPEC.cornerDoorSpan && nextY <= height;
    const isAtFloorArchway =
      nextY >= PLAYGROUND_SPEC.eastFloorArchwayY.min && nextY <= PLAYGROUND_SPEC.eastFloorArchwayY.max;
    const isAtSkyArchway =
      nextY >= PLAYGROUND_SPEC.eastSkyArchwayY.min && nextY <= PLAYGROUND_SPEC.eastSkyArchwayY.max;

    // West wall transition to Communal Store (centered at height / 2 ± 10)
    const isAtWestCommunalStoreDoor =
      nextX <= 0 &&
      nextY >= centerY - PLAYGROUND_SPEC.westCommunalDoorHalfWidth &&
      nextY <= centerY + PLAYGROUND_SPEC.westCommunalDoorHalfWidth;

    // South wall openings to West Grand Arcade
    const isAtSouthArcade =
      nextY <= 0 &&
      ((nextX >= 0 && nextX <= PLAYGROUND_SPEC.southWestOpeningMaxX) ||
        (nextX >= width - PLAYGROUND_SPEC.southEastOpeningSpan && nextX <= width));

    // North wall transition to 2nd Floor
    const isAtSecondFloorWarp = nextY >= height && nextX >= width - PLAYGROUND_SPEC.cornerDoorSpan;

    if (
      (nextX >= width && (isAtFloorDoor || isAtFloorArchway || isAtSkyArchway)) ||
      isAtWestCommunalStoreDoor ||
      isAtSouthArcade ||
      isAtSecondFloorWarp
    ) {
      isBlocked = false;
    } else {
      isBlocked = true;
      if (wallDesc === "") {
        if (nextX <= 0) {
          wallDesc = `You have reached the West wall of the Playground. Centered at ${centerY} feet are welcoming glass sliding doors leading West to the Communal Store.`;
        } else if (nextX >= width) {
          if (level === 'Sky') {
            if (nextY < PLAYGROUND_SPEC.eastSkyArchwayY.min) {
              wallDesc = `A solid ${PLAYGROUND_SPEC.eastSkyArchwayY.min}-foot wall borders the East perimeter walkway of the Grand Playground here.`;
            } else if (nextY > PLAYGROUND_SPEC.eastSkyArchwayY.max) {
              wallDesc = `A solid ${height - PLAYGROUND_SPEC.eastSkyArchwayY.max}-foot wall borders the East perimeter walkway of the Grand Playground here.`;
            } else {
              wallDesc = "A solid wall separates the Playground from the Foyer here.";
            }
          } else {
            wallDesc = "A solid wall separates the Playground from the Foyer here.";
          }
        } else if (nextY >= height) {
          wallDesc = "You have reached the North wall of the Playground.";
        } else if (nextY <= 0) {
          wallDesc = "A solid wall with gold and green horizontal stripes.";
        }
      }
    }
  }

  return { isBlocked, wallDesc, msg };
}

