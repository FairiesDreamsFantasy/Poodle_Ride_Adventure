/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Engine/Resolver/Surface/Data.ts
 *
 * Authoritative Surface & Layered Substrate Blueprint Registry for Poodle Ride Adventure.
 * Eliminates static `hardSurfaces` arrays in SoundManager by mapping every Rasta-Manor
 * room, porch, warp station, course, and coordinate sub-zone (rugs, carpets, corridors)
 * to physical flooring materials and acoustic substrates.
 */

import { WORLD_1_ARENA_BLUEPRINTS } from '@/src/World/1/Progression';

export type SurfaceShapeSpec =
  | { kind: 'rect'; xMin: number; xMax: number; yMin: number; yMax: number }
  | { kind: 'circle'; centerX: number; centerY: number; radius: number }
  | { kind: 'ellipse'; centerX: number; centerY: number; rx: number; ry: number };

export interface SurfaceSubZone {
  id: string;
  label: string;
  topSurfaceId: string;
  substrateSurfaceId?: string;
  substrateCoupling: number;
  shape: SurfaceShapeSpec;
}

export interface AreaSurfaceBlueprint {
  areaId: string;
  primarySurfaceId: string;
  substrateSurfaceId?: string;
  substrateCoupling?: number;
  isOutdoor: boolean;
  /** When true (e.g., SelectorHouse), flooring material cannot be overridden by dynamic hints. */
  locked?: boolean;
  subZones?: SurfaceSubZone[];
}

export const AREA_SURFACE_BLUEPRINTS: Readonly<Record<string, AreaSurfaceBlueprint>> = {
  // Selector House (Strictly Locked to 4ft x 4ft Green & Black Ceramic Tiles)
  SelectorHouse: {
    areaId: 'SelectorHouse',
    primarySurfaceId: 'ceramic_tile',
    substrateSurfaceId: 'concrete',
    substrateCoupling: 0.15,
    isOutdoor: false,
    locked: true,
  },
  Selector_House: {
    areaId: 'Selector_House',
    primarySurfaceId: 'ceramic_tile',
    substrateSurfaceId: 'concrete',
    substrateCoupling: 0.15,
    isOutdoor: false,
    locked: true,
  },

  // Rasta-Manor 1st Floor & Porches (Solid & Layered Surfaces)
  Foyer: { areaId: 'Foyer', primarySurfaceId: 'ceramic_tile', substrateSurfaceId: 'stone', substrateCoupling: 0.15, isOutdoor: false },
  FoyerWest1: { areaId: 'FoyerWest1', primarySurfaceId: 'ceramic_tile', substrateSurfaceId: 'stone', substrateCoupling: 0.15, isOutdoor: false },
  FoyerWest2: { areaId: 'FoyerWest2', primarySurfaceId: 'ceramic_tile', substrateSurfaceId: 'stone', substrateCoupling: 0.15, isOutdoor: false },
  FoyerEast1: { areaId: 'FoyerEast1', primarySurfaceId: 'ceramic_tile', substrateSurfaceId: 'stone', substrateCoupling: 0.15, isOutdoor: false },
  FoyerEast2: { areaId: 'FoyerEast2', primarySurfaceId: 'ceramic_tile', substrateSurfaceId: 'stone', substrateCoupling: 0.15, isOutdoor: false },
  FrontPorch: { areaId: 'FrontPorch', primarySurfaceId: 'ceramic_tile', substrateSurfaceId: 'stone', substrateCoupling: 0.18, isOutdoor: true },
  BackPorch: { areaId: 'BackPorch', primarySurfaceId: 'ceramic_tile', substrateSurfaceId: 'stone', substrateCoupling: 0.18, isOutdoor: true },
  Sidewalk: { areaId: 'Sidewalk', primarySurfaceId: 'brick', substrateSurfaceId: 'stone', substrateCoupling: 0.22, isOutdoor: true },
  Street: { areaId: 'Street', primarySurfaceId: 'asphalt', substrateSurfaceId: 'concrete', substrateCoupling: 0.25, isOutdoor: true },
  Overpass: { areaId: 'Overpass', primarySurfaceId: 'concrete', isOutdoor: true },
  Suburb: { areaId: 'Suburb', primarySurfaceId: 'asphalt', isOutdoor: true },

  RuggedPlayField: {
    areaId: 'RuggedPlayField',
    primarySurfaceId: 'ceramic_tile',
    substrateSurfaceId: 'stone',
    substrateCoupling: 0.15,
    isOutdoor: false,
    subZones: [
      {
        id: 'rugged_center_rug',
        label: 'Rugged Play Field Center Rug',
        topSurfaceId: 'rug',
        substrateSurfaceId: 'ceramic_tile',
        substrateCoupling: 0.36,
        shape: { kind: 'circle', centerX: 1000, centerY: 1000, radius: 300 },
      },
    ],
  },
  RuggedPlayFieldWest1: { areaId: 'RuggedPlayFieldWest1', primarySurfaceId: 'ceramic_tile', isOutdoor: false },
  RuggedPlayFieldWest2: { areaId: 'RuggedPlayFieldWest2', primarySurfaceId: 'ceramic_tile', isOutdoor: false },
  RuggedPlayFieldEast1: { areaId: 'RuggedPlayFieldEast1', primarySurfaceId: 'ceramic_tile', isOutdoor: false },
  RuggedPlayFieldEast2: { areaId: 'RuggedPlayFieldEast2', primarySurfaceId: 'ceramic_tile', isOutdoor: false },
  RuggedPlayFieldPlaceholderEast: { areaId: 'RuggedPlayFieldPlaceholderEast', primarySurfaceId: 'ceramic_tile', isOutdoor: false },
  RuggedPlayFieldPlaceholderWest: { areaId: 'RuggedPlayFieldPlaceholderWest', primarySurfaceId: 'ceramic_tile', isOutdoor: false },

  TheGrandPlayground: {
    areaId: 'TheGrandPlayground',
    primarySurfaceId: 'ceramic_tile',
    substrateSurfaceId: 'concrete',
    substrateCoupling: 0.15,
    isOutdoor: false,
    subZones: [
      {
        id: 'grand_playground_floral_rug',
        label: 'Forest Green Floral Playground Rug',
        topSurfaceId: 'rug',
        substrateSurfaceId: 'ceramic_tile',
        substrateCoupling: 0.24,
        shape: { kind: 'rect', xMin: 20, xMax: 1980, yMin: 20, yMax: 1980 },
      },
    ],
  },
  GrandPlaygroundPlaceholder1: { areaId: 'GrandPlaygroundPlaceholder1', primarySurfaceId: 'ceramic_tile', isOutdoor: false },
  GrandPlaygroundPlaceholder2: { areaId: 'GrandPlaygroundPlaceholder2', primarySurfaceId: 'ceramic_tile', isOutdoor: false },

  SimulatedGardenArea: {
    areaId: 'SimulatedGardenArea',
    primarySurfaceId: 'ceramic_tile',
    substrateSurfaceId: 'concrete',
    substrateCoupling: 0.18,
    isOutdoor: false,
    subZones: [
      {
        id: 'simulated_garden_center_carpet',
        label: 'Simulated Garden Center Carpet',
        topSurfaceId: 'carpet',
        substrateSurfaceId: 'ceramic_tile',
        substrateCoupling: 0.38,
        shape: { kind: 'circle', centerX: 1000, centerY: 1000, radius: 350 },
      },
    ],
  },

  MeditationHall: { areaId: 'MeditationHall', primarySurfaceId: 'hardwood', substrateSurfaceId: 'stone', substrateCoupling: 0.18, isOutdoor: false },
  MeditationHallWest: { areaId: 'MeditationHallWest', primarySurfaceId: 'hardwood', isOutdoor: false },
  MeditationHallEast: { areaId: 'MeditationHallEast', primarySurfaceId: 'hardwood', isOutdoor: false },
  MeditationHallLibrary: { areaId: 'MeditationHallLibrary', primarySurfaceId: 'hardwood', isOutdoor: false },
  AnimalRideMeditationRoom: {
    areaId: 'AnimalRideMeditationRoom',
    primarySurfaceId: 'ceramic_tile',
    substrateSurfaceId: 'hardwood',
    substrateCoupling: 0.16,
    isOutdoor: false,
    subZones: [
      {
        id: 'animal_ride_hot_pink_rug',
        label: 'Hot Pink Meditation Rug',
        topSurfaceId: 'rug',
        substrateSurfaceId: 'ceramic_tile',
        substrateCoupling: 0.26,
        shape: { kind: 'ellipse', centerX: 90, centerY: 45, rx: 54, ry: 27 },
      },
    ],
  },

  EmployeesLivingQuarters: {
    areaId: 'EmployeesLivingQuarters',
    primarySurfaceId: 'ceramic_tile',
    substrateSurfaceId: 'hardwood',
    substrateCoupling: 0.16,
    isOutdoor: false,
    subZones: [
      {
        id: 'living_quarters_rasta_medallion_rug',
        label: 'Rasta Medallion Foyer Rug',
        topSurfaceId: 'rug',
        substrateSurfaceId: 'marble',
        substrateCoupling: 0.22,
        shape: { kind: 'circle', centerX: 1800, centerY: 500, radius: 150 },
      },
      {
        id: 'living_quarters_east_marble_foyer',
        label: 'East Reception Marble Floor',
        topSurfaceId: 'marble',
        substrateSurfaceId: 'concrete',
        substrateCoupling: 0.12,
        shape: { kind: 'rect', xMin: 1580, xMax: 2000, yMin: 0, yMax: 1000 },
      },
      {
        id: 'living_quarters_meditation_nook_rug',
        label: 'Quiet Meditation Nook Prayer Rug',
        topSurfaceId: 'rug',
        substrateSurfaceId: 'ceramic_tile',
        substrateCoupling: 0.22,
        shape: { kind: 'circle', centerX: 910, centerY: 780, radius: 45 },
      },
      {
        id: 'living_quarters_oak_corridor',
        label: 'Red-Oak Corridor Hallway',
        topSurfaceId: 'hardwood',
        substrateSurfaceId: 'concrete',
        substrateCoupling: 0.18,
        shape: { kind: 'rect', xMin: 0, xMax: 1580, yMin: 450, yMax: 550 },
      },
    ],
  },

  Cellar: {
    areaId: 'Cellar',
    primarySurfaceId: 'ceramic_tile',
    substrateSurfaceId: 'stone',
    substrateCoupling: 0.24,
    isOutdoor: false,
    subZones: [
      {
        id: 'cellar_brown_runner_rug',
        label: 'Cellar Brown Runner Rug',
        topSurfaceId: 'rug',
        substrateSurfaceId: 'ceramic_tile',
        substrateCoupling: 0.24,
        shape: { kind: 'rect', xMin: 950, xMax: 1050, yMin: 0, yMax: 1830 },
      },
    ],
  },
  CellarRamp: { areaId: 'CellarRamp', primarySurfaceId: 'ceramic_tile', substrateSurfaceId: 'stone', substrateCoupling: 0.22, isOutdoor: false },
  BoilerRoom: { areaId: 'BoilerRoom', primarySurfaceId: 'stone', isOutdoor: false },
  Kitchen: { areaId: 'Kitchen', primarySurfaceId: 'kitchen_ceramic_tile', substrateSurfaceId: 'stone', substrateCoupling: 0.18, isOutdoor: false },
  DishWasherArea: { areaId: 'DishWasherArea', primarySurfaceId: 'dishwasher_ceramic_tile', substrateSurfaceId: 'concrete', substrateCoupling: 0.22, isOutdoor: false },
  LobbyStairwayAndRamps: { areaId: 'LobbyStairwayAndRamps', primarySurfaceId: 'stone', isOutdoor: false },
  SouthwestMezzanineStairwayAndRamps: {
    areaId: 'SouthwestMezzanineStairwayAndRamps',
    primarySurfaceId: 'carpet',
    substrateSurfaceId: 'stone',
    substrateCoupling: 0.26,
    isOutdoor: false,
  },

  GrandBallroom: { areaId: 'GrandBallroom', primarySurfaceId: 'hardwood', substrateSurfaceId: 'stone', substrateCoupling: 0.16, isOutdoor: false },
  GrandDiningRoom: { areaId: 'GrandDiningRoom', primarySurfaceId: 'hardwood', isOutdoor: false },
  GrandDiningRoomExtra: { areaId: 'GrandDiningRoomExtra', primarySurfaceId: 'hardwood', isOutdoor: false },
  GrandDiningRoomEast: { areaId: 'GrandDiningRoomEast', primarySurfaceId: 'hardwood', isOutdoor: false },
  RecyclingRoom: { areaId: 'RecyclingRoom', primarySurfaceId: 'stone', isOutdoor: false },
  CommunalStore: { areaId: 'CommunalStore', primarySurfaceId: 'ceramic_tile', substrateSurfaceId: 'stone', substrateCoupling: 0.16, isOutdoor: false },
  EastGrandArcade: { areaId: 'EastGrandArcade', primarySurfaceId: 'stone', isOutdoor: false },
  WestGrandArcade: { areaId: 'WestGrandArcade', primarySurfaceId: 'stone', isOutdoor: false },
  GrandArcadeExtension: { areaId: 'GrandArcadeExtension', primarySurfaceId: 'stone', isOutdoor: false },
  EastCommunalSpace: { areaId: 'EastCommunalSpace', primarySurfaceId: 'stone', isOutdoor: false },
  WestCommunalSpace: { areaId: 'WestCommunalSpace', primarySurfaceId: 'stone', isOutdoor: false },
  VendingMachineRoomEast: { areaId: 'VendingMachineRoomEast', primarySurfaceId: 'stone', isOutdoor: false },
  VendingMachineRoomWest: { areaId: 'VendingMachineRoomWest', primarySurfaceId: 'stone', isOutdoor: false },
  TheGrandGym: { areaId: 'TheGrandGym', primarySurfaceId: 'hardwood', substrateSurfaceId: 'concrete', substrateCoupling: 0.22, isOutdoor: false },
  NarrowDressageGym: { areaId: 'NarrowDressageGym', primarySurfaceId: 'hardwood', substrateSurfaceId: 'concrete', substrateCoupling: 0.22, isOutdoor: false },
  DiningRoomMezzanine: { areaId: 'DiningRoomMezzanine', primarySurfaceId: 'hardwood', substrateSurfaceId: 'stone', substrateCoupling: 0.16, isOutdoor: false },
  EastCommunalSpaceMezzanine: { areaId: 'EastCommunalSpaceMezzanine', primarySurfaceId: 'stone', isOutdoor: false },
  WestCommunalSpaceMezzanine: { areaId: 'WestCommunalSpaceMezzanine', primarySurfaceId: 'stone', isOutdoor: false },
  GrandBallroomsMezzanine: { areaId: 'GrandBallroomsMezzanine', primarySurfaceId: 'hardwood', substrateSurfaceId: 'stone', substrateCoupling: 0.16, isOutdoor: false },
  GrandPlaygroundsMezzanine: { areaId: 'GrandPlaygroundsMezzanine', primarySurfaceId: 'ceramic_tile', substrateSurfaceId: 'concrete', substrateCoupling: 0.15, isOutdoor: false },
  MeditationHallsMezzanine: { areaId: 'MeditationHallsMezzanine', primarySurfaceId: 'hardwood', substrateSurfaceId: 'stone', substrateCoupling: 0.18, isOutdoor: false },
  RastaManor2ndFloor: { areaId: 'RastaManor2ndFloor', primarySurfaceId: 'hardwood', isOutdoor: false },
  RastaManor3rdFloor: { areaId: 'RastaManor3rdFloor', primarySurfaceId: 'hardwood', isOutdoor: false },
  ManorTransitionPlaceholder: { areaId: 'ManorTransitionPlaceholder', primarySurfaceId: 'stone', isOutdoor: false },

  // Gardens, Paths & Farm
  Garden: { areaId: 'Garden', primarySurfaceId: 'dirt', substrateSurfaceId: 'soil', substrateCoupling: 0.35, isOutdoor: true },
  Adventure_Garden: { areaId: 'Adventure_Garden', primarySurfaceId: 'dirt', substrateSurfaceId: 'soil', substrateCoupling: 0.35, isOutdoor: true },
  AdventurePath: { areaId: 'AdventurePath', primarySurfaceId: 'dirt', isOutdoor: true },
  HedgePath: { areaId: 'HedgePath', primarySurfaceId: 'grass', substrateSurfaceId: 'soil', substrateCoupling: 0.20, isOutdoor: true },
  RastafariCave: { areaId: 'RastafariCave', primarySurfaceId: 'stone', isOutdoor: false },
  OpenTrench: { areaId: 'OpenTrench', primarySurfaceId: 'dirt', isOutdoor: true },
  Soca_Path: { areaId: 'Soca_Path', primarySurfaceId: 'dirt', isOutdoor: true },
  WestManorPath: { areaId: 'WestManorPath', primarySurfaceId: 'brick', substrateSurfaceId: 'stone', substrateCoupling: 0.22, isOutdoor: true },
  EastManorPath: { areaId: 'EastManorPath', primarySurfaceId: 'brick', substrateSurfaceId: 'stone', substrateCoupling: 0.22, isOutdoor: true },
  ElevatedPath: { areaId: 'ElevatedPath', primarySurfaceId: 'hardwood', isOutdoor: true },
  PablotsFarm: { areaId: 'PablotsFarm', primarySurfaceId: 'grass', substrateSurfaceId: 'soil', substrateCoupling: 0.24, isOutdoor: true },
  PablotsPonyField: { areaId: 'PablotsPonyField', primarySurfaceId: 'grass', isOutdoor: true },
  PrincessTrinikasRidingPaths: { areaId: 'PrincessTrinikasRidingPaths', primarySurfaceId: 'dirt', isOutdoor: true },

  // Warp Rooms with Accurate Rug Geometry
  GardenSpecificWarpRoom: {
    areaId: 'GardenSpecificWarpRoom',
    primarySurfaceId: 'ceramic_tile',
    substrateSurfaceId: 'stone',
    substrateCoupling: 0.14,
    isOutdoor: false,
    subZones: [
      {
        id: 'garden_warp_room_green_rug',
        label: 'White Rose Green Garden Rug',
        topSurfaceId: 'rug',
        substrateSurfaceId: 'ceramic_tile',
        substrateCoupling: 0.22,
        shape: { kind: 'rect', xMin: 75, xMax: 175, yMin: 37.5, yMax: 62.5 },
      },
    ],
  },
  WesternWarpRoom: {
    areaId: 'WesternWarpRoom',
    primarySurfaceId: 'hardwood',
    substrateSurfaceId: 'stone',
    substrateCoupling: 0.16,
    isOutdoor: false,
    subZones: [
      {
        id: 'western_warp_cowhide_rug',
        label: 'Feral Cowhide Circular Rug',
        topSurfaceId: 'cowhide_rug',
        substrateSurfaceId: 'hardwood',
        substrateCoupling: 0.28,
        shape: { kind: 'circle', centerX: 125, centerY: 125, radius: 60 },
      },
    ],
  },
  BabylonIsFinallyFallen: {
    areaId: 'BabylonIsFinallyFallen',
    primarySurfaceId: 'ceramic_tile',
    substrateSurfaceId: 'stone',
    substrateCoupling: 0.15,
    isOutdoor: false,
    subZones: [
      {
        id: 'babylon_fallen_center_rug',
        label: 'African Vegetation Center Rug',
        topSurfaceId: 'rug',
        substrateSurfaceId: 'ceramic_tile',
        substrateCoupling: 0.22,
        shape: { kind: 'rect', xMin: 10, xMax: 190, yMin: 12.5, yMax: 237.5 },
      },
    ],
  },
  SoutheastCoastWarpRoom: { areaId: 'SoutheastCoastWarpRoom', primarySurfaceId: 'stone', isOutdoor: false },
  FuturisticFrenzy: { areaId: 'FuturisticFrenzy', primarySurfaceId: 'concrete', isOutdoor: true },
  WesternTarsisEffect: { areaId: 'WesternTarsisEffect', primarySurfaceId: 'stone', isOutdoor: false },

  // Allison's Manor & Barn
  AllisonsPorch: { areaId: 'AllisonsPorch', primarySurfaceId: 'hardwood', isOutdoor: true },
  AllisonsFoyer: { areaId: 'AllisonsFoyer', primarySurfaceId: 'marble', substrateSurfaceId: 'stone', substrateCoupling: 0.14, isOutdoor: false },
  Allisons2ndFloor: { areaId: 'Allisons2ndFloor', primarySurfaceId: 'hardwood', isOutdoor: false },
  Allisons3rdFloor: { areaId: 'Allisons3rdFloor', primarySurfaceId: 'hardwood', isOutdoor: false },
  AllisonsRooftop: { areaId: 'AllisonsRooftop', primarySurfaceId: 'concrete', isOutdoor: true },
  AllisonsRestaurant: { areaId: 'AllisonsRestaurant', primarySurfaceId: 'hardwood', isOutdoor: false },
  AllisonsRestaurantOutdoor: { areaId: 'AllisonsRestaurantOutdoor', primarySurfaceId: 'hardwood', isOutdoor: true },
  AllisonsStore: { areaId: 'AllisonsStore', primarySurfaceId: 'hardwood', isOutdoor: false },
  AllisonsMountainsWarpRoom: { areaId: 'AllisonsMountainsWarpRoom', primarySurfaceId: 'stone', isOutdoor: false },
  AllisonsAmusementParkHouse: { areaId: 'AllisonsAmusementParkHouse', primarySurfaceId: 'hardwood', isOutdoor: false },
  Barn: { areaId: 'Barn', primarySurfaceId: 'hardwood', substrateSurfaceId: 'soil', substrateCoupling: 0.24, isOutdoor: false },
  Barn2ndFloor: { areaId: 'Barn2ndFloor', primarySurfaceId: 'ceramic_tile', substrateSurfaceId: 'hardwood', substrateCoupling: 0.20, isOutdoor: false },

  // Adventure House
  AdventureHouseFoyer: { areaId: 'AdventureHouseFoyer', primarySurfaceId: 'ceramic_tile', isOutdoor: false },
  AdventureHouseHallway: { areaId: 'AdventureHouseHallway', primarySurfaceId: 'hardwood', isOutdoor: false },
  AdventureHouseTeaRoom: { areaId: 'AdventureHouseTeaRoom', primarySurfaceId: 'ceramic_tile', isOutdoor: false },
  AdventureHouseNarrowHallway: { areaId: 'AdventureHouseNarrowHallway', primarySurfaceId: 'carpet', substrateSurfaceId: 'hardwood', substrateCoupling: 0.24, isOutdoor: false },
  AdventureHouseMusicRoom: { areaId: 'AdventureHouseMusicRoom', primarySurfaceId: 'hardwood', isOutdoor: false },
  AdventureHouseBridgeHallway: { areaId: 'AdventureHouseBridgeHallway', primarySurfaceId: 'hardwood', isOutdoor: true },
  AdventureHouseTrenchHallway: { areaId: 'AdventureHouseTrenchHallway', primarySurfaceId: 'ceramic_tile', isOutdoor: false },

  // Mini Manor
  MiniManor: { areaId: 'MiniManor', primarySurfaceId: 'hardwood', isOutdoor: false },
  MiniFrontPorch: { areaId: 'MiniFrontPorch', primarySurfaceId: 'ceramic_tile', substrateSurfaceId: 'stone', substrateCoupling: 0.18, isOutdoor: true },
  MiniBackPorch: { areaId: 'MiniBackPorch', primarySurfaceId: 'ceramic_tile', substrateSurfaceId: 'stone', substrateCoupling: 0.18, isOutdoor: true },
  MiniGarden: { areaId: 'MiniGarden', primarySurfaceId: 'grass', isOutdoor: true },
  MiniStreet: { areaId: 'MiniStreet', primarySurfaceId: 'asphalt', isOutdoor: true },
  MiniSidewalk: { areaId: 'MiniSidewalk', primarySurfaceId: 'brick', substrateSurfaceId: 'stone', substrateCoupling: 0.22, isOutdoor: true },
  MiniWestManorPath: { areaId: 'MiniWestManorPath', primarySurfaceId: 'brick', substrateSurfaceId: 'stone', substrateCoupling: 0.22, isOutdoor: true },
  MiniEastManorPath: { areaId: 'MiniEastManorPath', primarySurfaceId: 'brick', substrateSurfaceId: 'stone', substrateCoupling: 0.22, isOutdoor: true },

  // Wanda's, Maria's & Arena Courses
  WandasWarpHouse: { areaId: 'WandasWarpHouse', primarySurfaceId: 'hardwood', isOutdoor: false },
  WandaWestFarmHallway: { areaId: 'WandaWestFarmHallway', primarySurfaceId: 'hardwood', isOutdoor: false },
  WandaWestBarnWarpHouse: { areaId: 'WandaWestBarnWarpHouse', primarySurfaceId: 'hardwood', isOutdoor: false },
  WandaEastBrickHallway: { areaId: 'WandaEastBrickHallway', primarySurfaceId: 'brick', isOutdoor: false },
  WandaEastSquareHouse: { areaId: 'WandaEastSquareHouse', primarySurfaceId: 'hardwood', isOutdoor: false },
  MariasWarpCastle: { areaId: 'MariasWarpCastle', primarySurfaceId: 'stone', isOutdoor: false },
  WandaPlatform: { areaId: 'WandaPlatform', primarySurfaceId: 'stone', isOutdoor: true },
  PortalTunnel: { areaId: 'PortalTunnel', primarySurfaceId: 'stone', isOutdoor: false },
  Do_You_Remember_This: { areaId: 'Do_You_Remember_This', primarySurfaceId: 'asphalt', substrateSurfaceId: 'concrete', substrateCoupling: 0.20, isOutdoor: true },
  AIGeneratedLevel: { areaId: 'AIGeneratedLevel', primarySurfaceId: 'hardwood', isOutdoor: false },

  // Pink House & StoryBook
  PinkHouseFoyer: { areaId: 'PinkHouseFoyer', primarySurfaceId: 'ceramic_tile', substrateSurfaceId: 'stone', substrateCoupling: 0.15, isOutdoor: false },
  PinkHouseTeaRoom: { areaId: 'PinkHouseTeaRoom', primarySurfaceId: 'ceramic_tile', substrateSurfaceId: 'stone', substrateCoupling: 0.15, isOutdoor: false },
  PinkHouseDiningRoom: { areaId: 'PinkHouseDiningRoom', primarySurfaceId: 'hardwood', substrateSurfaceId: 'stone', substrateCoupling: 0.16, isOutdoor: false },
  PinkHouseKitchen: { areaId: 'PinkHouseKitchen', primarySurfaceId: 'stone', substrateSurfaceId: 'concrete', substrateCoupling: 0.16, isOutdoor: false },
  PoodleRideStoryBookDecisionZone: { areaId: 'PoodleRideStoryBookDecisionZone', primarySurfaceId: 'hardwood', substrateSurfaceId: 'stone', substrateCoupling: 0.16, isOutdoor: false },
  PrincessTrinikasPathDecisionZone: { areaId: 'PrincessTrinikasPathDecisionZone', primarySurfaceId: 'hardwood', substrateSurfaceId: 'stone', substrateCoupling: 0.16, isOutdoor: false },
  AllisonsDecisionZone: { areaId: 'AllisonsDecisionZone', primarySurfaceId: 'hardwood', substrateSurfaceId: 'stone', substrateCoupling: 0.16, isOutdoor: false },
  SpectatorArea: { areaId: 'SpectatorArea', primarySurfaceId: 'stone', substrateSurfaceId: 'concrete', substrateCoupling: 0.16, isOutdoor: false },
  SoutheastWarpRoom: { areaId: 'SoutheastWarpRoom', primarySurfaceId: 'stone', substrateSurfaceId: 'concrete', substrateCoupling: 0.16, isOutdoor: false },

  // Pixel Garden Gallop Outdoor Grass Courses (Dynamically Generated — Zero Hardcoding)
  ...Object.fromEntries(
    [
      'PixelGardenGallopDecisionZone',
      ...Array.from({ length: 8 }, (_, idx) => `PixelGardenGallop_Course_${idx + 1}`),
    ].map((areaId) => [
      areaId,
      {
        areaId,
        primarySurfaceId: 'grass',
        substrateSurfaceId: 'soil',
        substrateCoupling: 0.22,
        isOutdoor: true,
      } satisfies AreaSurfaceBlueprint,
    ])
  ),

  // StoryBook Outdoor Timber Courses (Dynamically Generated — Zero Hardcoding)
  ...Object.fromEntries(
    [
      'PoodleRideStoryBookCourse',
      'PoodleRideStoryBookInitialPath',
      'PoodleRideStoryBookCourse1_Seg1',
      'PoodleRideStoryBookCourse1_Break1',
      'PoodleRideStoryBookCourse1_Seg2',
      'PoodleRideStoryBookCourse1_Break2',
      'PoodleRideStoryBookCourse1_Seg3',
      'PoodleRideStoryBookCourse1_Break3',
      'PoodleRideStoryBookCourse1_Seg4',
      'PoodleRideStoryBookGoalZone',
    ].map((areaId) => [
      areaId,
      {
        areaId,
        primarySurfaceId: 'hardwood',
        substrateSurfaceId: 'soil',
        substrateCoupling: 0.20,
        isOutdoor: true,
      } satisfies AreaSurfaceBlueprint,
    ])
  ),

  // World 1 Levels 2-20 (Dynamically derived from WORLD_1_ARENA_BLUEPRINTS - Zero Hardcoding)
  ...Object.fromEntries(
    WORLD_1_ARENA_BLUEPRINTS.filter((bp) => bp.areaId !== 'Do_You_Remember_This').map((bp) => [
      bp.areaId,
      {
        areaId: bp.areaId,
        primarySurfaceId: bp.surfaceId,
        substrateSurfaceId: bp.isOutdoor
          ? bp.surfaceId === 'grass' || bp.surfaceId === 'dirt'
            ? 'soil'
            : 'concrete'
          : 'stone',
        substrateCoupling: bp.surfaceId === 'grass' || bp.surfaceId === 'dirt' ? 0.24 : 0.16,
        isOutdoor: bp.isOutdoor,
      } satisfies AreaSurfaceBlueprint,
    ])
  ),
};
