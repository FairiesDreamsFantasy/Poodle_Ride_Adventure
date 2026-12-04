/**
 * System/AI/In-Game/Category/Accessibility/Narration/Arena/Registry.tsx
 *
 * Modular Registry for Area/Arena Double-Tap Descriptions (a-a / u-u).
 * Replaces monolithic hardcoded if/else chains and cleanly excludes AdventurePath.
 */

import type { GameState } from '@/src/System/Engine/Core/Types/GameState';
import { AREA_DIMENSIONS, GRID_SIZE } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { getRuggedPlayFieldDescription } from '@/src/Description_List/Algorithms/R/RuggedPlayFieldAlgorithms';
import { getSimulatedGardenAreaDescription } from '@/src/Description_List/Algorithms/S/SimulatedGardenAlgorithms';
import { getMeditationHallDescription, getLibraryDescription } from '@/src/Description_List/Algorithms/M/MeditationHallAlgorithms';
import { getPlaygroundDescription, getArcadeDescription } from '@/src/Description_List/Algorithms/A/ArcadeAlgorithms';
import { getGymDescription } from '@/src/Description_List/Algorithms/G/GymAlgorithms';
import {
  getManorsvilleSidewalkInfoDescription,
  getManorsvilleStreetInfoDescription,
} from '@/src/Arena/Manorsville/Description/General';
import {
  CourseGraphEngine,
  LANE_WIDTH_FEET,
  PATH_LANE_COUNT,
  TOTAL_PATH_WIDTH_FEET,
  clampLaneIndex,
  laneToLabel,
  laneToNumber,
} from '@/src/System/Engine/Computer_Science/Course_Graph';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';

export interface ArenaDescriptionContext {
  state: GameState;
  width: number;
  height: number;
}

export type ArenaDescriptionBuilder = (ctx: ArenaDescriptionContext) => string;

const EXACT_AREA_BUILDERS: Readonly<Record<string, ArenaDescriptionBuilder>> = {
  Foyer: ({ width, height }) =>
    `You are in a massive ${width}x${height} foyer with high ceilings and a pink and white checked floor. To the North are the high blue doors leading to the street, and to the South is the green and gold striped archway leading to the Rugged Play Field.`,
  RuggedPlayField: ({ state }) =>
    getRuggedPlayFieldDescription(state.gridX, state.gridY, state.direction),
  SimulatedGardenArea: ({ state }) =>
    getSimulatedGardenAreaDescription(state.gridX, state.gridY, state.direction),
  MeditationHall: ({ state }) =>
    getMeditationHallDescription(state.gridX, state.gridY, state.direction),
  TheGrandPlayground: ({ state }) =>
    getPlaygroundDescription(state.gridX, state.gridY, state.direction, state.level),
  Garden: ({ width, height }) =>
    `You are in the ${width}x${height} Garden of Peace. To the North are the rainbow glass doors leading back into the Meditation Hall. To the South is a 40-foot barrier overlooking railway tracks.`,
  FrontPorch: ({ width, height }) =>
    `You are on the massive ${width}x${height} foot Front Porch. The floor is pink and white checked ceramic. To the South is the house, and to the North is the red brick sidewalk.`,
  BackPorch: ({ width, height }) =>
    `You are on the massive ${width}x${height} foot Back Porch. The floor is white. To the North is the house, and to the South is the garden.`,
  Sidewalk: ({ height }) => getManorsvilleSidewalkInfoDescription(height),
  Street: () => getManorsvilleStreetInfoDescription(),
  Soca_Path: ({ state, height }) => {
    const lane = clampLaneIndex(state.currentLane ?? 0);
    return `You are on the Soca Path, a calibrated ${PATH_LANE_COUNT}-lane (${LANE_WIDTH_FEET} feet per lane, ${TOTAL_PATH_WIDTH_FEET} feet wide) snaking hill course leading to Allison's Manor. Total length is ${height} feet. Currently in Lane ${laneToNumber(lane)} (${laneToLabel(lane)}).`;
  },
  Do_You_Remember_This: ({ state }) => {
    const lane = clampLaneIndex(state.currentLane ?? 0);
    const remaining = Math.max(0, Math.round(15000 - state.gridX));
    return `You are on the Do You Remember This arena course, a calibrated ${PATH_LANE_COUNT}-lane (${LANE_WIDTH_FEET} feet per lane, ${TOTAL_PATH_WIDTH_FEET} feet wide) Eastbound track running 15,000 feet through childhood neighborhood memories. Currently in Lane ${laneToNumber(lane)} (${laneToLabel(lane)}), with ${remaining} feet remaining to the Finish Gate.`;
  },
  AllisonsPorch: () =>
    `You are on the grand white porch of Allison's Manor. The entrance to the foyer is to the North.`,
  AllisonsFoyer: ({ width, height }) =>
    `You are in the grand ${width}x${height} foyer of Allison's Manor. The floor is polished marble and the ceilings are 35 feet high. To the West is Allison's Store and the Northwest Corner Ramps. To the East is the Southeast Warp Room and the Restaurant Communal Dining Facility.`,
  WesternWarpRoom: () =>
    `You are in the Western Specific Warp Station. A barn-themed room with a pink rocking pony and mural walls. To the East is a warp picture of Pablo's Pony Field with a barn frame and a mirror nearby.`,
  AllisonsStore: ({ width, height }) =>
    `You are in Allison's Store, a busy ${width}x${height} retail space. Cash registers chime and staff are busy helping customers. A large glass door leads back to the Foyer.`,
  AllisonsMountainsWarpRoom: () =>
    `You are in the Mountains Specific Warp Room. The walls are decorated with mountain murals. A picture of a Mountain Pass with a rock frame sits on the North wall near a small table and a separator.`,
  AllisonsRestaurant: () =>
    `You are in the Restaurant-Communal Dining Facility. A large space with tables and a busy kitchen where Rastafarian cooks are preparing food.`,
  AdventureHouseFoyer: ({ width, height }) =>
    `You are in the Adventure House Foyer, ${width} feet wide, 15 feet high, and ${height} feet deep. It has checked black and red flooring, white walls, and circular lights of many colors: pink, green, blue, gold, red, yellow, orange, purple, and indigo. There is a statue of a yellow kangaroo reading a book 5 feet from the hallway door, and a large rocking goat with pink horns and hooves 9 feet from the front door.`,
  AdventureHouseHallway: ({ width, height }) =>
    `You are in a ${width} foot wide, ${height} foot long hallway. The door ahead is brown, just like the front door.`,
  AdventureHouseTeaRoom: ({ width, height }) =>
    `You are in a ${width} by ${height} foot tea room with 4 tables. A couple is having tea, and a baby rocks on a red and white rocking horse. The walls are light green and the floor is white ceramic.`,
  AdventureHouseNarrowHallway: () =>
    `You are in a narrow hallway with green carpet and dimmed lighting. The walls are a soft cream color.`,
  AdventureHouseMusicRoom: () =>
    `You are in a small music room with a piano at its center. A pianist is playing public domain music. The walls are dark blue and the floor is polished wood.`,
  AdventureHouseBridgeHallway: () =>
    `You are on a bridge hallway over a town, with 12-foot high safety barriers. You can hear the sounds of the town below through the open windows.`,
  AdventureHouseTrenchHallway: () =>
    `You are in a functional trench hallway with 3 lanes. Gardens are visible above. The floors are ceramic with white and green squares, and the walls and ceiling are blue. You can hear the barks of a Bulldog and a Yellow Poodle from a distance.`,
  Cellar: () =>
    `You are in the Manor Cellar. It is a large, cool space with stone walls and a dusty floor. Shelves of supplies line the perimeter.`,
  MeditationHallLibrary: ({ width, height }) =>
    `You are in the Meditation Hall's Library, a ${width}x${height} space filled with knowledge and peaceful energy. Polished wood shelves line the North wall. At the West end is an archway leading back toward the Lobby, and at the East end is an archway back to the Meditation Hall. A special librarian door with double steel doors and an LED light is at the South center.`,
  LobbyStairwayAndRamps: () =>
    `You are in the Lobby's Southwest Stairway and Ramps, part of Rasta-Manor's 1st Floor. This area connects the Main Lobby with the Mezzanine and the Cellar. The air here is cool, and the sounds of the manor's activities are slightly muffled. You see elegant brass railings and sturdy ramps.`,
  SouthwestMezzanineStairwayAndRamps: () =>
    `You are on the Mezzanine's 1st Floor Stairway and Ramps at the Southwest corner. This elevated area provides a view of the foyer's Northwest corner and features large windows overlooking the manor's surroundings. The floor is well-maintained, and the architecture emphasizes verticality and accessibility.`,
};

export function resolveArenaDescription(state: GameState): string {
  const { area, gridX, gridY, direction } = state;
  const dims = AREA_DIMENSIONS[area] || { width: GRID_SIZE, height: GRID_SIZE };

  const exactBuilder = EXACT_AREA_BUILDERS[area];
  if (exactBuilder) {
    return exactBuilder({ state, width: dims.width, height: dims.height });
  }

  if (area.includes('MeditationHallLibrary')) {
    return getLibraryDescription(gridX, gridY, direction);
  }
  if (area.includes('Arcade')) {
    return getArcadeDescription(area, gridX, gridY, direction);
  }
  if (area.includes('Gym')) {
    return getGymDescription(area, gridX, gridY, direction);
  }

  // Dynamic Computer Science CourseGraph lookup (StoryBook, Pixel Garden Gallop, ElevatedPath, Manor Paths)
  const seg = CourseGraphEngine.getSegment(area);
  if (seg) {
    const lane = clampLaneIndex(state.currentLane ?? 0);
    const progress = CourseGraphEngine.getProgressAlongSegment(area, gridX, gridY);
    if (seg.isTrackSegment) {
      const remText = progress ? ` ${Math.round(progress.remainingFeet)} feet remaining.` : '';
      return `You are on ${seg.name}, a calibrated ${PATH_LANE_COUNT}-lane (${LANE_WIDTH_FEET} feet per lane) course oriented ${seg.direction} (${seg.bearingDeg} degrees). Currently in Lane ${laneToNumber(lane)} (${laneToLabel(lane)}).${remText}`;
    }
    return `You are in ${seg.name} (${seg.widthFeet} by ${seg.lengthFeet} feet, ${seg.surface} surface). Manual steering is active across this open zone.`;
  }

  // Unified PlaceResolver fallback for any other manor/exploratory space
  const place = PlaceResolverGeneralEngine.resolve(area);
  if (place) {
    return `You are in ${place.name} (${place.width} by ${place.height} feet, ${place.material} surface).`;
  }

  return `You are exploring ${area} (${dims.width} by ${dims.height} feet).`;
}
