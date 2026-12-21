/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Accessibility/Arena/Adventure_House/index.ts
 *
 * Modular Accessibility Inspector for all 7 rooms of the Adventure House.
 * Strictly zero raw X/Y coordinates or room dimensions in Information Input ('i').
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import {
  normalizeCardinalDirection,
  type ArenaInspectionResult,
  type WallSetDescription,
} from '../Types';

const ADVENTURE_HOUSE_WALL_PROFILES: Readonly<Record<string, WallSetDescription>> = {
  AdventureHouseFoyer: {
    North: 'North wall featuring the sturdy brown front door, with a large rocking goat with pink horns and hooves nearby',
    South: 'South wall with the doorway into the long Adventure House Hallway and the statue of a yellow kangaroo reading a book beside it',
    East: 'smooth white East wall illuminated by multi-colored circular ceiling lights',
    West: 'smooth white West wall illuminated by multi-colored circular ceiling lights above the black-and-red checkered floor',
  },
  AdventureHouseHallway: {
    North: 'North end of the hallway opening into the Adventure House Tea Room through a matching brown door',
    South: 'South end of the hallway returning into the Adventure House Foyer',
    East: 'long polished East hallway wall',
    West: 'long polished West hallway wall',
  },
  AdventureHouseTeaRoom: {
    North: 'light-green North tea room wall with the passage toward the narrow hallway',
    South: 'South wall with the doorway returning to the Adventure House Hallway',
    East: 'light-green East wall beside four tea tables where guests enjoy tea and a baby rocks on a red-and-white rocking horse',
    West: 'light-green West wall above the white ceramic tile floor',
  },
  AdventureHouseNarrowHallway: {
    North: 'North doorway leading into the Adventure House Music Room',
    South: 'South doorway returning to the Adventure House Tea Room',
    East: 'soft cream-colored East wall with dimmed wall sconces above the green carpet',
    West: 'soft cream-colored West wall with dimmed wall sconces above the green carpet',
  },
  AdventureHouseMusicRoom: {
    North: 'dark blue North wall leading out toward the Adventure House Bridge Hallway',
    South: 'dark blue South wall returning to the Narrow Hallway',
    East: 'dark blue East wall echoing classical piano melodies from the center grand piano',
    West: 'dark blue West wall reflecting warm light off the polished wood floor',
  },
  AdventureHouseBridgeHallway: {
    North: 'North portal continuing into the Adventure House Trench Hallway',
    South: 'South portal returning to the Adventure House Music Room',
    East: '12-foot high East bridge safety barrier with open windows letting in the lively sounds of the town below',
    West: '12-foot high West bridge safety barrier overlooking the town rooftops below',
  },
  AdventureHouseTrenchHallway: {
    North: 'North exit of the three-lane Trench Hallway leading out toward the Adventure Path',
    South: 'South entrance returning to the Bridge Hallway',
    East: 'solid blue East trench wall beneath overhead gardens where distant barks of a Bulldog and a Yellow Poodle echo',
    West: 'solid blue West trench wall beside the white-and-green checkered ceramic three-lane floor',
  },
};

export function getAdventureHouseWallProfile(area: string): WallSetDescription | null {
  return ADVENTURE_HOUSE_WALL_PROFILES[area] || null;
}

export function inspectAdventureHouse(state: GameState): ArenaInspectionResult | null {
  const profile = ADVENTURE_HOUSE_WALL_PROFILES[state.area];
  if (!profile) return null;
  const facing = normalizeCardinalDirection(state.direction);
  return {
    tier: 'wall_or_boundary',
    text: `You are facing the ${profile[facing]}.`,
  };
}
