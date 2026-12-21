/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Accessibility/Arena/Warp_Houses/index.ts
 *
 * Modular Accessibility Inspector for Wanda's Warp House (and Farm/Barn/Square House wings),
 * Maria's Warp Castle, Selector House, and the StoryBook Pink House.
 * Strictly zero raw X/Y coordinates or room dimensions in Information Input ('i').
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import {
  normalizeCardinalDirection,
  type ArenaInspectionResult,
  type WallSetDescription,
} from '../Types';

const WARP_HOUSES_WALL_PROFILES: Readonly<Record<string, WallSetDescription>> = {
  WandasWarpHouse: {
    North: "North wall of Wanda's Warp House built of solid white bricks with blue mortar, displaying calibrated warp portals (with the pony paths warp relocated to the West themed barn)",
    South: 'South entrance returning to the rainbow-pillared Wanda Platform',
    East: 'solid white brick East wall with blue mortar leading toward the East Brick Hallway',
    West: 'West double sliding doors opening into the West Farm Hallway',
  },
  WandaPlatform: {
    North: "North gate entering Wanda's Warp House",
    South: 'locked South gate overlooking the brick side path',
    East: 'East platform edge framed by a rainbow pillar beneath a clear overhang',
    West: 'West platform edge framed by a rainbow pillar beneath a clear overhang',
  },
  WandaWestFarmHallway: {
    North: 'pristine white wooden fence overlooking pixelated farmland with tall corn and grazing cattle',
    South: 'pristine white wooden fence overlooking a peaceful duck pond with four swimming ducks',
    East: "double sliding doors returning into Wanda's Warp House",
    West: 'rustic wooden gate leading into the Red Barn themed warp house',
  },
  WandaWestBarnWarpHouse: {
    North: "red barn North wall displaying Trinika's pony paths warp on the right and a slotted wooden table on the left decorated with cowboy horse riders and a chicken picture",
    South: 'solid red-painted timber South barn wall',
    East: 'rustic wooden gate returning to the West Farm Hallway',
    West: 'solid timber West wall of the Red Barn',
  },
  WandaEastBrickHallway: {
    North: 'North brick hallway wall with warm sconce lighting',
    South: 'South brick hallway wall',
    East: 'East portal entering the Wanda East Square House',
    West: "West portal returning into Wanda's Warp House",
  },
  WandaEastSquareHouse: {
    North: 'North hardwood-trimmed wall of the Square House featuring calibrated warp murals',
    South: 'South wall of the Square House',
    East: 'East sunlit window wall of the Square House',
    West: 'West doorway returning to the East Brick Hallway',
  },
  MariasWarpCastle: {
    North: "North stone castle wall displaying the large warp picture of Allison's Manor",
    South: "South stone entrance wall of Maria's Warp Castle",
    East: 'strong regal East stone castle wall with arched sconces',
    West: 'strong regal West stone castle wall with arched sconces',
  },
  SelectorHouse: {
    North: 'North wall featuring the teal North Gate to Main Game and the circular African Lion artwork',
    South: 'locked South heavy oak door beside the Flying Astronaut mural',
    East: 'East wall featuring the sliding metallic East Gate to World 1 Level 1 (Do You Remember This) and the Pink Brick Road artwork',
    West: 'West wall featuring West Gate 1 to Rasta-Manor, West Gate 2 to the AI-Generated World 1 Arena, and the futuristic Rocket Ship artwork',
  },
  Selector_House: {
    North: 'North wall featuring the teal North Gate to Main Game and the circular African Lion artwork',
    South: 'locked South heavy oak door beside the Flying Astronaut mural',
    East: 'East wall featuring the sliding metallic East Gate to World 1 Level 1 (Do You Remember This) and the Pink Brick Road artwork',
    West: 'West wall featuring West Gate 1 to Rasta-Manor, West Gate 2 to the AI-Generated World 1 Arena, and the futuristic Rocket Ship artwork',
  },
  PinkHouseFoyer: {
    North: 'North rose-trimmed foyer wall with the doorway leading deeper into the Pink House',
    South: 'South front entrance door of the Pink House',
    East: 'East pastel-pink wall with framed storybook illustrations',
    West: 'West pastel-pink wall above the pink ceramic tile floor',
  },
  PinkHouseTeaRoom: {
    North: 'North wall of the Pink House Tea Room opening toward the Dining Room',
    South: 'South doorway returning to the Pink House Foyer',
    East: 'East sunlit tea room wall lined with delicate floral curtains and tea tables',
    West: 'West tea room wall adorned with porcelain display shelves',
  },
  PinkHouseDiningRoom: {
    North: 'North wall connecting into the Pink House Kitchen',
    South: 'South archway returning to the Pink House Tea Room',
    East: 'East dining wall beside the polished pink-accented banquet table',
    West: 'West dining wall with tall lace-curtained windows',
  },
  PinkHouseKitchen: {
    North: 'North stone-countered kitchen wall with bright copper pots and baking shelves',
    South: 'South doorway returning into the Pink House Dining Room',
    East: 'East pantry wall of the Pink House Kitchen',
    West: 'West sunlit garden window above the kitchen sink',
  },
};

export function getWarpHousesWallProfile(area: string): WallSetDescription | null {
  return WARP_HOUSES_WALL_PROFILES[area] || null;
}

export function inspectWarpHouses(state: GameState): ArenaInspectionResult | null {
  const profile = WARP_HOUSES_WALL_PROFILES[state.area];
  if (!profile) return null;
  const facing = normalizeCardinalDirection(state.direction);
  return {
    tier: 'wall_or_boundary',
    text: `You are facing the ${profile[facing]}.`,
  };
}
