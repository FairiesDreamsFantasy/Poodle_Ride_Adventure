/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Accessibility/Narration/Rooms/RoomAlgorithms.ts
 *
 * Canonical spatial description & ahead-target algorithms for Rasta-Manor rooms.
 */

import { formatDistance } from '../Position';
import { RUGGED_PLAY_FIELD_DESCRIPTIONS } from './RoomDescriptions';

// --- Floor Foyer Algorithms ---
export const getFloorFoyerSWRectangleDescription = (
  gridX: number,
  gridY: number,
  paces: number
): string => {
  return `You are at ${gridX}x, ${gridY}y of the Floor Foyer... inside the southwest rectangle beneath the Sky Foyer. Facing north. The cellar entrance is ${formatDistance(paces)} ahead.`;
};

export const getFloorFoyerNorthDoorsAhead = (paces: number): string => {
  return `The high blue doors are ${formatDistance(paces)} ahead.`;
};

export const getFloorFoyerSouthArchwayAhead = (paces: number): string => {
  return `The green and gold striped archway is ${formatDistance(paces)} ahead.`;
};

export const getFloorFoyerWestArchwayAhead = (paces: number): string => {
  return `The archway to the grand playground floor is ${formatDistance(paces)} ahead.`;
};

export const getFoyerBoundaryAhead = (direction: string, paces: number): string => {
  return `The ${direction} boundary is ${formatDistance(paces)} ahead.`;
};

// --- Sky Foyer Algorithms ---
export const getSkyFoyerWestArchwayDescription = (gridX: number, gridY: number): string => {
  const distance = gridX;
  return `You are at ${gridX}x, ${gridY}y of the Sky Foyer. Facing west. The archway to the grand playground's perimeter is ${distance} feet ahead.`;
};

export const getSkyFoyerGlassBarrierAheadDescription = (direction: string): string => {
  if (direction === 'East') {
    return 'A crafted glass barrier is ahead at the 90 feet marker from the west wall.';
  } else if (direction === 'North') {
    return 'A crafted glass barrier is ahead at the 90 feet marker from the south wall.';
  } else if (direction === 'West') {
    return 'A crafted glass barrier is ahead at the 1910 feet marker from the east wall.';
  } else if (direction === 'South') {
    return 'A crafted glass barrier is ahead at the 1910 feet marker from the north wall (precisely 90 feet from the north wall).';
  }
  return 'A crafted glass barrier is ahead.';
};

export const getSkyFoyerBoundaryAhead = (type: string): string => {
  if (type === 'South') {
    return 'Ahead is a crafted description of the south boundary.';
  } else if (type === 'SouthWall') {
    return 'Ahead is a crafted description of the south wall.';
  } else if (type === 'NorthWall') {
    return 'A crafted wall that is ahead.';
  }
  return 'Ahead is a boundary.';
};

// --- Rugged Play Field Algorithms ---
export const getRuggedPlayFieldDescription = (
  x: number,
  y: number,
  direction: string
): string => {
  if (x <= 10) return 'You are at the West wall of the Rugged Play Field.';
  if (x >= 1990) return 'You are at the East wall of the Rugged Play Field.';
  if (y <= 10)
    return 'You are at the South wall of the Rugged Play Field. The pink and white archway to the Simulated Garden Area is here.';
  if (y >= 1990)
    return 'You are at the North wall of the Rugged Play Field. The green and gold striped archway leads back to the Foyer.';

  return `You are in the Rugged Play Field with ceramic tile flooring and a plush center rug. ${RUGGED_PLAY_FIELD_DESCRIPTIONS.MAIN || ''}`;
};

export const getRuggedPlayFieldAhead = (
  x: number,
  y: number,
  direction: string
): string => {
  if (direction === 'North') {
    const dist = 2000 - y;
    if (x >= 990 && x <= 1010)
      return `The archway back to the Foyer is ${formatDistance(dist)} ahead.`;
    return `The North wall is ${formatDistance(dist)} ahead.`;
  }
  if (direction === 'South') {
    if (x >= 990 && x <= 1010)
      return `The pink and white archway to the Simulated Garden Area is ${formatDistance(y)} ahead.`;
    return `The South wall is ${formatDistance(y)} ahead.`;
  }
  if (direction === 'East') return `The East boundary is ${formatDistance(2000 - x)} ahead.`;
  if (direction === 'West') return `The West boundary is ${formatDistance(x)} ahead.`;
  return '';
};

// --- Simulated Garden Area Algorithms ---
export const getSimulatedGardenAreaDescription = (
  x: number,
  y: number,
  direction: string
): string => {
  if (x <= 10)
    return 'You are at the West wall of the Simulated Garden Area. The walls are beautifully decorated with garden scene paintings.';
  if (x >= 1990)
    return "You are at the East wall of the Simulated Garden Area. 100 circular windows with brass trim overlook the manor's dining facilities.";
  if (y <= 10)
    return 'You are at the South wall of the Simulated Garden Area. The 20-foot wide sliding door with Japanese and Ethiopian windows leads to the Meditation Hall.';
  if (y >= 1990)
    return 'You are at the North wall of the Simulated Garden Area. The pink and white striped archway leads to the Rugged Play Field.';

  return `You are in the Simulated Garden Area with ceramic tile flooring, garden scene paintings along the West wall, and 100 circular brass-trimmed windows along the East wall.`;
};

export const getSimulatedGardenAreaAhead = (
  x: number,
  y: number,
  direction: string
): string => {
  if (direction === 'North') {
    const dist = 2000 - y;
    if (x >= 990 && x <= 1010)
      return `The pink and white archway to the Rugged Play Field is ${formatDistance(dist)} ahead.`;
    return `The North wall is ${formatDistance(dist)} ahead.`;
  }
  if (direction === 'South') {
    if (x >= 990 && x <= 1010)
      return `The sliding door to the Meditation Hall is ${formatDistance(y)} ahead.`;
    return `The South wall is ${formatDistance(y)} ahead.`;
  }
  if (direction === 'East') return `The East boundary is ${formatDistance(2000 - x)} ahead.`;
  if (direction === 'West') return `The West boundary is ${formatDistance(x)} ahead.`;
  return '';
};

// --- Meditation Hall & Library Algorithms ---
export const getMeditationHallDescription = (
  x: number,
  y: number,
  direction: string
): string => {
  if (y <= 10)
    return 'You are at the South wall of the Meditation Hall. Magnificent rainbow glass doors lead to the Garden of Peace.';
  if (y >= 1990)
    return 'You are at the North wall of the Meditation Hall. The Tarsis sliding door leads to the Simulated Garden Area.';

  return `You are in the serene hardwood Meditation Hall with the Tarsis sliding door to the North and rainbow glass doors to the South.`;
};

export const getMeditationHallAhead = (
  x: number,
  y: number,
  direction: string
): string => {
  if (direction === 'North') {
    const dist = 2000 - y;
    if (x >= 990 && x <= 1010)
      return `The Simulated Garden Area is ${formatDistance(dist)} ahead.`;
    return `The North wall is ${formatDistance(dist)} ahead.`;
  }
  if (direction === 'South') {
    if (x >= 990 && x <= 1010)
      return `The Back Porch and Garden are ${formatDistance(y)} ahead.`;
    return `The South wall is ${formatDistance(y)} ahead.`;
  }
  if (direction === 'East') return `The East boundary is ${formatDistance(2000 - x)} ahead.`;
  if (direction === 'West') {
    if (y >= 1 && y <= 20)
      return `The archway leading to the Meditation Hall's Library is ${formatDistance(x)} ahead.`;
    return `The West boundary is ${formatDistance(x)} ahead.`;
  }
  return '';
};

export const getLibraryDescription = (
  x: number,
  y: number,
  direction: string
): string => {
  return `You are in the Meditation Hall's Library. Polished wood shelves line the North wall, archways open East and West, and the double steel Librarian Door stands at the South center.`;
};

export const getLibraryAhead = (x: number, y: number, direction: string): string => {
  if (direction === 'East') {
    if (y >= 1 && y <= 20)
      return `The archway back to the Meditation Hall is ${formatDistance(200 - x)} ahead.`;
  }
  if (direction === 'West')
    return `The West boundary towards the Lobby is ${formatDistance(x)} ahead.`;
  return 'The boundary is ahead.';
};

// --- Playground & Arcade Algorithms ---
export const getPlaygroundDescription = (
  x: number,
  y: number,
  direction: string,
  level: string
): string => {
  const isSky = level === 'Sky';
  const name = isSky ? 'Sky Playground Perimeter' : 'Grand Indoor Playground';
  return `You are in the ${name}, bordered by ceramic-tiled perimeters and archways linking the manor's west wing.`;
};

export const getPlaygroundAhead = (
  x: number,
  y: number,
  direction: string,
  level: string
): string => {
  if (level === 'Floor') {
    if (direction === 'South') {
      if (x <= 10)
        return 'Ahead is an archway to the west grand arcade crafted at the 1 foot marker.';
      if (x >= 1980) return 'Ahead is the west grand arcade and archway.';
    }
    if (direction === 'North' && x >= 1980)
      return "Ahead is a ramp to the grand playground's perimeter walkway (660 feet from the north wall).";
    if (direction === 'East' && y >= 1980)
      return 'The archway to the Floor Foyer is ahead.';
  }
  return 'The boundary is ahead.';
};

export const getArcadeDescription = (
  name: string,
  x: number,
  y: number,
  direction: string
): string => {
  return `You are in the ${name}, lined with brass-trimmed portals and arcade cabinets.`;
};

export const getArcadeAhead = (
  name: string,
  x: number,
  y: number,
  direction: string
): string => {
  if (name === 'West Grand Arcade') {
    if (direction === 'South' && x >= 1980) return 'The archway to the gym is ahead.';
    if (direction === 'North' && x >= 1980)
      return 'The archway to the grand indoor playground is ahead.';
    if (direction === 'East' && y >= 990 && y <= 1010)
      return 'The archway to the Rugged Play Field is ahead.';
  }
  return 'The boundary is ahead.';
};

// --- Gym Algorithms ---
export const getGymDescription = (
  name: string,
  x: number,
  y: number,
  direction: string
): string => {
  return `You are in ${name}, a sprung-hardwood equestrian dressage and training arena.`;
};

export const getGymAhead = (
  name: string,
  x: number,
  y: number,
  direction: string
): string => {
  if (name === 'The Grand Gym') {
    if (direction === 'North' && x >= 1980) return 'The west grand arcade archway is ahead.';
    if (direction === 'West' && y >= 990 && y <= 1010)
      return 'The archway leading to narrow dressage gym is ahead.';
  }
  if (name === 'Narrow Dressage Gym') {
    if (direction === 'East' && y >= 990 && y <= 1010) return 'The grand gym archway is ahead.';
    if (direction === 'West' && y >= 990 && y <= 1010)
      return 'The door to the west side brick path is ahead.';
  }
  return 'The barrier is ahead.';
};
