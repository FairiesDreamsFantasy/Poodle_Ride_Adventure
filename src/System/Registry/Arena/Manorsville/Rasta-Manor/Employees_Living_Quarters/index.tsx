/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/**
 * Pure, Zero-Dependency Spatial & Architectural Registry for Rasta-Manor's
 * Employees' Living Quarters (2000 x 1000 feet).
 *
 * Acyclic DAG Guarantee:
 * Imports NOTHING from renderers, GameLogic, PlaceResolver, or ArenaRegistryConfig,
 * ensuring zero circular initialization / TDZ issues.
 */

export const LIVING_QUARTERS_DIMENSIONS = {
  width: 2000,
  height: 1000,
  ceilingHeightFeet: 12,
  exteriorDoorHeightFeet: 8.0,
} as const;

export const LIVING_QUARTERS_CORRIDOR = {
  xMin: 0,
  xMax: 1580,
  yMin: 450,
  yMax: 550,
  northWallYMin: 550,
  northWallYMax: 560,
  southWallYMin: 440,
  southWallYMax: 450,
  foyerOpenXMin: 1590,
  doorOpeningsX: [
    { xMin: 380, xMax: 420 },
    { xMin: 930, xMax: 970 },
    { xMin: 1330, xMax: 1370 },
  ] as const,
} as const;

export const LIVING_QUARTERS_PARTITIONS = [
  { xMin: 700, xMax: 710 },
  { xMin: 1100, xMax: 1110 },
  { xMin: 1500, xMax: 1510 },
] as const;

export const LIVING_QUARTERS_EXTERIOR_DOORS = {
  west: {
    x: 0,
    yMin: 490,
    yMax: 510,
    heightFeet: 8.0,
    label: 'West Rastafari-Themed Sliding Wooden Doors (to Grand Ballroom)',
  },
  east: {
    x: 2000,
    yMin: 495,
    yMax: 505,
    heightFeet: 8.0,
    label: 'East Double Sliding Glass Doors (to East Grand Arcade)',
  },
} as const;

export type LivingQuartersZoneId =
  | 'EastMarbleFoyer'
  | 'RedOakCorridor'
  | 'ArcadeStaffLounge'
  | 'QuietMeditationNook'
  | 'LaundryUtilityLobby'
  | 'StaffDiningKitchen'
  | 'SupervisorQuarters'
  | 'LaundryLinenRoom';

export interface LivingQuartersChamberRect {
  id: LivingQuartersZoneId;
  name: string;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  floorMaterial: 'marble' | 'hardwood' | 'ceramic_tile';
}

export const LIVING_QUARTERS_ZONES: Record<LivingQuartersZoneId, LivingQuartersChamberRect> = {
  EastMarbleFoyer: {
    id: 'EastMarbleFoyer',
    name: 'East Marble Reception Foyer',
    xMin: 1580,
    xMax: 2000,
    yMin: 0,
    yMax: 1000,
    floorMaterial: 'marble',
  },
  RedOakCorridor: {
    id: 'RedOakCorridor',
    name: 'Central Red-Oak Corridor',
    xMin: 0,
    xMax: 1580,
    yMin: 450,
    yMax: 550,
    floorMaterial: 'hardwood',
  },
  ArcadeStaffLounge: {
    id: 'ArcadeStaffLounge',
    name: 'Arcade Staff Recreation Lounge',
    xMin: 0,
    xMax: 700,
    yMin: 560,
    yMax: 1000,
    floorMaterial: 'ceramic_tile',
  },
  QuietMeditationNook: {
    id: 'QuietMeditationNook',
    name: 'Quiet Meditation Nook & Library',
    xMin: 710,
    xMax: 1100,
    yMin: 560,
    yMax: 1000,
    floorMaterial: 'ceramic_tile',
  },
  LaundryUtilityLobby: {
    id: 'LaundryUtilityLobby',
    name: 'Utility & Elevator Lobby',
    xMin: 1110,
    xMax: 1500,
    yMin: 560,
    yMax: 1000,
    floorMaterial: 'ceramic_tile',
  },
  StaffDiningKitchen: {
    id: 'StaffDiningKitchen',
    name: 'Chef & Staff Dining Kitchen',
    xMin: 0,
    xMax: 700,
    yMin: 0,
    yMax: 440,
    floorMaterial: 'ceramic_tile',
  },
  SupervisorQuarters: {
    id: 'SupervisorQuarters',
    name: 'Supervisor Quarters',
    xMin: 710,
    xMax: 1100,
    yMin: 0,
    yMax: 440,
    floorMaterial: 'ceramic_tile',
  },
  LaundryLinenRoom: {
    id: 'LaundryLinenRoom',
    name: 'Laundry & Linen Room',
    xMin: 1110,
    xMax: 1500,
    yMin: 0,
    yMax: 440,
    floorMaterial: 'ceramic_tile',
  },
};

export const LIVING_QUARTERS_RUGS = {
  rastaMedallion: {
    centerX: 1800,
    centerY: 500,
    radius: 150,
  },
  quietMeditationNook: {
    centerX: 910,
    centerY: 780,
    radius: 45,
  },
} as const;

export const LIVING_QUARTERS_STAFF_PLACEMENTS = [
  { variant: 1, name: 'Althea Rose', x: 1680, y: 500, scale: 1.3, zone: 'EastMarbleFoyer' as LivingQuartersZoneId },
  { variant: 3, name: 'Nesta Shoshana', x: 410, y: 880, scale: 1.2, zone: 'ArcadeStaffLounge' as LivingQuartersZoneId },
  { variant: 6, name: 'Kenzo Shinto', x: 510, y: 880, scale: 1.2, zone: 'ArcadeStaffLounge' as LivingQuartersZoneId },
  { variant: 5, name: 'Marcus Jah-B', x: 910, y: 780, scale: 1.1, zone: 'QuietMeditationNook' as LivingQuartersZoneId },
  { variant: 8, name: 'Little Rahula', x: 480, y: 240, scale: 1.0, zone: 'StaffDiningKitchen' as LivingQuartersZoneId },
] as const;

export const resolveLivingQuartersZone = (x: number, y: number): LivingQuartersZoneId => {
  if (x >= LIVING_QUARTERS_ZONES.EastMarbleFoyer.xMin) return 'EastMarbleFoyer';
  if (y >= LIVING_QUARTERS_CORRIDOR.yMin && y <= LIVING_QUARTERS_CORRIDOR.yMax) {
    return 'RedOakCorridor';
  }
  if (y > LIVING_QUARTERS_CORRIDOR.northWallYMin) {
    if (x < 710) return 'ArcadeStaffLounge';
    if (x < 1110) return 'QuietMeditationNook';
    return 'LaundryUtilityLobby';
  }
  if (x < 710) return 'StaffDiningKitchen';
  if (x < 1110) return 'SupervisorQuarters';
  return 'LaundryLinenRoom';
};

export const EmployeesLivingQuartersRegistry = {
  id: 'EmployeesLivingQuarters' as const,
  name: "Employees' Living Quarters",
  dimensions: LIVING_QUARTERS_DIMENSIONS,
  corridor: LIVING_QUARTERS_CORRIDOR,
  partitions: LIVING_QUARTERS_PARTITIONS,
  exteriorDoors: LIVING_QUARTERS_EXTERIOR_DOORS,
  zones: LIVING_QUARTERS_ZONES,
  rugs: LIVING_QUARTERS_RUGS,
  staffPlacements: LIVING_QUARTERS_STAFF_PLACEMENTS,
};
