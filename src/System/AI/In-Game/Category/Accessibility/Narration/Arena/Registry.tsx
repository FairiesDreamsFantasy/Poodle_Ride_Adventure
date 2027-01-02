/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Accessibility/Narration/Arena/Registry.tsx
 *
 * Modular Registry for Area/Arena Double-Tap Descriptions (a-a / u-u).
 * Strictly describes each area's architecture, flooring, exits, and landmarks.
 * NEVER announces live position, X/Y coordinates, current lane, remaining distance,
 * or facing direction — position telemetry belongs exclusively to a-a-a / u-u-u.
 */

import type { GameState } from '@/src/System/Engine/Core/Types/GameState';
import { SmartArenaRamDisk } from '@/src/System/AI/External/Gemini/Smart_Arenas/RamDisk';
import { SmartArenaSectorGeometryEngine } from '@/src/System/AI/External/Gemini/Smart_Arenas/SectorGeometryEngine';
import {
  getManorsvilleSidewalkInfoDescription,
  getManorsvilleStreetInfoDescription,
} from '@/src/Arena/Manorsville/Description/General';
import {
  CourseGraphEngine,
  LANE_WIDTH_FEET,
  PATH_LANE_COUNT,
  TOTAL_PATH_WIDTH_FEET,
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
      return `You are in the elevated Sky Foyer (${width} by ${height} feet, 25 feet above the Floor Foyer). A 90-foot perimeter walkway with glass barriers and brass rails overlooks the pink-and-white checkered floor below, with the 19.5-foot Sky Ramp at the Northwest corner and relocated artwork along the North and East walls.`;
    }
    if (state.level === 'Cellar') {
      return `You are inside the Cellar Ramp Tarcist corridor beneath the Foyer (19.5 feet wide). Ascend South to return to the Floor Foyer landing, or continue North down into Cellar B1.`;
    }
    return `You are in the massive ${width} by ${height} foot Floor Foyer with 45-foot ceilings and a pink-and-white checkered ceramic tile floor. To the North stand the high blue double doors to the Front Porch; to the South is the green-and-gold striped archway to the Rugged Play Field; and along the West wall stand the brass-railed Sky Ramp, a massive mirror, and the indigo Cellar Ramp entrance adorned with a 20-foot square mirror on its blue-and-black triangular exterior wall.`;
  },
  RuggedPlayField: ({ width, height }) =>
    `You are in the ${width} by ${height} foot Rugged Play Field with ceramic tile flooring and a large circular center rug. To the North is the green-and-gold striped archway returning to the Floor Foyer, to the South is the pink-and-white horizontal striped archway to the Simulated Garden Area, and archways to the East and West open into the Grand Arcades.`,
  SimulatedGardenArea: ({ width, height }) =>
    `You are in the ${width} by ${height} foot Simulated Garden Area with ceramic tile flooring and a plush circular center carpet. The West wall displays garden scene paintings, the East wall features 100 circular brass-trimmed windows overlooking the dining wing, the North wall opens through a pink-and-white striped archway to the Rugged Play Field, and the South wall holds the 20-foot sliding door with Japanese and Ethiopian window panels leading to the Meditation Hall.`,
  MeditationHall: ({ width, height }) =>
    `You are in the serene ${width} by ${height} foot hardwood Meditation Hall. To the North is the Tarsis sliding door returning to the Simulated Garden Area, to the South stand magnificent rainbow glass doors opening to the Back Porch and Garden of Peace, to the West lies the archway to the Meditation Hall Library, and to the East lies the Kitchen wing.`,
  AnimalRideMeditationRoom: ({ width, height }) =>
    `You are in the tranquil ${width} by ${height} foot Animal Ride Meditation Room with ceramic tile flooring centered by a soft hot-pink elliptical meditation rug.`,
  TheGrandPlayground: ({ state, width, height }) =>
    state.level === 'Sky'
      ? `You are on the elevated Sky Playground Perimeter walkway (${width} by ${height} feet) overlooking the Grand Indoor Playground below, bordered by glass barriers and brass railings.`
      : `You are in the ${width} by ${height} foot Grand Indoor Playground with ceramic tile flooring covered by a vast forest-green floral rug. Archways connect East to the Floor Foyer, South to the West Grand Arcade, and West through glass sliding doors to the Communal Store, while a long ramp ascends North to the mezzanine perimeter.`,
  Garden: ({ width, height }) =>
    `You are in the ${width} by ${height} foot Garden of Peace. To the North stand the rainbow glass doors of the Meditation Hall and the brass-railed Back Porch. To the South stands a 40-foot safety barrier lined with soft wind chimes overlooking distant railway tracks.`,
  FrontPorch: ({ width, height }) =>
    `You are on the massive ${width} by ${height} foot Front Porch of Rasta-Manor. The floor is pink-and-white checkered ceramic tile beneath a solid overhang featuring three circular LED lamps and 75 skylights. To the South stands the manor facade with high blue double doors into the Floor Foyer, and to the North lies the red brick sidewalk of Manorsville.`,
  BackPorch: ({ width, height }) =>
    `You are on the massive ${width} by ${height} foot Back Porch of Rasta-Manor. The floor is white ceramic tile beneath an 11-degree slanted white overhang equipped with 15 solar panels, 20 skylights, 10 lamps, and 200 tall white columns, bordered by 4-foot brass railings with a centered 20-foot opening to the Garden of Peace. Wooden benches, a picnic table, side tables, and three vending machines line the veranda, with the connecting door and serving cutout window to the North.`,
  Sidewalk: ({ height }) => getManorsvilleSidewalkInfoDescription(height),
  Street: () => getManorsvilleStreetInfoDescription(),
  Soca_Path: ({ height }) =>
    `You are on the Soca Path, a calibrated ${PATH_LANE_COUNT}-lane (${LANE_WIDTH_FEET} feet per lane, ${TOTAL_PATH_WIDTH_FEET} feet wide) snaking dirt hill course running ${height} feet toward Allison's Manor.`,
  Do_You_Remember_This: () => {
    const total =
      CourseGraphEngine.getTrackLengthFeet('Do_You_Remember_This') ??
      PlaceResolverGeneralEngine.getDimensions('Do_You_Remember_This').height;
    return `You are on the Do You Remember This arena course (World 1, Level 1), a calibrated ${PATH_LANE_COUNT}-lane (${LANE_WIDTH_FEET} feet per lane, ${TOTAL_PATH_WIDTH_FEET} feet wide) paved track running ${total} feet through eight cardinal bearings toward the Goal Gate.`;
  },
  SelectorHouse: ({ width, height }) =>
    `You are inside the ${width} by ${height} foot Selector House paved with green-and-black ceramic glass tiles and white grid lines. Gates line the perimeter: East Gate leads to World 1 Level 1 Arena, North Gate leads to Main Game, West Gate 1 leads back to Rasta-Manor, West Gate 2 enters the AI-Generated World 1 Arena, and the South Oak Door is locked behind you.`,
  Selector_House: ({ width, height }) =>
    `You are inside the ${width} by ${height} foot Selector House paved with green-and-black ceramic glass tiles. East Gate leads to World 1 Level 1 Arena, North Gate leads to Main Game, West Gate 1 leads back to Rasta-Manor, and West Gate 2 enters the AI-Generated World 1 Arena.`,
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
    return `You are in World 1, Level 1 AI-Generated Arena "${arenaName}" (${sectorLabel}, ${width} by ${height} feet, ${mode} mode, ${surface} surface) with a solid enclosed South perimeter wall.${portalsDesc}${scenery}`;
  },
  AllisonsPorch: () =>
    `You are on the grand white porch of Allison's Manor. The grand entrance doors to Allison's Foyer stand to the North, and the ornate red brass-and-steel manor gate stands to the South.`,
  AllisonsFoyer: ({ width, height }) =>
    `You are in the grand ${width} by ${height} foot foyer of Allison's Manor with polished marble flooring and 35-foot ceilings. To the West lie Allison's Store and the Northwest Corner Ramps; to the East lie the Southeast Warp Room and the Restaurant-Communal Dining Facility.`,
  Allisons2ndFloor: ({ width, height }) =>
    `You are on the 2nd Floor gallery of Allison's Manor (${width} by ${height} feet), featuring polished oak railings, grand overlooks, the Tea Room tables, and the Statue of the Boy and Dog.`,
  Allisons3rdFloor: ({ width, height }) =>
    `You are on the 3rd Floor loft of Allison's Manor (${width} by ${height} feet), featuring vaulted ceilings, skylight corridors, and a pull-down wall lever along the West room.`,
  AllisonsRooftop: ({ width, height }) =>
    `You are on Allison's Rooftop terrace (${width} by ${height} feet), open to the Manorsville sky with panoramic perimeter railings.`,
  WesternWarpRoom: () =>
    `You are in the Western Specific Warp Station, a barn-themed room with hardwood flooring, a circular cowhide rug, a pink rocking pony, and western mural walls. To the East sits Pablo's Pony Field warp picture with a decorative barn-door frame and mirror.`,
  AllisonsStore: ({ width, height }) =>
    `You are in Allison's Store, a lively ${width} by ${height} foot retail space where cash registers chime and staff assist shoppers. A large glass door leads back to Allison's Foyer.`,
  AllisonsMountainsWarpRoom: () =>
    `You are in the Mountains Specific Warp Room with stone flooring and alpine mural walls. The Mountain Pass warp picture in a rock-decorated frame sits on the North wall beside a wooden table and separator.`,
  AllisonsRestaurant: () =>
    `You are in the Restaurant-Communal Dining Facility, a welcoming dining hall with communal tables and an open kitchen where Rastafarian cooks prepare fresh meals.`,
  AllisonsRestaurantOutdoor: () =>
    `You are on the Outdoor Restaurant Patio of Allison's Manor, shaded by wooden trellises overlooking the estate grounds.`,
  AllisonsDecisionZone: () =>
    `You are in Allison's Decision Zone, a quiet pavilion bordered by white picket fences and greenery, with a honeycomb gate leading North to Allison's Manor Porch.`,
  AdventureHouseFoyer: ({ width, height }) =>
    `You are in the Adventure House Foyer, ${width} feet wide, 15 feet high, and ${height} feet deep. It has checked black-and-red ceramic flooring, white walls, and circular lights of pink, green, blue, gold, red, yellow, orange, purple, and indigo. A statue of a yellow kangaroo reading a book stands near the hallway door, and a large rocking goat with pink horns and hooves stands near the front door.`,
  AdventureHouseHallway: ({ width, height }) =>
    `You are in the ${width}-foot wide, ${height}-foot long Adventure House Hallway with polished wood floors leading between the Foyer and the brown Tea Room door.`,
  AdventureHouseTeaRoom: ({ width, height }) =>
    `You are in the ${width} by ${height} foot Adventure House Tea Room with four tables, light-green walls, and white ceramic tile flooring. A couple enjoys tea while a baby rocks on a red-and-white rocking horse.`,
  AdventureHouseNarrowHallway: () =>
    `You are in the Adventure House Narrow Hallway with plush green carpet, soft cream walls, and gentle dimmed lighting.`,
  AdventureHouseMusicRoom: () =>
    `You are in the Adventure House Music Room with dark blue walls, polished wood flooring, and a central piano where a pianist plays public domain classical music.`,
  AdventureHouseBridgeHallway: () =>
    `You are on the Adventure House Bridge Hallway spanning high above a lively town with 12-foot safety barriers and open windows.`,
  AdventureHouseTrenchHallway: () =>
    `You are in the three-lane Adventure House Trench Hallway with white-and-green checkered ceramic floors, blue walls and ceiling, and overhead gardens where distant barks of a Bulldog and Yellow Poodle echo.`,
  Cellar: ({ width, height }) =>
    `You are in the Rasta-Manor Cellar (Basement B1, ${width} by ${height} feet), finished in cool stone and ceramic tile with a central brown runner rug and supply shelves. The indigo Cellar Ramp landing at the Northwest corner ascends back to the Floor Foyer, while the Boiler Room entrance lies to the North.`,
  CellarRamp: () =>
    `You are on the Rasta-Manor Cellar Ramp, a 19.5-foot wide indigo corridor connecting Cellar B1 and the Floor Foyer, featuring a 20-foot square mirror mounted on its blue-and-black triangular exterior wall near the upper entrance.`,
  BoilerRoom: ({ width, height }) =>
    `You are in the Rasta-Manor Boiler Room (${width} by ${height} feet) adjacent to Cellar B1, filled with warm copper piping and steady steam pressure inside stone walls.`,
  Kitchen: ({ width, height }) =>
    `You are in the Rasta-Manor Kitchen (${width} by ${height} feet), equipped with stone floors, counters, gleaming cookware, a doorway East to the Dishwasher Room, and a doorway South to the Back Porch.`,
  DishWasherArea: ({ width, height }) =>
    `You are in the Rasta-Manor Dishwasher Room (${width} by ${height} feet). Insulated hot-water pipes run neatly along the North wall to each commercial dishwasher with a red shutoff valve set to ON, and heavy commercial sinks line the South wall.`,
  GrandBallroom: ({ width, height }) =>
    `You are in the Rasta-Manor Grand Ballroom (${width} by ${height} feet), gleaming with polished parquet hardwood flooring, gilded columns, and sweeping acoustic chandeliers.`,
  GrandDiningRoom: ({ width, height }) =>
    `You are in the Rasta-Manor Grand Dining Room (${width} by ${height} feet), centered by a ceremonial banquet table beneath warm manor chandeliers.`,
  CommunalStore: ({ width, height }) =>
    `You are in the Rasta-Manor Communal Store (${width} by ${height} feet), finished in ceramic tile and stocked with riding gear, treats, and manor provisions, with glass sliding doors to the Front Porch, Grand Playground, and West Manor Path, plus a rainbow-patterned roll-up truck delivery gate on the North wall.`,
  EastGrandArcade: ({ width, height }) =>
    `You are in the East Grand Arcade (${width} by ${height} feet) flanking the Rugged Play Field with stone flooring, illuminated arcade cabinets, and brass-trimmed portals.`,
  WestGrandArcade: ({ width, height }) =>
    `You are in the West Grand Arcade (${width} by ${height} feet) flanking the Rugged Play Field with stone flooring, classic rhythm machines, and archways linking the Grand Playground, Rugged Play Field, and Grand Gym.`,
  EastCommunalSpace: ({ width, height }) =>
    `You are in the East Communal Space (${width} by ${height} feet), a bright stone-floored lounge overlooking the manor's indoor play grounds.`,
  WestCommunalSpace: ({ width, height }) =>
    `You are in the West Communal Space (${width} by ${height} feet), a calm gathering hall connected to the west wing of Rasta-Manor.`,
  TheGrandGym: ({ width, height }) =>
    `You are in The Grand Gym (${width} by ${height} feet), featuring sprung hardwood floors, equestrian dressage training lanes, and archways to the West Grand Arcade and Narrow Dressage Gym.`,
  NarrowDressageGym: ({ width, height }) =>
    `You are in the Narrow Dressage Gym (${width} by ${height} feet), a hardwood arena tailored for crisp poodle trotting and canter precision drills, with a viewing gallery to the South and a side door West to the brick West Manor Path.`,
  EmployeesLivingQuarters: ({ width, height }) =>
    `You are in the Employees' Living Quarters (${width} by ${height} feet), featuring a central red-oak corridor, an East marble reception foyer with a circular Rasta medallion rug and staff reception desk, North chambers for the Arcade Recreation Lounge, Quiet Meditation Nook, and Elevator Lobby, and South chambers for the Staff Dining Kitchen, Supervisor Quarters, and Laundry Room.`,
  DiningRoomMezzanine: ({ width, height }) =>
    `You are on the Dining Room Mezzanine (${width} by ${height} feet), a hardwood-floored upper balcony with brass railings overlooking the Grand Dining Room banquet hall below.`,
  EastCommunalSpaceMezzanine: ({ width, height }) =>
    `You are on the East Communal Space Mezzanine (${width} by ${height} feet), an elevated stone gallery with skylight clerestories overlooking the East Communal Space.`,
  WestCommunalSpaceMezzanine: ({ width, height }) =>
    `You are on the West Communal Space Mezzanine (${width} by ${height} feet), an elevated stone gallery with warm brass sconces overlooking the West Communal Space.`,
  GrandBallroomsMezzanine: ({ width, height }) =>
    `You are on the Grand Ballroom Mezzanine (${width} by ${height} feet), a gilded hardwood balcony beside sweeping crystal chandeliers overlooking the Grand Ballroom floor below.`,
  GrandPlaygroundsMezzanine: ({ width, height }) =>
    `You are on the Grand Playground Mezzanine (${width} by ${height} feet), an elevated ceramic-tiled perimeter walkway with glass safety barriers overlooking the Grand Indoor Playground and linking East to the Sky Foyer.`,
  MeditationHallsMezzanine: ({ width, height }) =>
    `You are on the Meditation Hall Mezzanine (${width} by ${height} feet), a serene elevated wood-trimmed balcony overlooking the Meditation Hall and its rainbow glass doors.`,
  RastaManor2ndFloor: ({ width, height }) =>
    `You are on the 2nd Floor of Rasta-Manor (${width} by ${height} feet), featuring polished hardwood galleries, sunlit Manorsville windows, brass sconces, and access to the Northeast lobby elevator.`,
  RastaManor3rdFloor: ({ width, height }) =>
    `You are on the 3rd Floor of Rasta-Manor (${width} by ${height} feet), featuring vaulted cedar-beam ceilings, high dormer windows, and sunlit manor overlooks.`,
  WestManorPath: ({ width, height }) =>
    `You are on the brick West Manor Path (${width} by ${height} feet), bordered by neatly trimmed hedges along Rasta-Manor's western flank and leading North toward Wanda's Platform.`,
  EastManorPath: ({ width, height }) =>
    `You are on the brick East Manor Path (${width} by ${height} feet), linking the eastern grounds of Rasta-Manor toward neighboring Manorsville estates.`,
  WandasWarpHouse: ({ width, height }) =>
    `You are inside Wanda's Warp House (${width} by ${height} feet), built with solid white bricks and blue mortar, lined with calibrated warp portals leading across domains and storybooks.`,
  WandaPlatform: ({ width, height }) =>
    `You are on Wanda's Platform (${width} by ${height} feet), a raised stone terrace framed by rainbow pillars beneath a clear overhang.`,
  WandaWestFarmHallway: ({ width, height }) =>
    `You are in the Wanda West Farm Hallway (${width} by ${height} feet), bordered by crisp white wooden fences overlooking grazing cattle to the North and a peaceful duck pond to the South.`,
  WandaWestBarnWarpHouse: ({ width, height }) =>
    `You are inside the Red Barn Warp House (${width} by ${height} feet), featuring timber barn walls, Trinika's pony paths warp on the North wall, and a slotted cowboy-decorated wooden table.`,
  WandaEastBrickHallway: ({ width, height }) =>
    `You are in the Wanda East Brick Hallway (${width} by ${height} feet), a brick-paved connecting corridor linking Wanda's Warp House to the Square House.`,
  WandaEastSquareHouse: ({ width, height }) =>
    `You are inside the Wanda East Square House (${width} by ${height} feet), a bright hardwood-floored warp pavilion lined with framed murals.`,
  MariasWarpCastle: ({ width, height }) =>
    `You are inside Maria's Warp Castle (${width} by ${height} feet), with regal stone towers, arched sconces, and a large North warp picture of Allison's Manor.`,
  PinkHouseFoyer: ({ width, height }) =>
    `You are in the Pink House Foyer (${width} by ${height} feet), decorated with pastel-pink walls, ceramic tile flooring, and framed storybook illustrations.`,
  PinkHouseTeaRoom: ({ width, height }) =>
    `You are in the Pink House Tea Room (${width} by ${height} feet), bright with floral curtains, white ceramic tiles, and delicate tea tables.`,
  PinkHouseDiningRoom: ({ width, height }) =>
    `You are in the Pink House Dining Room (${width} by ${height} feet), featuring warm hardwood floors and a lace-curtained banquet hall.`,
  PinkHouseKitchen: ({ width, height }) =>
    `You are in the Pink House Kitchen (${width} by ${height} feet), outfitted with stone floors, bright copper cookware, and sunlit garden windows.`,
  MeditationHallLibrary: ({ width, height }) =>
    `You are in the Meditation Hall's Library, a ${width} by ${height} foot space filled with knowledge and peaceful energy. Polished wood shelves line the North wall, archways connect West toward the Lobby and East back to the Meditation Hall, and a special double steel Librarian Door with an LED indicator sits at the South center.`,
  LobbyStairwayAndRamps: () =>
    `You are in the Lobby's Southwest Stairway and Ramps on Rasta-Manor's 1st Floor, connecting the Main Lobby with the Mezzanine, Cellar, and Northeast steel-doored Lobby Elevator. Elegant brass railings line the sturdy ramps, and a side door leads out to the West Manor Path.`,
  SouthwestMezzanineStairwayAndRamps: () =>
    `You are on the Mezzanine's 1st Floor Stairway and Ramps at the Southwest corner, featuring soft carpeting, brass handrails, tall exterior overlook windows, and the Northeast Mezzanine Elevator descending to the Lobby.`,
};

export function resolveArenaDescription(state: GameState): string {
  const { area, level } = state;
  const place = PlaceResolverGeneralEngine.resolve(area);
  const dims = { width: place.width, height: place.height };

  const exactBuilder = EXACT_AREA_BUILDERS[area];
  if (exactBuilder) {
    return exactBuilder({ state, width: dims.width, height: dims.height });
  }

  // World 1 Arena Blueprints (Levels 2-20 Path-Based & Exploratory — strictly NO live position)
  const world1Bp = getWorld1BlueprintByArea(area);
  if (world1Bp) {
    if (world1Bp.arenaStyle === 'path-based') {
      const total = CourseGraphEngine.getTrackLengthFeet(area) ?? world1Bp.lengthFeet;
      return `You are on World 1, Level ${world1Bp.levelNumber}: ${world1Bp.name}, a calibrated ${PATH_LANE_COUNT}-lane (${LANE_WIDTH_FEET} feet per lane) path course running ${total} feet on a ${world1Bp.material} surface toward the Goal Gate.`;
    }
    return `You are in World 1, Level ${world1Bp.levelNumber}: ${world1Bp.name}, an exploratory arena (${world1Bp.width} by ${world1Bp.height} feet, ${world1Bp.material} surface) with a centered North Portal Gate (${world1Bp.northGateWidthFeet} feet wide).`;
  }

  // Dynamic Computer Science CourseGraph lookup (strictly NO live lane/remaining distance)
  const seg = CourseGraphEngine.getSegment(area);
  if (seg) {
    if (seg.isTrackSegment) {
      return `You are on ${seg.name}, a calibrated ${PATH_LANE_COUNT}-lane (${LANE_WIDTH_FEET} feet per lane) course spanning ${seg.lengthFeet} feet on a ${seg.surface} surface.`;
    }
    return `You are in ${seg.name} (${seg.widthFeet} by ${seg.lengthFeet} feet, ${seg.surface} surface), an open exploratory zone.`;
  }

  if (area.startsWith('ai_gen_')) {
    const geom = SmartArenaSectorGeometryEngine.buildSectorGeometry(area);
    if (geom) {
      const { sector, sectorIndex, totalSectors, portals, doorways } = geom;
      const portalsDesc = portals.length ? ` Gateways: ${portals.map((p) => p.label).join('; ')}.` : '';
      const archDesc = doorways.length ? ` Interior openings: ${doorways.map((d) => d.label).join(', ')}.` : '';
      return `You are in AI-Generated Sector ${sectorIndex + 1} of ${totalSectors}: "${sector.name}" (${sector.widthFeet} by ${sector.lengthFeet} feet, ${sector.movementMode} mode, ${sector.surfaceType || sector.material} surface).${archDesc}${portalsDesc}`;
    }
  }

  // Unified PlaceResolver guarantee — strictly ZERO position/facing data in a-a
  if (place) {
    return `You are in ${place.name} on the ${level || 'Floor'} level (${place.width} by ${place.height} feet, ${place.material} surface).`;
  }

  return `You are exploring ${area} on the ${level || 'Floor'} level (${dims.width} by ${dims.height} feet).`;
}
