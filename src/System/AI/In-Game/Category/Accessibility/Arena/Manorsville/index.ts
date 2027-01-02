/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Accessibility/Arena/Manorsville/index.ts
 *
 * Modular Accessibility Inspector for Manorsville Exterior Spaces:
 * Front Porch, Back Porch, Red-Brick Sidewalk, Car-Free Street,
 * Garden of Peace, East/West Brick Manor Paths, and Mini Manor exteriors.
 *
 * Strictly zero raw X/Y coordinates and zero room dimensions in Information Input ('i').
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import {
  BACK_PORCH_DESCRIPTIONS,
  FRONT_PORCH_DESCRIPTIONS,
  GARDEN_DESCRIPTIONS,
} from '../../Narration/Rooms/RoomDescriptions';
import {
  MANORSVILLE_PORCH_AHEAD_DESCRIPTION,
  MANORSVILLE_PORCH_BEHIND_DESCRIPTION,
  MANORSVILLE_STREET_BEHIND_DESCRIPTION,
  MANORSVILLE_STREET_EDGE_DESCRIPTION,
} from '@/src/Arena/Manorsville/Description/General';
import { computeBoundaryDistances } from '@/src/System/AI/In-Game/Category/Arena/General';
import {
  normalizeCardinalDirection,
  type ArenaInspectionResult,
  type WallSetDescription,
} from '../Types';

const MANORSVILLE_WALL_PROFILES: Readonly<Record<string, WallSetDescription>> = {
  FrontPorch: {
    North:
      'open front edge of the Front Porch lined with sturdy porch railings and the wide central walkway opening leading out to the red brick sidewalk of Manorsville',
    South:
      'South facade of Rasta-Manor featuring the grand high blue double doors into the Floor Foyer, tall foyer windows, and the welcoming glass sliding doors to the Communal Store to the west',
    East:
      'East end of the Front Porch bordered by porch railings overlooking the brick East Manor Path and the neighboring East estate',
    West:
      'West end of the Front Porch bordered by porch railings overlooking the brick West Manor Path and the neighboring West estate',
    interiorNote: `${FRONT_PORCH_DESCRIPTIONS.START} ${FRONT_PORCH_DESCRIPTIONS.PORCH}`,
  },
  BackPorch: {
    North:
      'North manor wall featuring the connecting doorway into the Meditation Hall and Kitchen alongside the recessed serving cutout window',
    South:
      'South perimeter of the Back Porch bordered by 4-foot brass railings with a centered 20-foot wide opening stepping down into the Garden of Peace',
    East:
      'East wing of the Back Porch featuring sturdy wooden benches, side tables, and a row of three vending machines beneath the 11-degree white solar overhang',
    West:
      'West wing of the Back Porch featuring wooden benches, picnic seating, and tall white structural columns beneath the skylight-lit solar overhang',
    interiorNote: `${BACK_PORCH_DESCRIPTIONS.START} ${BACK_PORCH_DESCRIPTIONS.RAILINGS} ${BACK_PORCH_DESCRIPTIONS.PILLARS}`,
  },
  Sidewalk: {
    North:
      'curb edge of the red brick sidewalk stepping onto the peaceful car-free street of Manorsville, built wide for public transit, delivery trucks, and emergency vehicles',
    South:
      'Front Porch threshold of Rasta-Manor with its pink-and-white checkered ceramic tile floor, overhead skylights, circular LED lamps, and high blue double doors ahead',
    East:
      'long expanse of red brick sidewalk running east along the grand manor super-block',
    West:
      'long expanse of red brick sidewalk running west along the grand manor super-block',
    interiorNote:
      'You are on the red brick sidewalk of Manorsville, bordered by the car-free street to the North and the pink-and-white checkered Front Porch of Rasta-Manor to the South.',
  },
  Street: {
    North:
      'far side of the wide car-free Manorsville street overlooking neighboring grand manors across the roadway',
    South:
      'south curb leading back onto the red brick sidewalk in front of Rasta-Manor',
    East:
      'open car-free asphalt roadway extending east through the super-block',
    West:
      'open car-free asphalt roadway extending west through the super-block',
    interiorNote:
      'You are on the peaceful car-free street of Manorsville, paved for public transit, food and supply deliveries, and emergency vehicles.',
  },
  Garden: {
    North:
      'North manor boundary lined with gentle hanging wind chimes beside the magnificent rainbow glass doors of the Meditation Hall and the brass-railed Back Porch veranda',
    South:
      '40-foot South safety barrier overlooking the running subterranean subway tracks and valley below',
    East:
      'East garden boundary bordered by trimmed shrubs and flowering hedges',
    West:
      'West garden boundary bordered by lush flowerbeds and stone walkways',
    interiorNote: `${GARDEN_DESCRIPTIONS.MAIN} ${GARDEN_DESCRIPTIONS.SOUTH_BARRIER}`,
  },
  WestManorPath: {
    North:
      'North end of the brick West Manor Path opening toward the raised square warp platform',
    South:
      'South end of the brick West Manor Path returning toward the Front Porch and Rasta-Manor grounds',
    East:
      'tall exterior West wall of Rasta-Manor with the doorway back into the Narrow Dressage Gym and Communal Store',
    West:
      'neatly trimmed hedges and lush landscaping bordering the western edge of the manor estate',
  },
  EastManorPath: {
    North:
      'North end of the brick East Manor Path connecting toward the northern grounds and neighboring estates',
    South:
      'South end of the brick East Manor Path returning toward Rasta-Manor and its veranda',
    East:
      'lush landscaping and hedges bordering the eastern edge of the manor estate',
    West:
      'tall exterior East wall of Rasta-Manor',
  },
  MiniFrontPorch: {
    North: 'front porch steps leading out to the Mini Manor red brick sidewalk',
    South: 'entrance doorway into the Mini Manor',
    East: 'East railing of the Mini Front Porch',
    West: 'West railing of the Mini Front Porch',
  },
  MiniBackPorch: {
    North: 'back doorway leading into the Mini Manor',
    South: 'steps leading out into the Mini Garden',
    East: 'East railing of the Mini Back Porch',
    West: 'West railing of the Mini Back Porch',
  },
  MiniGarden: {
    North: 'Mini Back Porch and manor facade',
    South: 'southern garden hedge',
    East: 'eastern garden hedge',
    West: 'western garden hedge',
  },
  MiniSidewalk: {
    North: 'curb bordering the Mini Street',
    South: 'ceramic-tiled Mini Front Porch ahead',
    East: 'red brick sidewalk continuing east',
    West: 'red brick sidewalk continuing west',
  },
  MiniStreet: {
    North: 'far curb of the car-free street',
    South: 'red brick sidewalk leading back to the Mini Manor',
    East: 'car-free roadway heading east',
    West: 'car-free roadway heading west',
  },
};

export function getManorsvilleWallProfile(area: string): WallSetDescription | null {
  return MANORSVILLE_WALL_PROFILES[area] || null;
}

export function inspectManorsvilleExterior(state: GameState): ArenaInspectionResult | null {
  const { area, gridX, gridY, direction } = state;
  const profile = MANORSVILLE_WALL_PROFILES[area];
  if (!profile) return null;

  const facing = normalizeCardinalDirection(direction);
  const dists = computeBoundaryDistances(gridX, gridY, area);

  // Specific architectural inspection for Front Porch
  if (area === 'FrontPorch') {
    if (facing === 'South') {
      if (gridX >= 3940 && gridX <= 4060) {
        return {
          tier: 'room_feature',
          text: 'Ahead on the South wall are the grand high blue double doors leading into the Floor Foyer of Rasta-Manor, framed by tall foyer windows. Underfoot is pink-and-white checkered ceramic tile beneath the skylight-lit overhang with three circular LED lamps.',
        };
      }
      if (gridX >= 1450 && gridX <= 2550) {
        return {
          tier: 'room_feature',
          text: 'Ahead on the South facade are the welcoming glass sliding doors and high-clearance rainbow-patterned roll-up delivery gate of the Communal Store, bordered by pink-and-white checkered ceramic porch flooring.',
        };
      }
      return {
        tier: 'wall_or_boundary',
        text: `You are facing the ${profile.South}. Underfoot is pink-and-white checkered ceramic tile under a solid overhang featuring three circular LED lamps and 75 skylights.`,
      };
    }
    if (facing === 'North') {
      return {
        tier: dists.North <= 30 ? 'room_feature' : 'wall_or_boundary',
        text: `You are facing the ${profile.North}. Ahead lies the red brick sidewalk and the peaceful car-free street of Manorsville.`,
      };
    }
    return {
      tier: 'wall_or_boundary',
      text: `You are facing the ${profile[facing]}. The Front Porch features pink-and-white checkered ceramic tile flooring beneath a solid overhang with three circular LED lamps and 75 skylights.`,
    };
  }

  // Specific architectural inspection for Back Porch
  if (area === 'BackPorch') {
    if (facing === 'South' && gridX >= 3980 && gridX <= 4020) {
      return {
        tier: 'room_feature',
        text: 'Ahead is the centered 20-foot wide opening in the 4-foot brass railings leading out from the white ceramic-tiled Back Porch into the Garden of Peace.',
      };
    }
    if (facing === 'North' && gridX >= 3940 && gridX <= 4060) {
      return {
        tier: 'room_feature',
        text: 'Ahead on the North wall is the connecting doorway into the Meditation Hall and Kitchen alongside the recessed serving cutout window. Overhead is the 11-degree white solar overhang with 15 solar panels, 20 skylights, and 10 lamps.',
      };
    }
    if (facing === 'East' || facing === 'West') {
      return {
        tier: 'room_feature',
        text: `You are facing the ${profile[facing]}. White ceramic tiles stretch underfoot beside wooden benches, a picnic table, side tables, 200 tall white columns, and 4-foot brass perimeter railings.`,
      };
    }
    return {
      tier: 'wall_or_boundary',
      text: `You are facing the ${profile[facing]}. The Back Porch has white ceramic tile flooring, 4-foot brass railings, and an 11-degree white overhang equipped with 15 solar panels, 20 skylights, and 10 lamps.`,
    };
  }

  // Specific inspection for Sidewalk
  if (area === 'Sidewalk') {
    if (facing === 'South') {
      return {
        tier: 'room_feature',
        text: `${MANORSVILLE_PORCH_AHEAD_DESCRIPTION} Underfoot is the red brick sidewalk of Manorsville.`,
      };
    }
    if (facing === 'North') {
      return {
        tier: 'room_feature',
        text: `${MANORSVILLE_PORCH_BEHIND_DESCRIPTION} ${MANORSVILLE_STREET_EDGE_DESCRIPTION}`,
      };
    }
    return {
      tier: 'wall_or_boundary',
      text: `You are facing the ${profile[facing]}. To your South is the pink-and-white checkered Front Porch of Rasta-Manor, and to your North is the car-free street.`,
    };
  }

  // Specific inspection for Street
  if (area === 'Street') {
    if (facing === 'South') {
      return {
        tier: 'room_feature',
        text: `${MANORSVILLE_STREET_BEHIND_DESCRIPTION} Ahead is the red brick sidewalk leading onto the Front Porch.`,
      };
    }
    return {
      tier: 'wall_or_boundary',
      text: `You are facing the ${profile[facing]}. ${MANORSVILLE_STREET_EDGE_DESCRIPTION}`,
    };
  }

  // Garden of Peace
  if (area === 'Garden') {
    if (facing === 'South' && dists.South <= 45) {
      return {
        tier: 'room_feature',
        text: `${GARDEN_DESCRIPTIONS.SOUTH_BARRIER} The deep rumble of the running subway reverberates steadily from the tracks far below.`,
      };
    }
    if (facing === 'North' && gridX >= 3940 && gridX <= 4060) {
      return {
        tier: 'room_feature',
        text: 'Ahead to the North hang the gentle wind chimes beside the magnificent rainbow glass doors of the Meditation Hall and the brass-railed Back Porch of Rasta-Manor.',
      };
    }
    return {
      tier: 'wall_or_boundary',
      text: `You are facing the ${profile[facing]}.`,
    };
  }

  return {
    tier: 'wall_or_boundary',
    text: `You are facing the ${profile[facing]}.`,
  };
}
