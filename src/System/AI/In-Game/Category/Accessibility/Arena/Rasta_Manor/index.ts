/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Accessibility/Arena/Rasta_Manor/index.ts
 *
 * Modular Accessibility Inspector for all Rasta-Manor interiors:
 * Floor Foyer, Sky Foyer, Rugged Play Field, Simulated Garden Area,
 * Meditation Hall, Library, Animal Ride Meditation Room, Kitchen,
 * Dishwasher Room, Cellar, Cellar Ramp, Boiler Room, Grand Ballroom,
 * Grand Dining Room, Grand Playground, Grand Gym, Narrow Dressage Gym,
 * East & West Grand Arcades, East & West Communal Spaces, Communal Store,
 * Lobby & Mezzanine Stairway/Ramps, Spectator Area, Living Quarters,
 * all 6 1st-Floor Mezzanines, 2nd Floor, and 3rd Floor.
 *
 * Strictly ZERO raw X/Y coordinates or room dimensions in Information Input ('i').
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import {
  CELLAR_DESCRIPTIONS,
  DISHWASHER_DESCRIPTIONS,
  FOYER_DESCRIPTIONS,
  KITCHEN_DESCRIPTIONS,
  MEDITATION_HALL_DESCRIPTIONS,
  RUGGED_PLAY_FIELD_DESCRIPTIONS,
} from '../../Narration/Rooms/RoomDescriptions';
import {
  FOYER_SKY_WARP_Y_MIN,
  RAMP_Y_MAX,
  RAMP_Y_MIN,
  SW_RECT_X_MAX,
  SW_RECT_Y_MAX,
} from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Floor_Foyer';
import { computeBoundaryDistances } from '@/src/System/AI/In-Game/Category/Arena/General';
import {
  normalizeCardinalDirection,
  type ArenaInspectionResult,
  type WallSetDescription,
} from '../Types';

const RASTA_MANOR_WALL_PROFILES: Readonly<Record<string, WallSetDescription>> = {
  Foyer: {
    North: `North wall of the Floor Foyer featuring rainbow horizontal stripes, ${FOYER_DESCRIPTIONS.NORTH_DOOR}, and framed architectural windows overlooking the Front Porch beneath the 45-foot 75-skylight white ceiling`,
    South: `South wall of the Floor Foyer featuring rainbow horizontal stripes, the green-and-gold striped archway to the Rugged Play Field, ${FOYER_DESCRIPTIONS.SOUTH_DOOR}, and ${FOYER_DESCRIPTIONS.SOUTH_WINDOWS}`,
    East: 'East wall of the Floor Foyer finished in vibrant seven-band rainbow horizontal stripes with warm architectural LED lighting and grand doorway access toward the east wing above the pink-and-white ceramic tile floor',
    West: 'West wall of the Floor Foyer featuring rainbow horizontal stripes, the massive mirror, the 19.5-foot brass-railed Sky Ramp ascent, the diamond-patterned Rhino Safety Barrier, and the Cellar Ramp entrance with its 20-foot square mirror mounted on a blue-and-black triangular exterior wall',
  },
  SkyFoyer: {
    North: 'North wall of the Sky Foyer displaying grand upper architectural windows, the relocated Lions Picture, and the Rabbit Carvings beneath the 75-skylight white ceiling',
    South: 'South perimeter of the Sky Foyer with a solid upper wall and 7-foot brass-railed glass safety barrier overlooking the pink-and-white ceramic tile Floor Foyer 25 feet below',
    East: 'East wall of the Sky Foyer adorned with the grand woven tapestry beside the 7-foot brass-railed glass overlook barrier',
    West: 'West perimeter walkway of the Sky Foyer featuring the 19.5-foot Sky Ramp landing, 7-foot brass-railed perimeter glass safety barriers, and the archway to the Grand Playground perimeter',
  },
  RuggedPlayField: {
    North: 'North wall with the green-and-gold striped archway leading back into the Floor Foyer',
    South: 'South wall with the pink-and-white horizontal striped archway leading into the Simulated Garden Area',
    East: 'East wall finished in ceramic tiles with forest accents and arcade portal access',
    West: 'West wall finished in ceramic tiles with forest accents and archway access to the West Grand Arcade',
  },
  SimulatedGardenArea: {
    North: 'North wall featuring a pink-and-white horizontal striped archway leading back to the Rugged Play Field',
    South: 'South wall featuring the 20-foot wide sliding door with Japanese and Ethiopian window panels leading into the Meditation Hall',
    East: 'East wall lined with 100 circular windows trimmed in polished brass overlooking the manor dining wing',
    West: 'West wall beautifully decorated with vibrant garden scene paintings',
  },
  MeditationHall: {
    North: 'North wall featuring the Tarsis sliding door leading back to the Simulated Garden Area',
    South: `South wall featuring ${MEDITATION_HALL_DESCRIPTIONS.SOUTH_DOOR} leading out to the Back Porch and Garden of Peace`,
    East: 'East wall of the serene hardwood Meditation Hall leading toward the Kitchen wing',
    West: 'West wall of the serene Meditation Hall with the archway leading into the Meditation Hall Library',
  },
  MeditationHallLibrary: {
    North: 'North wall lined floor-to-ceiling with polished wooden bookshelves filled with volumes',
    South: 'South wall featuring the double steel Librarian Door fitted with a glowing LED indicator light',
    East: 'East wall with the wide archway returning into the Meditation Hall',
    West: 'West wall with the archway leading toward the Lobby Stairway and Ramps',
  },
  AnimalRideMeditationRoom: {
    North: 'North ceramic-tiled wall of the Animal Ride Meditation Room with gentle acoustic panels',
    South: 'South wall featuring the archway returning to the Meditation Hall',
    East: 'East wall with soft skylight sconces overlooking the hot-pink central meditation rug',
    West: 'West wall with calm meditative artwork and wood trim',
  },
  Kitchen: {
    North: 'North wall of the Kitchen lined with stone counters, shelves, and commercial cookware',
    South: 'South wall with the connecting doorway and serving cutout overlooking the Back Porch',
    East: 'East wall with the wide doorway leading into the Dishwasher Room',
    West: 'West wall with the doorway connecting back to the Meditation Hall',
  },
  DishWasherArea: {
    North: `North wall equipped with commercial dishwashers, insulated hot-water pipes connected to each dishwasher, and a red shutoff valve labeled "Hot water supply On/Off" set to ON. ${DISHWASHER_DESCRIPTIONS.EQUIPMENT}`,
    South: 'South wall lined with heavy stainless-steel commercial sinks and drying racks',
    East: 'East stone-tiled utility wall of the Dishwasher Room',
    West: 'West wall with the doorway leading back into the Kitchen',
  },
  Cellar: {
    North: 'North cellar stone wall featuring the doorway into the Boiler Room and the indigo Cellar Ramp landing ascending back to the Floor Foyer',
    South: 'South stone-and-ceramic wall of Cellar B1 lined with organized storage racks',
    East: 'East cellar wall with neatly arranged manor supply shelving',
    West: 'West cellar wall bordering the lower Cellar Ramp corridor',
  },
  CellarRamp: {
    North: 'North descent along the 19.5-foot wide indigo Cellar Ramp leading down into Cellar B1',
    South: 'South ascent along the Cellar Ramp leading back up to the Floor Foyer landing',
    East: 'East ramp wall featuring the blue-and-black triangular exterior panel with its 20-foot square mirror near the upper entrance',
    West: 'West ramp wall fitted with sturdy safety handrails',
  },
  BoilerRoom: {
    North: 'North stone wall housing warm copper heating manifolds and pressure gauges',
    South: 'South wall with the heavy door returning to Cellar B1',
    East: 'East mechanical bay wall lined with insulated copper steam pipes',
    West: 'West stone utility wall of the Boiler Room',
  },
  GrandBallroom: {
    North: 'North wall of the Grand Ballroom framed by gilded columns and ceremonial arches',
    South: 'South wall with tall acoustic panels reflecting the chandeliers above the polished parquet floor',
    East: 'East wall featuring soaring windows and gilded trim',
    West: 'West wall with grand entry portals connecting to the manor corridor',
  },
  GrandDiningRoom: {
    North: 'North wall of the Grand Dining Room lined with carved wood wainscoting and serving sideboards',
    South: 'South wall connecting toward the Kitchen and manor service wing',
    East: 'East wall featuring tall draped windows overlooking the East estate',
    West: 'West wall with wide archways overlooking the indoor garden corridor',
  },
  TheGrandPlayground: {
    North: 'North wall featuring the long ramp ascending to the Grand Playground Mezzanine walkway',
    South: 'South wall featuring the archway into the West Grand Arcade',
    East: 'East wall featuring the archway leading directly into the Floor Foyer',
    West: 'West wall with glass sliding doors leading into the Communal Store',
  },
  TheGrandGym: {
    North: 'North wall with the wide archway leading back into the West Grand Arcade',
    South: 'South wall of the sprung-hardwood equestrian training arena',
    East: 'East wall lined with equestrian mirrors and distance rails',
    West: 'West wall with the archway leading into the Narrow Dressage Gym',
  },
  NarrowDressageGym: {
    North: 'North wall of the Narrow Dressage Gym lined with dressage letter markers',
    South: 'South wall with viewing gallery windows from the Spectator Area',
    East: 'East wall with the wide archway returning to The Grand Gym',
    West: 'West exterior wall with the access door leading out onto the brick West Manor Path',
  },
  EastGrandArcade: {
    North: 'North arcade wall framed with brass-trimmed portals and bright arcade cabinets',
    South: 'South arcade wall leading toward the southern wing and communal rooms',
    East: 'East wall lined with illuminated rhythm and puzzle cabinets',
    West: 'West wall featuring the archway into the Rugged Play Field',
  },
  WestGrandArcade: {
    North: 'North wall featuring the archway into the Grand Indoor Playground',
    South: 'South wall featuring the archway into The Grand Gym',
    East: 'East wall featuring the archway into the Rugged Play Field',
    West: 'West wall lined with classic rhythm cabinets and brass trim',
  },
  EastCommunalSpace: {
    North: 'North lounge wall with clerestory windows and warm gathering benches',
    South: 'South wall connecting toward the East arcade and dining wing',
    East: 'East wall overlooking the eastern manor grounds',
    West: 'West wall overlooking the central indoor play areas',
  },
  WestCommunalSpace: {
    North: 'North lounge wall with warm wood paneling and seating alcoves',
    South: 'South wall connecting to the west wing corridor',
    East: 'East wall bordering the central manor halls',
    West: 'West wall overlooking the western manor grounds',
  },
  CommunalStore: {
    North: 'North wall with welcoming glass sliding doors to the Front Porch and a high-clearance rainbow-patterned roll-up truck delivery gate trimmed in gold and brass slats',
    South: 'South wall featuring wide windows overlooking the manor gardens',
    East: 'East ceramic-tiled wall with welcoming glass sliding doors leading into The Grand Playground',
    West: 'West ceramic-tiled wall with glass sliding doors leading out to the brick West Manor Path',
  },
  LobbyStairwayAndRamps: {
    North: 'North stone wall with the Northeast corner Lobby Elevator (steel doors) and wide stairways',
    South: 'South wall with brass-railed ramps and the exterior side door leading out to the West Manor Path',
    East: 'East wall connecting back into the Meditation Hall Library and interior corridor',
    West: 'West wall lined with sturdy brass handrails along the ascending mezzanine ramps',
  },
  SouthwestMezzanineStairwayAndRamps: {
    North: 'North mezzanine wall with the Northeast corner elevator doors descending to the Lobby',
    South: 'South overlook wall with tall windows framing the manor grounds',
    East: 'East mezzanine walkway leading toward the Sky Foyer and upper corridors',
    West: 'West wall lined with brass handrails above the carpeted stairwell landing',
  },
  SpectatorArea: {
    North: 'North viewing gallery overlooking the Narrow Dressage Gym through clear panoramic glass',
    South: 'South tiered seating wall for equestrian spectators',
    East: 'East stone gallery wall with brass railings',
    West: 'West stone gallery wall with acoustic paneling',
  },
  EmployeesLivingQuarters: {
    North: 'North wing with tall sunlit windows housing the Arcade Staff Recreation Lounge, Quiet Meditation Nook and Library, and Utility Lobby with steel elevator doors and wooden stairway',
    South: 'South wing with Rasta-accented brick walls housing the Chef and Staff Dining Kitchen with insulated hot-water pipes and red supply valve, Supervisor Quarters, and Laundry and Linen Room',
    East: 'East marble reception foyer centered by a circular Rasta medallion rug with a five-point black star, staff reception desk, sunlit floor-to-ceiling windows, and 8-foot double sliding glass doors',
    West: 'West mahogany wall with 8-foot Rastafari-themed sliding wooden doors connecting to the Grand Ballroom',
  },
  DiningRoomMezzanine: {
    North: 'North elevated gallery wall with wood paneling and chandeliers',
    South: 'South brass-railed glass overlook gazing down onto the Grand Dining Room banquet floor',
    East: 'East mezzanine wall with arched overlook windows',
    West: 'West mezzanine walkway connecting to the central upper gallery',
  },
  EastCommunalSpaceMezzanine: {
    North: 'North stone gallery wall with skylight clerestories',
    South: 'South brass-railed balcony overlooking the East Communal Space below',
    East: 'East panoramic windows looking across Manorsville',
    West: 'West upper walkway connecting toward the central manor galleries',
  },
  WestCommunalSpaceMezzanine: {
    North: 'North stone gallery wall with warm brass wall sconces',
    South: 'South brass-railed balcony overlooking the West Communal Space below',
    East: 'East upper walkway connecting toward the Grand Playground Mezzanine',
    West: 'West panoramic windows looking across the western manor grounds',
  },
  GrandBallroomsMezzanine: {
    North: 'North gilded upper gallery wall beneath sweeping crystal chandeliers',
    South: 'South brass-and-glass mezzanine balcony overlooking the Grand Ballroom parquet dance floor',
    East: 'East upper archway lined with velvet-draped windows',
    West: 'West upper promenade returning toward the central mezzanine hub',
  },
  GrandPlaygroundsMezzanine: {
    North: 'North ceramic-tiled upper walkway with skylight lighting',
    South: 'South glass-and-brass perimeter overlook gazing down onto The Grand Playground below',
    East: 'East archway connecting directly into the elevated Sky Foyer walkway',
    West: 'West perimeter gallery overlooking the playground ramp',
  },
  MeditationHallsMezzanine: {
    North: 'North tranquil wood-trimmed gallery wall with warm lantern lighting',
    South: 'South glass-and-brass balcony overlooking the Meditation Hall and its rainbow glass doors',
    East: 'East quiet overlook alcove above the kitchen corridor',
    West: 'West mezzanine walkway connecting toward the Southwest Stairway and Ramps',
  },
  RastaManor2ndFloor: {
    North: 'North 2nd-floor promenade with tall sunlit windows facing Manorsville and the Northeast Lobby Elevator landing',
    South: 'South grand gallery overlooking the central manor halls and garden side',
    East: 'East hardwood suite corridor lined with brass sconces and framed art',
    West: 'West hardwood suite corridor leading toward the upper stairways and study alcoves',
  },
  RastaManor3rdFloor: {
    North: 'North 3rd-floor loft wall with high dormer windows and vaulted skylight beams',
    South: 'South sunlit manor overlook gazing over the Garden of Peace and distant hills',
    East: 'East vaulted gallery lined with warm cedar beams and brass chandeliers',
    West: 'West vaulted gallery with tall dormer alcoves and skylight corridors',
  },
};

export function getRastaManorWallProfile(area: string, level: string = 'Floor'): WallSetDescription | null {
  if (area === 'Foyer' && level === 'Sky') {
    return RASTA_MANOR_WALL_PROFILES.SkyFoyer;
  }
  return RASTA_MANOR_WALL_PROFILES[area] || null;
}

/**
 * Inspects contextual architectural features & walls inside Rasta-Manor for Information Input ('i').
 */
export function inspectRastaManor(state: GameState): ArenaInspectionResult | null {
  const { area, level, gridX, gridY, direction } = state;
  const facing = normalizeCardinalDirection(direction);
  const dists = computeBoundaryDistances(gridX, gridY, area);

  // --- Foyer (Floor & Sky) feature-precise inspection ---
  if (area === 'Foyer') {
    if (level === 'Sky') {
      if (facing === 'North' && gridX <= SW_RECT_X_MAX && gridY <= FOYER_SKY_WARP_Y_MIN + 20) {
        return {
          tier: 'room_feature',
          text: 'Ahead is the 19.5-foot wide Sky Ramp Tarcist descent leading back down to the Floor Foyer.',
        };
      }
      if (facing === 'West' && gridX <= 95 && gridY >= RAMP_Y_MIN && gridY <= FOYER_SKY_WARP_Y_MIN + 10) {
        return {
          tier: 'room_feature',
          text: 'Ahead on the West perimeter walkway is the archway leading to the Grand Playground Mezzanine perimeter.',
        };
      }
      if (facing === 'North' && dists.North <= 60) {
        if (gridX >= 300 && gridX <= 700) {
          return {
            tier: 'room_feature',
            text: `On the North wall of the Sky Foyer ahead hangs the ${FOYER_DESCRIPTIONS.LIONS_PICTURE}`,
          };
        }
        if (gridX >= 1300 && gridX <= 1700) {
          return {
            tier: 'room_feature',
            text: `On the North wall of the Sky Foyer ahead are the ${FOYER_DESCRIPTIONS.RABBIT_CARVINGS}`,
          };
        }
      }
      if (facing === 'East' && dists.East <= 95) {
        return {
          tier: 'room_feature',
          text: `On the East wall of the Sky Foyer hangs the ${FOYER_DESCRIPTIONS.TAPESTRY}`,
        };
      }
      const skyProfile = RASTA_MANOR_WALL_PROFILES.SkyFoyer;
      return {
        tier: 'wall_or_boundary',
        text: `You are facing the ${skyProfile[facing]}.`,
      };
    }

    // Floor Foyer specific architectural landmarks
    if (gridX <= 45 && gridY >= 1330 && gridY <= 1370 && (facing === 'West' || facing === 'East')) {
      return {
        tier: 'room_feature',
        text: FOYER_DESCRIPTIONS.CELLAR_RAMP_EXTERIOR_MIRROR,
      };
    }
    if (gridX <= SW_RECT_X_MAX + 5 && gridY >= 1310 && gridY <= 1400) {
      return {
        tier: 'room_feature',
        text: `Ahead along the West wall is the indigo Cellar Ramp entrance descending into Cellar B1. ${FOYER_DESCRIPTIONS.CELLAR_RAMP_EXTERIOR_MIRROR}`,
      };
    }
    if (gridX <= SW_RECT_X_MAX + 5 && gridY >= 1 && gridY <= SW_RECT_Y_MAX) {
      return {
        tier: 'room_feature',
        text: FOYER_DESCRIPTIONS.SOUTHWEST_RECTANGLE,
      };
    }
    if (gridX <= 40 && gridY >= RAMP_Y_MIN && gridY <= RAMP_Y_MAX && facing === 'South') {
      return {
        tier: 'room_feature',
        text: `Ahead is the ${FOYER_DESCRIPTIONS.RHINO_BARRIER} guarding the approach alongside the brass-railed Sky Ramp.`,
      };
    }
    if (gridX <= 20 && gridY >= 1 && gridY <= 30 && facing === 'West') {
      return {
        tier: 'room_feature',
        text: `On the West wall ahead is a ${FOYER_DESCRIPTIONS.LIONS_PICTURE}`,
      };
    }
    if (facing === 'North' && gridX >= 950 && gridX <= 1050) {
      return {
        tier: 'room_feature',
        text: `Ahead on the North wall are ${FOYER_DESCRIPTIONS.NORTH_DOOR} leading out to the Front Porch, framed by tall windows and ${FOYER_DESCRIPTIONS.RABBIT_CARVINGS}`,
      };
    }
    if (facing === 'South' && gridX >= 950 && gridX <= 1050) {
      return {
        tier: 'room_feature',
        text: `Ahead on the South wall is the green-and-gold striped archway leading into the Rugged Play Field, flanked by ${FOYER_DESCRIPTIONS.SOUTH_WINDOWS}`,
      };
    }
    if (facing === 'West' && dists.West <= 45) {
      return {
        tier: 'room_feature',
        text: `Ahead on the West wall is ${FOYER_DESCRIPTIONS.MIRROR} Beside it stands the brass-railed Sky Ramp leading up to the Sky Foyer.`,
      };
    }

    const foyerProfile = RASTA_MANOR_WALL_PROFILES.Foyer;
    return {
      tier: 'wall_or_boundary',
      text: `You are facing the ${foyerProfile[facing]}. Underfoot is the pink-and-white checkered ceramic floor of the Floor Foyer.`,
    };
  }

  // --- Cellar & Cellar Ramp ---
  if (area === 'Cellar') {
    if (gridX <= 40 && gridY >= 1900) {
      return {
        tier: 'room_feature',
        text: CELLAR_DESCRIPTIONS.RAMP,
      };
    }
    if (facing === 'North' && dists.North <= 50) {
      return {
        tier: 'room_feature',
        text: 'Ahead on the North wall of Cellar B1 is the entrance to the Boiler Room and the indigo Cellar Ramp landing ascending back to the Floor Foyer.',
      };
    }
    return {
      tier: 'wall_or_boundary',
      text: `You are facing the ${RASTA_MANOR_WALL_PROFILES.Cellar[facing]}.`,
    };
  }

  if (area === 'CellarRamp') {
    if (gridY <= 25 && facing === 'South') {
      return {
        tier: 'room_feature',
        text: `Ahead is the upper Floor Foyer landing of the Cellar Ramp. ${FOYER_DESCRIPTIONS.CELLAR_RAMP_EXTERIOR_MIRROR}`,
      };
    }
    return {
      tier: 'wall_or_boundary',
      text: `You are facing the ${RASTA_MANOR_WALL_PROFILES.CellarRamp[facing]}.`,
    };
  }

  // --- Rugged Play Field ---
  if (area === 'RuggedPlayField') {
    if (facing === 'North' && gridX >= 950 && gridX <= 1050) {
      return {
        tier: 'room_feature',
        text: `Ahead on the North wall is the green-and-gold striped archway returning to the Floor Foyer. ${RUGGED_PLAY_FIELD_DESCRIPTIONS.MAIN}`,
      };
    }
    if (facing === 'South' && gridX >= 950 && gridX <= 1050) {
      return {
        tier: 'room_feature',
        text: 'Ahead on the South wall is the horizontal pink-and-white striped archway leading into the Simulated Garden Area.',
      };
    }
    return {
      tier: 'wall_or_boundary',
      text: `You are facing the ${RASTA_MANOR_WALL_PROFILES.RuggedPlayField[facing]}.`,
    };
  }

  // --- Meditation Hall ---
  if (area === 'MeditationHall') {
    if (facing === 'South' && gridX >= 950 && gridX <= 1050) {
      return {
        tier: 'room_feature',
        text: `Ahead on the South wall stand ${MEDITATION_HALL_DESCRIPTIONS.SOUTH_DOOR}`,
      };
    }
    if (facing === 'West' && gridY <= 50) {
      return {
        tier: 'room_feature',
        text: 'Ahead on the West wall is the peaceful archway leading into the Meditation Hall Library.',
      };
    }
    return {
      tier: 'wall_or_boundary',
      text: `You are facing the ${RASTA_MANOR_WALL_PROFILES.MeditationHall[facing]}.`,
    };
  }

  // --- Kitchen & Dishwasher Area ---
  if (area === 'Kitchen') {
    return {
      tier: 'wall_or_boundary',
      text: `You are facing the ${RASTA_MANOR_WALL_PROFILES.Kitchen[facing]}. ${KITCHEN_DESCRIPTIONS.EQUIPMENT}`,
    };
  }

  if (area === 'DishWasherArea') {
    return {
      tier: facing === 'North' ? 'room_feature' : 'wall_or_boundary',
      text: `You are facing the ${RASTA_MANOR_WALL_PROFILES.DishWasherArea[facing]}.`,
    };
  }

  // --- All other Rasta-Manor rooms, mezzanines, and upper floors ---
  const profile = RASTA_MANOR_WALL_PROFILES[area];
  if (profile) {
    return {
      tier: 'wall_or_boundary',
      text: `You are facing the ${profile[facing]}.`,
    };
  }

  return null;
}
