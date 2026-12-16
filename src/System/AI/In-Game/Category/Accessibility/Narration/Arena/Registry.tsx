/**
 * System/AI/In-Game/Category/Accessibility/Narration/Arena/Registry.tsx
 *
 * Modular Registry for Area/Arena Double-Tap Descriptions (a-a / u-u).
 * Replaces monolithic hardcoded if/else chains and cleanly excludes AdventurePath.
 */

import type { GameState } from '@/src/System/Engine/Core/Types/GameState';
import { SmartArenaRamDisk } from '@/src/System/AI/External/Gemini/Smart_Arenas/RamDisk';
import { SmartArenaSectorGeometryEngine } from '@/src/System/AI/External/Gemini/Smart_Arenas/SectorGeometryEngine';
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
import { getWorld1BlueprintByArea } from '@/src/World/1/Progression';

export interface ArenaDescriptionContext {
  state: GameState;
  width: number;
  height: number;
}

export type ArenaDescriptionBuilder = (ctx: ArenaDescriptionContext) => string;

const EXACT_AREA_BUILDERS: Readonly<Record<string, ArenaDescriptionBuilder>> = {
  Foyer: ({ state, width, height }) => {
    if (state.level === 'Sky') {
      return `You are in the elevated Sky Foyer (${width}x${height} feet, 25 feet above the Floor Foyer). A 90-foot perimeter walkway with glass barriers and brass rails overlooks the checked floor below, with the 19.5-foot Sky Ramp at the Northwest corner (Y1340-1400).`;
    }
    if (state.level === 'Cellar') {
      return `You are inside the Cellar Ramp Tarcist corridor beneath the Foyer (19.5 feet wide, deepened 50-foot North-South warp zone Y1930-1980). Ascend South through Y1930-1980 to return to the Floor Foyer landing, or step North into Cellar B1.`;
    }
    return `You are in the massive ${width}x${height} Floor Foyer with 45-foot ceilings and a pink and white checked ceramic floor. To the North are the high blue doors to the street; to the South is the green and gold striped archway to the Rugged Play Field; and along the West wall stand the Sky Ramp (NW Y1920-1980) and the Cellar Ramp entrance (Y1320, deepened 50-foot Tarcist Y1340-1390) with a 20-foot by 20-foot square mirror mounted on its exterior blue and black triangular wall (X20, Y1340-1360).`;
  },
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
    const s = state.pathDistanceFeet ?? 0;
    const total =
      CourseGraphEngine.getTrackLengthFeet('Do_You_Remember_This') ??
      PlaceResolverGeneralEngine.getDimensions('Do_You_Remember_This').height;
    const remaining = Math.max(0, Math.round(total - s));
    const pose = CourseGraphEngine.evaluatePointAtArcLength('Do_You_Remember_This', s, lane);
    return `You are on the Do You Remember This arena course, a calibrated ${PATH_LANE_COUNT}-lane (${LANE_WIDTH_FEET} feet per lane, ${TOTAL_PATH_WIDTH_FEET} feet wide) track running ${total} feet through 8 cardinal bearings. Currently at ${Math.round(s)} feet in Lane ${laneToNumber(lane)} (${laneToLabel(lane)}), heading ${pose.direction} (${Math.round(pose.bearingDeg)} degrees), with ${remaining} feet remaining to the Goal Gate.`;
  },
  SelectorHouse: ({ width, height }) =>
    `You are inside the ${width}x${height} Selector House with green and black glass tiles and white grid lines. Gates line the perimeter: East Gate leads to World 1 Level 1 Arena, North Gate leads to Main Game, West Gate 1 leads back to Rasta-Manor, West Gate 2 enters World 1 Level 1 AI-Generated Arena, and the South Oak Door is locked behind you.`,
  Selector_House: ({ width, height }) =>
    `You are inside the ${width}x${height} Selector House with green and black glass tiles. East Gate leads to World 1 Level 1 Arena, North Gate leads to Main Game, West Gate 1 leads to Rasta-Manor, and West Gate 2 enters World 1 Level 1 AI-Generated Arena.`,
  AIGeneratedLevel: ({ state, width, height }) => {
    const geom = SmartArenaSectorGeometryEngine.buildSectorGeometry(state.area);
    const activeArena = geom?.arena || SmartArenaRamDisk.getActiveArena();
    const sector = geom?.sector || activeArena?.sectors?.[0];
    const arenaName = sector?.name || activeArena?.name || 'AI-Generated Arena';
    const mode = sector?.movementMode || 'Exploratory';
    const surface = sector?.surfaceType || sector?.material || 'Dynamic Surface';
    const sectorLabel = geom ? `Sector ${geom.sectorIndex + 1} of ${geom.totalSectors}` : 'Sector 1 of 1';
    const portalsDesc = geom?.portals.length
      ? ` Connected gateways: ${geom.portals.map((p) => p.label).join('; ')}.`
      : '';
    const scenery = sector?.visuals?.scenery?.length
      ? ` Scenery: ${sector.visuals.scenery.slice(0, 4).join(', ')}.`
      : '';
    return `You are in World 1, Level 1 AI-Generated Arena "${arenaName}" (${sectorLabel}, ${width} by ${height} feet, ${mode} mode, ${surface} surface). Solid South perimeter wall with no South exit, facing ${state.direction}.${portalsDesc}${scenery}`;
  },
  AllisonsPorch: () =>
    `You are on the grand white porch of Allison's Manor. The entrance to the foyer is to the North.`,
  AllisonsFoyer: ({ width, height }) =>
    `You are in the grand ${width}x${height} foyer of Allison's Manor. The floor is polished marble and the ceilings are 35 feet high. To the West is Allison's Store and the Northwest Corner Ramps. To the East is the Southeast Warp Room and the Restaurant Communal Dining Facility.`,
  Allisons2ndFloor: ({ width, height }) =>
    `You are on the 2nd Floor gallery of Allison's Manor (${width}x${height} feet), featuring polished oak railings and grand overlooks.`,
  Allisons3rdFloor: ({ width, height }) =>
    `You are on the 3rd Floor loft of Allison's Manor (${width}x${height} feet), with vaulted ceilings and peaceful skylight corridors.`,
  AllisonsRooftop: ({ width, height }) =>
    `You are on Allison's Rooftop terrace (${width}x${height} feet), open to the Manorsville sky with panoramic perimeter railings.`,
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
  Cellar: ({ width, height }) =>
    `You are in the Rasta-Manor Cellar (Basement B1, ${width}x${height} feet). It is a cool stone-and-concrete level lined with supply shelves. The indigo Cellar Ramp landing at the Northwest corner (X1-20, Y1930-2000) ascends via a deepened 50-foot Tarcist back to the Floor Foyer, while the Boiler Room entrance lies to the North.`,
  CellarRamp: () =>
    `You are on the Rasta-Manor Cellar Ramp (19.5 feet wide with a deepened 50-foot Tarcist warp zone on both ends). At the upper Floor Foyer entrance (Y1320), a 20-foot by 20-foot square mirror hangs on the exterior ramp wall featuring a blue and black triangular pattern (X20, Y1340-1360).`,
  BoilerRoom: ({ width, height }) =>
    `You are in the Rasta-Manor Boiler Room (${width}x${height} feet) adjacent to Cellar B1. Warm copper piping and steady steam pressure fill the stone-walled mechanical bay.`,
  Kitchen: ({ width, height }) =>
    `You are in the Rasta-Manor Kitchen (${width}x${height} feet), equipped with stone counters, gleaming cookware, and access toward the Dishwasher Room.`,
  DishWasherArea: ({ width, height }) =>
    `You are in the Rasta-Manor Dishwasher Room (${width}x${height} feet). Insulated hot-water pipes run neatly along the North wall to each dishwasher with a red supply valve set to ON.`,
  GrandBallroom: ({ width, height }) =>
    `You are in the Rasta-Manor Grand Ballroom (${width}x${height} feet), gleaming with polished parquet flooring and sweeping acoustic chandeliers.`,
  GrandDiningRoom: ({ width, height }) =>
    `You are in the Rasta-Manor Grand Dining Room (${width}x${height} feet), centered by a ceremonial banquet table beneath warm manor lighting.`,
  CommunalStore: ({ width, height }) =>
    `You are in the Communal Store (${width}x${height} feet), stocked with riding gear, treats, and manor provisions.`,
  EastGrandArcade: ({ width, height }) =>
    `You are in the East Grand Arcade (${width}x${height} feet) flanking the Rugged Play Field with bright arcade cabinets and brass-trimmed portals.`,
  WestGrandArcade: ({ width, height }) =>
    `You are in the West Grand Arcade (${width}x${height} feet) flanking the Rugged Play Field with classic rhythm machines and echoing acoustics.`,
  EastCommunalSpace: ({ width, height }) =>
    `You are in the East Communal Space (${width}x${height} feet), a bright lounge overlooking the manor's indoor play grounds.`,
  WestCommunalSpace: ({ width, height }) =>
    `You are in the West Communal Space (${width}x${height} feet), a calm gathering hall connected to the west wing.`,
  TheGrandGym: ({ width, height }) =>
    `You are in The Grand Gym (${width}x${height} feet), featuring sprung hardwood floors and equestrian dressage training lanes.`,
  NarrowDressageGym: ({ width, height }) =>
    `You are in the Narrow Dressage Gym (${width}x${height} feet), tailored for crisp poodle trotting and canter precision drills.`,
  EmployeesLivingQuarters: ({ width, height }) =>
    `You are in the Employees' Living Quarters (${width}x${height} feet), a quiet residential corridor of the manor.`,
  RastaManor2ndFloor: ({ width, height }) =>
    `You are on the 2nd Floor of Rasta-Manor (${width}x${height} feet), connected to the Northeast lobby elevator and upper manor chambers.`,
  RastaManor3rdFloor: ({ width, height }) =>
    `You are on the 3rd Floor of Rasta-Manor (${width}x${height} feet), featuring high dormer ceilings and sunlit manor overlooks.`,
  WestManorPath: ({ width, height }) =>
    `You are on the West Manor Path (${width}x${height} feet), bordered by neatly trimmed hedges along Rasta-Manor's western flank.`,
  EastManorPath: ({ width, height }) =>
    `You are on the East Manor Path (${width}x${height} feet), linking the eastern grounds of Rasta-Manor toward neighboring estates.`,
  WandasWarpHouse: ({ width, height }) =>
    `You are inside Wanda's Warp House (${width}x${height} feet), a vibrant hub lined with calibrated warp portals leading across domains and storybooks.`,
  MariasWarpCastle: ({ width, height }) =>
    `You are inside Maria's Warp Castle (${width}x${height} feet), with stone towers and glowing archway portals.`,
  MeditationHallLibrary: ({ width, height }) =>
    `You are in the Meditation Hall's Library, a ${width}x${height} space filled with knowledge and peaceful energy. Polished wood shelves line the North wall. At the West end is an archway leading back toward the Lobby, and at the East end is an archway back to the Meditation Hall. A special librarian door with double steel doors and an LED light is at the South center.`,
  LobbyStairwayAndRamps: () =>
    `You are in the Lobby's Southwest Stairway and Ramps, part of Rasta-Manor's 1st Floor. This area connects the Main Lobby with the Mezzanine and the Cellar. The air here is cool, and the sounds of the manor's activities are slightly muffled. You see elegant brass railings and sturdy ramps.`,
  SouthwestMezzanineStairwayAndRamps: () =>
    `You are on the Mezzanine's 1st Floor Stairway and Ramps at the Southwest corner. This elevated area provides a view of the foyer's Northwest corner and features large windows overlooking the manor's surroundings. The floor is well-maintained, and the architecture emphasizes verticality and accessibility.`,
};

export function resolveArenaDescription(state: GameState): string {
  const { area, gridX, gridY, direction, level } = state;
  const place = PlaceResolverGeneralEngine.resolve(area);
  const dims = { width: place.width, height: place.height };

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

  // World 1 Arena Blueprints (Levels 2-20 Path-Based & Exploratory)
  const world1Bp = getWorld1BlueprintByArea(area);
  if (world1Bp) {
    if (world1Bp.arenaStyle === 'path-based') {
      const lane = clampLaneIndex(state.currentLane ?? 0);
      const s = state.pathDistanceFeet ?? 0;
      const total = CourseGraphEngine.getTrackLengthFeet(area) ?? world1Bp.lengthFeet;
      const remaining = Math.max(0, Math.round(total - s));
      const pose = CourseGraphEngine.evaluatePointAtArcLength(area, s, lane);
      return `You are on World 1, Level ${world1Bp.levelNumber}: ${world1Bp.name}, a calibrated ${PATH_LANE_COUNT}-lane (${LANE_WIDTH_FEET} feet per lane) path course running ${total} feet (${world1Bp.material} surface). Currently at ${Math.round(s)} feet in Lane ${laneToNumber(lane)} (${laneToLabel(lane)}), heading ${pose.direction} (${Math.round(pose.bearingDeg)} degrees), with ${remaining} feet remaining to the Goal Gate.`;
    } else {
      return `You are in World 1, Level ${world1Bp.levelNumber}: ${world1Bp.name}, an exploratory arena (${world1Bp.width} by ${world1Bp.height} feet, ${world1Bp.material} surface). North Portal Gate lies at the center North boundary (${world1Bp.northGateWidthFeet} feet wide) to advance.`;
    }
  }

  // Dynamic Computer Science CourseGraph lookup (StoryBook, Pixel Garden Gallop, ElevatedPath, Manor Paths)
  const seg = CourseGraphEngine.getSegment(area);
  if (seg) {
    const lane = clampLaneIndex(state.currentLane ?? 0);
    const progress = CourseGraphEngine.getProgressAlongSegment(area, gridX, gridY, state.pathDistanceFeet);
    if (seg.isTrackSegment) {
      const remText = progress ? ` ${Math.round(progress.remainingFeet)} feet remaining.` : '';
      return `You are on ${seg.name}, a calibrated ${PATH_LANE_COUNT}-lane (${LANE_WIDTH_FEET} feet per lane) course oriented ${seg.direction} (${seg.bearingDeg} degrees). Currently in Lane ${laneToNumber(lane)} (${laneToLabel(lane)}).${remText}`;
    }
    return `You are in ${seg.name} (${seg.widthFeet} by ${seg.lengthFeet} feet, ${seg.surface} surface). Manual steering is active across this open zone.`;
  }

  if (area.startsWith('ai_gen_')) {
    const geom = SmartArenaSectorGeometryEngine.buildSectorGeometry(area);
    if (geom) {
      const { sector, sectorIndex, totalSectors, portals, doorways } = geom;
      const portalsDesc = portals.length ? ` Gateways: ${portals.map((p) => p.label).join('; ')}.` : '';
      const archDesc = doorways.length ? ` Interior openings: ${doorways.map((d) => d.label).join(', ')}.` : '';
      return `You are in AI-Generated Sector ${sectorIndex + 1} of ${totalSectors}: "${sector.name}" (${sector.widthFeet} by ${sector.lengthFeet} feet, ${sector.movementMode} mode, ${sector.surfaceType || sector.material} surface, facing ${direction}).${archDesc}${portalsDesc}`;
    }
  }

  // Unified PlaceResolver guarantee so every Arena always has a full spatial narration
  if (place) {
    return `You are in ${place.name} on the ${level || 'Floor'} level (${place.width} by ${place.height} feet, ${place.material} surface, facing ${direction} at X ${Math.round(gridX)}, Y ${Math.round(gridY)}).`;
  }

  return `You are exploring ${area} on the ${level || 'Floor'} level (${dims.width} by ${dims.height} feet, facing ${direction} at X ${Math.round(gridX)}, Y ${Math.round(gridY)}).`;
}
