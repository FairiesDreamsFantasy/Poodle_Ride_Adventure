/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';

export interface CollisionResult {
  isBlocked: boolean;
  wallDesc: string;
}

const EMPLOYEE_DOOR_HEIGHT_FEET = 8.0;
const EMPLOYEE_DOOR_Y = { min: 485, max: 515 } as const;

/**
 * Standardized standing head heights (feet) for crafted & legacy poodles.
 * Respects Head Stability: crafted poodles keep their head locked and upright regardless of rider lean.
 */
const POODLE_HEAD_HEIGHT_FEET: Record<string, number> = {
  'Abigay Rose Kone': 10.0,
  'Anninne-Amelia Rose Julisus': 10.5,
  'Dymond Daisy Qin-Reynolds': 8.5,
  'Abigail Marigold Kenyatta': 8.0,
  'Legacy Poodle': 7.25,
  'legacy': 7.25,
};

/**
 * Shared scientific clearance check for the 8-foot East doorway to Employees' Living Quarters.
 * Respects Head Stability: crafted poodles keep their majestic head upright regardless of rider lean.
 */
export const checkEmployeeDoorClearance = (state?: any): CollisionResult => {
  const animal: string | null = state ? state.ridingAnimal : null;
  const isRiding = Boolean(animal && animal !== "");

  if (!isRiding) {
    return { isBlocked: false, wallDesc: "" };
  }

  const isLegacy = animal === 'Legacy Poodle' || animal === 'legacy';
  const headHeight = (animal && POODLE_HEAD_HEIGHT_FEET[animal]) || 10.0;

  if (!isLegacy) {
    return {
      isBlocked: true,
      wallDesc: `The 8-foot doorway is too low. You are riding ${animal}, which keeps her majestic head perched locked and upright at ${headHeight} feet as an intentional form of art. Because she does not adjust her head when you lean forward, she cannot pass.`,
    };
  }

  if (state && state.isLeaning) {
    if (headHeight <= EMPLOYEE_DOOR_HEIGHT_FEET) {
      return { isBlocked: false, wallDesc: "" };
    }
    return {
      isBlocked: true,
      wallDesc: `Even with head adjustment, your massive legacy poodle at ${headHeight} feet cannot squeeze through this 8-foot doorway.`,
    };
  }

  return {
    isBlocked: true,
    wallDesc: `The door frame is 8 feet tall. Although your legacy poodle is ${headHeight} feet tall, you must lean forward (duck) to guide her majestic head through safely.`,
  };
};

/**
 * Handles collision logic specifically for the Grand Ballroom.
 * Features solid marble walls and high archways to the Foyer at the Sky level.
 */
export const handleGrandBallroomCollision = (
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar' | 'Mezzanine',
  state?: any
): CollisionResult => {
  const currentDims = AREA_DIMENSIONS['GrandBallroom'];
  let isBlocked = false;
  let wallDesc = "";

  const isSky = level === 'Sky';
  const westSkyNorthArchMin = currentDims.height - 16;
  const westSkyNorthArchMax = currentDims.height - 6;
  const southDoorMinX = currentDims.width - 20;

  // Boundary checks derived from currentDims
  if (nextX < 0 || nextX > currentDims.width || nextY < 0 || nextY > currentDims.height) {
    // Archways to Foyer at Sky level (West wall)
    const isAtWestSkyArchNorth = isSky && nextX <= 0 && nextY >= westSkyNorthArchMin && nextY <= westSkyNorthArchMax;
    const isAtWestSkyArchSouth = isSky && nextX <= 0 && nextY >= 0 && nextY <= 10;

    // South door to East Grand Arcade (Southeast corner)
    const isAtSouthDoor = level === 'Floor' && nextY <= 0 && nextX >= southDoorMinX && nextX <= currentDims.width;

    // East door to Employees' Living Quarters (y=485 to 515)
    const isAtEastDoor =
      level === 'Floor' &&
      nextX >= currentDims.width &&
      nextY >= EMPLOYEE_DOOR_Y.min &&
      nextY <= EMPLOYEE_DOOR_Y.max;

    if (isAtWestSkyArchNorth || isAtWestSkyArchSouth || isAtSouthDoor) {
      isBlocked = false;
    } else if (isAtEastDoor) {
      const clearance = checkEmployeeDoorClearance(state);
      isBlocked = clearance.isBlocked;
      wallDesc = clearance.wallDesc;
    } else {
      isBlocked = true;
      if (nextY >= currentDims.height) wallDesc = "The North wall of the Grand Ballroom is solid marble.";
      else if (nextY <= 0) wallDesc = "The South wall of the Grand Ballroom is solid marble, except for the Southeast archway.";
      else if (nextX >= currentDims.width) wallDesc = "The East wall of the Grand Ballroom is solid marble.";
      else if (nextX <= 0) wallDesc = "The West wall of the Grand Ballroom is solid marble, except for the high archways to the Foyer.";
    }
  }

  return { isBlocked, wallDesc };
};

