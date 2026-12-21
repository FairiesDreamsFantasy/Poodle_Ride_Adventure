/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Accessibility/Arena/Allisons_Manor/index.ts
 *
 * Modular Accessibility Inspector for Allison's Manor, all Allison's Warp Rooms,
 * Barn, Decision Zone, and Pablot's Farm & Pony Field.
 * Strictly zero raw X/Y coordinates or room dimensions in Information Input ('i').
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import {
  normalizeCardinalDirection,
  type ArenaInspectionResult,
  type WallSetDescription,
} from '../Types';

const ALLISONS_MANOR_WALL_PROFILES: Readonly<Record<string, WallSetDescription>> = {
  AllisonsPorch: {
    North: "grand entrance doors leading into Allison's Foyer",
    South: "ornate red brass-and-steel manor gate adorned with yellow flowers, green vines, and brown twigs leading toward Allison's Decision Zone",
    East: "East end of Allison's grand white porch lined with rails",
    West: "West end of Allison's grand white porch overlooking the estate grounds",
  },
  AllisonsFoyer: {
    North: 'North polished-marble foyer wall leading toward the estate gardens',
    South: "South wall with the grand double entrance doors opening onto Allison's Porch",
    East: 'East wall featuring doors to the Southeast Warp Room and the Restaurant-Communal Dining Facility',
    West: "West wall featuring entrances to Allison's Store and the Northwest Corner Ramps ascending to the upper floors",
  },
  Allisons2ndFloor: {
    North: 'North 2nd-floor gallery overlook framed by polished oak railings',
    South: 'South gallery wall with doorways to the Tea Room, Manor Key table, and the Statue of the Boy and Dog',
    East: 'East oak-trimmed gallery wall with tables and shimmering Rainbow Coins along the Tea Room perimeter',
    West: 'West staircase and ramp landing connecting to the Foyer and 3rd Floor',
  },
  Allisons3rdFloor: {
    North: 'North vaulted loft wall illuminated by tall skylight corridors',
    South: 'South loft wall overlooking the upper gallery',
    East: 'East vaulted corridor leading toward the rooftop stairway',
    West: 'West loft wall featuring the yellow-bordered red-violet pull-down wall lever',
  },
  AllisonsRooftop: {
    North: 'North panoramic rooftop perimeter railing open to the Manorsville sky',
    South: 'South rooftop railing overlooking the front manor gardens',
    East: 'East rooftop terrace area where a brass figurine of a fairy queen rests',
    West: 'West rooftop terrace walkway with stairwell access down to the 3rd Floor',
  },
  AllisonsStore: {
    North: "North retail shelves stocked with riding gear and goods inside Allison's Store",
    South: "South wall featuring the large glass door revealing chiming cash registers and busy staff returning to Allison's Foyer",
    East: "East display aisles of Allison's Store",
    West: "West display counters of Allison's Store",
  },
  AllisonsRestaurant: {
    North: 'North open-kitchen counter where Rastafarian cooks prepare fresh meals',
    South: 'South dining hall wall lined with warm communal tables',
    East: 'East doorway stepping out to the Outdoor Restaurant patio',
    West: "West doorway returning into Allison's Foyer",
  },
  AllisonsRestaurantOutdoor: {
    North: 'North trellis border shading the outdoor dining tables',
    South: 'South garden rail overlooking the manor grounds',
    East: 'East patio railing opening toward fresh estate breezes',
    West: 'West doorway returning into the indoor Restaurant-Communal Dining Facility',
  },
  WesternWarpRoom: {
    North: 'North wall featuring the sliding cowboy-themed door',
    South: 'South barn-mural wall beside the pink rocking pony and circular feral cowhide rug',
    East: "East wall featuring Pablo's Pony Field Warp picture framed as a barn door beside a mirror and a red barn-wall separator",
    West: 'West mural wall painted with western ranch scenes',
  },
  AllisonsMountainsWarpRoom: {
    North: 'North wall displaying The Mountain Pass warp picture in a rock-decorated frame beside a mountain-themed separator and wooden table',
    South: 'South mountain-mural wall',
    East: "East wall featuring the entrance door returning to Allison's Manor",
    West: 'West wall painted with sweeping alpine ridges',
  },
  GardenSpecificWarpRoom: {
    North: 'North floral warp wall above the green white-rose garden rug',
    South: 'South doorway returning to the manor corridor',
    East: 'East ceramic-tiled wall painted with blooming vines',
    West: 'West ceramic-tiled wall with botanical medallions',
  },
  SoutheastCoastWarpRoom: {
    North: 'North coastal-mural warp wall',
    South: 'South coastal stone wall',
    East: 'East ocean-view warp portal frame',
    West: "West entrance returning toward Allison's Foyer",
  },
  FuturisticFrenzy: {
    North: 'North luminous neon gateway of Futuristic Frenzy',
    South: 'South return portal wall',
    East: 'East metallic geometric corridor wall',
    West: 'West metallic geometric corridor wall',
  },
  BabylonIsFinallyFallen: {
    North: 'North ceremonial archway above the African vegetation center rug',
    South: 'South return portal wall',
    East: 'East ceramic-tiled commemorative wall',
    West: 'West ceramic-tiled commemorative wall',
  },
  WesternTarsisEffect: {
    North: 'North stone warp corridor wall',
    South: 'South stone warp corridor wall',
    East: "East portal emerging toward Pablot's Farm",
    West: 'West portal returning to the Western Warp Room',
  },
  Barn: {
    North: 'North timber barn wall lined with hay stalls and ramp access to the Barn 2nd Floor',
    South: 'South wall featuring the interactive heavy timber Barn Door',
    East: 'East timber-framed barn wall',
    West: 'West timber-framed barn wall',
  },
  Barn2ndFloor: {
    North: 'North tiled loft wall of the Barn 2nd Floor',
    South: 'South loft railing overlooking the main barn floor',
    East: 'East barn loft window wall',
    West: 'West barn loft wall',
  },
  PablotsFarm: {
    North: "North wooden fence bordering the lush meadows of Pablot's Farm",
    South: 'South ranch fence returning toward the warp trail',
    East: 'East pasture fence stretching toward the pony fields',
    West: 'West pasture fence lined with tall shade trees',
  },
  PablotsPonyField: {
    North: 'North wooden pasture rail bordering the open pony gallop field',
    South: 'South wooden pasture rail',
    East: "East far horizon of Pablot's Pony Field",
    West: 'West gateway returning toward the Western Warp Station',
  },
  AllisonsDecisionZone: {
    North: "honeycomb gate leading onto Allison's Manor Porch",
    South: "pathway leading back toward Maria's Warp Castle",
    East: 'white picket fence bordered by lush trees and bushes',
    West: 'white picket fence bordered by lush trees and bushes',
  },
};

export function getAllisonsManorWallProfile(area: string): WallSetDescription | null {
  return ALLISONS_MANOR_WALL_PROFILES[area] || null;
}

export function inspectAllisonsManor(state: GameState): ArenaInspectionResult | null {
  const profile = ALLISONS_MANOR_WALL_PROFILES[state.area];
  if (!profile) return null;
  const facing = normalizeCardinalDirection(state.direction);
  return {
    tier: 'wall_or_boundary',
    text: `You are facing the ${profile[facing]}.`,
  };
}
