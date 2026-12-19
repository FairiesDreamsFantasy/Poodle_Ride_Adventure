import { handleWesternWarpRoomCollision } from '@/src/Warp_Houses/Allisons_Manor/Manor/1st_Floor/Western_Specific_Warp_Station/WesternWarpRoomCollision';
import { handleGardenWarpRoomCollision } from '@/src/Warp_Houses/Allisons_Manor/Manor/1st_Floor/Garden_Specific_Warp_Room/GardenWarpRoomCollision';
import { handleSoutheastCoastWarpRoomCollision } from '@/src/Warp_Houses/Allisons_Manor/Manor/1st_Floor/Southeast_Coast_Warp_Room/SoutheastCoastWarpRoomCollision';
import { handleGardenCollision } from '@/src/System/AI/In-Game/Logic/Garden/GardenCollision';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';

export { handleGardenCollision };

export const ENGINE_PHYSICS_GENERAL = true;

const COMMUNAL_ARCADE_DOOR_Y = { min: 970, max: 1010 } as const;
const WEST_COMMUNAL_SPECTATOR_ARCH_X = { min: 485, max: 499 } as const;

export function handleWarpRoomCollision(area: string, nextX: number, nextY: number, state: any): any {
  const currentDims = AREA_DIMENSIONS[area] || { width: 1000, height: 700 };
  if (area === 'WesternWarpRoom') {
    return handleWesternWarpRoomCollision(nextX, nextY, currentDims);
  }
  if (area === 'GardenWarpRoom') {
    return handleGardenWarpRoomCollision(nextX, nextY, currentDims);
  }
  if (area === 'SoutheastCoastWarpRoom') {
    return handleSoutheastCoastWarpRoomCollision(nextX, nextY, currentDims);
  }
  return null;
}

export function handlePorchCollision(area: string, nextX: number, nextY: number, currentDims?: { width: number; height: number }): any {
  const dims = currentDims || AREA_DIMENSIONS[area] || { width: 1000, height: 150 };
  let isBlocked = false;
  let wallDesc = "";

  if (nextX <= 1) {
    isBlocked = true;
    wallDesc = "The Western railing of the porch blocks your path.";
  } else if (nextX >= dims.width - 1) {
    isBlocked = true;
    wallDesc = "The Eastern railing of the porch blocks your path.";
  }

  if (nextY <= 1) {
    isBlocked = true;
    wallDesc = "The Southern edge of the porch blocks your path.";
  } else if (nextY >= dims.height - 1) {
    isBlocked = false;
  }

  return { isBlocked, wallDesc };
}

export function handleCommunalSpaceCollision(area: string, nextX: number, nextY: number, level: string): any {
  const dims = AREA_DIMENSIONS[area] || { width: 1000, height: 1500 };
  const isEast = area === 'EastCommunalSpace';
  const isWest = area === 'WestCommunalSpace';
  const isSky = level === 'Sky' || level === 'Mezzanine';

  // Exempt valid doorway archways so transition handlers can fire cleanly even during 16-ft gallops
  const isEastCommunalWestDoor =
    isEast && nextX <= 1 && nextY >= COMMUNAL_ARCADE_DOOR_Y.min && nextY <= COMMUNAL_ARCADE_DOOR_Y.max;
  const isWestCommunalEastDoor =
    isWest && nextX >= dims.width - 1 && nextY >= COMMUNAL_ARCADE_DOOR_Y.min && nextY <= COMMUNAL_ARCADE_DOOR_Y.max;
  const isWestCommunalSpectatorArch =
    isWest && isSky && nextY <= 1 && nextX >= WEST_COMMUNAL_SPECTATOR_ARCH_X.min && nextX <= WEST_COMMUNAL_SPECTATOR_ARCH_X.max;

  let isBlocked = false;
  let wallDesc = "";
  const levelLabel = isSky ? "communal mezzanine" : level === 'Cellar' ? "communal cellar" : "communal space";

  if (nextX <= 1 && !isEastCommunalWestDoor) {
    isBlocked = true;
    wallDesc = `The solid mahogany West wall of the ${levelLabel}.`;
  } else if (nextX >= dims.width - 1 && !isWestCommunalEastDoor) {
    isBlocked = true;
    wallDesc = `The glass-paneled East wall of the ${levelLabel}.`;
  }

  if (nextY <= 1 && !isWestCommunalSpectatorArch) {
    isBlocked = true;
    wallDesc = isSky && isWest
      ? "The South railing of the West Communal mezzanine borders the Spectator Area archway (centered at x 485-499)."
      : `The South wall of the ${levelLabel} decorated with portraits.`;
  } else if (nextY >= dims.height - 1) {
    isBlocked = true;
    wallDesc = `The North wall of the ${levelLabel} with a decorative fireplace.`;
  }

  return { isBlocked, wallDesc };
}

