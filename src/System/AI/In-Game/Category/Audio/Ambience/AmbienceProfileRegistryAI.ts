/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Audio/Ambience/AmbienceProfileRegistryAI.ts
 *
 * Declarative, Zero-Hardcode Ambience Registry for the entire game.
 * Replaces scattered if/else ambience trees with structured acoustic profiles
 * for North of Rasta-Manor, South of Rasta-Manor, Adventure House, Allison's
 * Manor, Warp Houses, Courses, and all World 1 ambience themes.
 */

import { DirectionalEmitterProfile } from './AmbienceSpatialAcousticsAI';

export type AmbienceSoundActionKind =
  | 'wind_in_bushes'
  | 'ambient_garden'
  | 'south_chimes'
  | 'railway_rumble'
  | 'opossum_hunt'
  | 'archway_reverb'
  | 'ambient_street'
  | 'ambient_farm'
  | 'rocking_goat'
  | 'rocking_horse'
  | 'piano_music'
  | 'bulldog_bark'
  | 'yellow_poodle_bark';

export interface AmbienceLayerRule {
  readonly kind: AmbienceSoundActionKind;
  /** Base probability [0..1] per ambient tick; 1 = continuous/always. */
  readonly probability: number;
  /** Optional probability when in the South 60% of the room. */
  readonly southZoneProbability?: number;
  readonly volume?: number;
  /** Spatial mode: 'random' scatters panX/panZ, 'emitter' uses spatial acoustic vector, 'fixed' uses fixedPan. */
  readonly spatial?: 'random' | 'emitter' | 'fixed';
  readonly fixedPan?: readonly [number, number, number];
  /** Optional spatial trigger condition. */
  readonly zoneCondition?: 'south_edge_20pct' | 'near_east_archway_reverb' | 'nocturnal_cst';
}

export interface AreaAmbienceProfile {
  readonly domain: 'NorthOfRastaManor' | 'SouthOfRastaManor' | 'RastaManorInterior' | 'AdventureHouse' | 'AllisonsManor' | 'WarpHouse' | 'Course';
  readonly layers: ReadonlyArray<AmbienceLayerRule>;
}

/**
 * Areas strictly isolated from North Manorsville street acoustics (South sanctuary rule).
 */
export const STREET_ISOLATED_AREAS: ReadonlySet<string> = new Set([
  'BackPorch',
  'MiniBackPorch',
  'Garden',
  'MiniGarden',
  'SimulatedGardenArea',
  'GardenSpecificWarpRoom',
]);

/**
 * Declarative North-of-Rasta-Manor Street & Sidewalk acoustic emitters.
 * Replaces hardcoded area-name if/else checks with real distance & directional occlusion physics.
 */
export const NORTH_STREET_ACOUSTIC_PROFILES: Readonly<Record<string, DirectionalEmitterProfile>> = {
  // Directly on or facing Manorsville's peaceful car-free street North of Rasta-Manor
  Street: { anchor: 'North', boundaryOffsetY: 0, baseVolume: 0.055, minVolume: 0.045, refDistance: 1200, openFilterHz: 420, occludedFilterHz: 360, constantField: true },
  MiniStreet: { anchor: 'North', boundaryOffsetY: 0, baseVolume: 0.055, minVolume: 0.045, refDistance: 1200, openFilterHz: 420, occludedFilterHz: 360, constantField: true },
  Sidewalk: { anchor: 'North', boundaryOffsetY: 20, baseVolume: 0.055, minVolume: 0.04, refDistance: 900, openFilterHz: 410, occludedFilterHz: 340, constantField: true },
  MiniSidewalk: { anchor: 'North', boundaryOffsetY: 20, baseVolume: 0.055, minVolume: 0.04, refDistance: 900, openFilterHz: 410, occludedFilterHz: 340, constantField: true },
  FrontPorch: { anchor: 'North', boundaryOffsetY: 40, baseVolume: 0.055, minVolume: 0.038, refDistance: 850, openFilterHz: 400, occludedFilterHz: 310, constantField: true },
  MiniFrontPorch: { anchor: 'North', boundaryOffsetY: 40, baseVolume: 0.055, minVolume: 0.038, refDistance: 850, openFilterHz: 400, occludedFilterHz: 310, constantField: true },
  AdventurePath: { anchor: 'North', boundaryOffsetY: 60, baseVolume: 0.042, minVolume: 0.015, refDistance: 700, openFilterHz: 380, occludedFilterHz: 260 },
  HedgePath: { anchor: 'North', boundaryOffsetY: 80, baseVolume: 0.032, minVolume: 0.010, refDistance: 650, openFilterHz: 350, occludedFilterHz: 240 },
  WestManorPath: { anchor: 'North', boundaryOffsetY: 120, baseVolume: 0.038, minVolume: 0.008, refDistance: 600, openFilterHz: 370, occludedFilterHz: 240 },
  EastManorPath: { anchor: 'North', boundaryOffsetY: 120, baseVolume: 0.038, minVolume: 0.008, refDistance: 600, openFilterHz: 370, occludedFilterHz: 240 },
  MiniWestManorPath: { anchor: 'North', boundaryOffsetY: 120, baseVolume: 0.038, minVolume: 0.008, refDistance: 600, openFilterHz: 370, occludedFilterHz: 240 },
  MiniEastManorPath: { anchor: 'North', boundaryOffsetY: 120, baseVolume: 0.038, minVolume: 0.008, refDistance: 600, openFilterHz: 370, occludedFilterHz: 240 },

  // North-facing interior grand rooms that attenuate street sound naturally with distance and facing
  Foyer: { anchor: 'North', boundaryOffsetY: 0, baseVolume: 0.055, minVolume: 0.002, refDistance: 500, openFilterHz: 400, occludedFilterHz: 220 },
  FoyerWest1: { anchor: 'North', boundaryOffsetY: 0, baseVolume: 0.045, minVolume: 0.002, refDistance: 500, openFilterHz: 380, occludedFilterHz: 210 },
  FoyerWest2: { anchor: 'North', boundaryOffsetY: 0, baseVolume: 0.038, minVolume: 0.002, refDistance: 500, openFilterHz: 360, occludedFilterHz: 200 },
  FoyerEast1: { anchor: 'North', boundaryOffsetY: 0, baseVolume: 0.045, minVolume: 0.002, refDistance: 500, openFilterHz: 380, occludedFilterHz: 210 },
  FoyerEast2: { anchor: 'North', boundaryOffsetY: 0, baseVolume: 0.038, minVolume: 0.002, refDistance: 500, openFilterHz: 360, occludedFilterHz: 200 },
  TheGrandPlayground: { anchor: 'North', boundaryOffsetY: 0, baseVolume: 0.055, minVolume: 0.002, refDistance: 500, openFilterHz: 400, occludedFilterHz: 220 },
  GrandBallroom: { anchor: 'North', boundaryOffsetY: 0, baseVolume: 0.055, minVolume: 0.002, refDistance: 500, openFilterHz: 400, occludedFilterHz: 220 },
  MeditationHallLibrary: { anchor: 'North', boundaryOffsetY: 0, baseVolume: 0.020, minVolume: 0.001, refDistance: 300, openFilterHz: 220, occludedFilterHz: 180 },
};

/**
 * Declarative South-aligned Wind Chime acoustic emitters (preserved scientific alignments).
 */
export const SOUTH_CHIME_ACOUSTIC_PROFILES: Readonly<Record<string, DirectionalEmitterProfile>> = {
  Garden: { anchor: 'South', boundaryOffsetY: 0, baseVolume: 0.055, minVolume: 0.006, refDistance: 500 },
  MiniGarden: { anchor: 'South', boundaryOffsetY: 0, baseVolume: 0.055, minVolume: 0.006, refDistance: 500 },
  BackPorch: { anchor: 'South', boundaryOffsetY: -180, baseVolume: 0.048, minVolume: 0.012, refDistance: 350 },
  MiniBackPorch: { anchor: 'South', boundaryOffsetY: -180, baseVolume: 0.048, minVolume: 0.012, refDistance: 350 },
  MeditationHall: { anchor: 'South', boundaryOffsetY: -250, baseVolume: 0.042, minVolume: 0.003, refDistance: 240, doorwayBoostVolume: 0.075 },
  MeditationHallLibrary: { anchor: 'South', boundaryOffsetY: -300, baseVolume: 0.036, minVolume: 0.002, refDistance: 240 },
  Kitchen: { anchor: 'South', boundaryOffsetY: -260, baseVolume: 0.028, minVolume: 0.003, refDistance: 320 },
  DishWasherArea: { anchor: 'South', boundaryOffsetY: -500, baseVolume: 0.022, minVolume: 0.002, refDistance: 380 },
};

/**
 * Declarative Ambience Layers per Area across the entire game.
 */
export const AREA_AMBIENCE_PROFILES: Readonly<Record<string, AreaAmbienceProfile>> = {
  // === NORTH OF RASTA-MANOR ===
  FrontPorch: {
    domain: 'NorthOfRastaManor',
    layers: [
      { kind: 'wind_in_bushes', probability: 0.20, spatial: 'random' },
      { kind: 'ambient_garden', probability: 1.0, volume: 0.02, spatial: 'fixed', fixedPan: [0, 0, 0] },
    ],
  },
  MiniFrontPorch: {
    domain: 'NorthOfRastaManor',
    layers: [
      { kind: 'wind_in_bushes', probability: 0.20, spatial: 'random' },
      { kind: 'ambient_garden', probability: 1.0, volume: 0.02, spatial: 'fixed', fixedPan: [0, 0, 0] },
    ],
  },
  Sidewalk: {
    domain: 'NorthOfRastaManor',
    layers: [{ kind: 'wind_in_bushes', probability: 0.20, spatial: 'random' }],
  },
  MiniSidewalk: {
    domain: 'NorthOfRastaManor',
    layers: [{ kind: 'wind_in_bushes', probability: 0.20, spatial: 'random' }],
  },
  Street: {
    domain: 'NorthOfRastaManor',
    layers: [{ kind: 'wind_in_bushes', probability: 0.20, spatial: 'random' }],
  },
  MiniStreet: {
    domain: 'NorthOfRastaManor',
    layers: [{ kind: 'wind_in_bushes', probability: 0.20, spatial: 'random' }],
  },
  AdventurePath: {
    domain: 'NorthOfRastaManor',
    layers: [
      { kind: 'wind_in_bushes', probability: 0.28, spatial: 'random' },
      { kind: 'ambient_garden', probability: 0.35, volume: 0.028, spatial: 'fixed', fixedPan: [0, 0, -1] },
    ],
  },
  HedgePath: {
    domain: 'NorthOfRastaManor',
    layers: [
      { kind: 'wind_in_bushes', probability: 0.35, spatial: 'random' },
      { kind: 'ambient_garden', probability: 0.4, volume: 0.03, spatial: 'fixed', fixedPan: [0, 0, -1] },
    ],
  },
  WestManorPath: {
    domain: 'NorthOfRastaManor',
    layers: [{ kind: 'wind_in_bushes', probability: 0.22, spatial: 'random' }],
  },
  EastManorPath: {
    domain: 'NorthOfRastaManor',
    layers: [{ kind: 'wind_in_bushes', probability: 0.22, spatial: 'random' }],
  },

  // === SOUTH OF RASTA-MANOR ===
  Garden: {
    domain: 'SouthOfRastaManor',
    layers: [
      { kind: 'south_chimes', probability: 1.0, spatial: 'emitter' },
      { kind: 'ambient_garden', probability: 1.0, volume: 0.045, spatial: 'fixed', fixedPan: [0, 0, -1] },
      { kind: 'railway_rumble', probability: 1.0, spatial: 'emitter', zoneCondition: 'south_edge_20pct' },
      { kind: 'wind_in_bushes', probability: 0.25, spatial: 'random' },
      { kind: 'opossum_hunt', probability: 0.10, spatial: 'random', zoneCondition: 'nocturnal_cst' },
    ],
  },
  MiniGarden: {
    domain: 'SouthOfRastaManor',
    layers: [
      { kind: 'south_chimes', probability: 1.0, spatial: 'emitter' },
      { kind: 'ambient_garden', probability: 1.0, volume: 0.04, spatial: 'fixed', fixedPan: [0, 0, -1] },
      { kind: 'wind_in_bushes', probability: 0.22, spatial: 'random' },
    ],
  },
  BackPorch: {
    domain: 'SouthOfRastaManor',
    layers: [
      { kind: 'ambient_garden', probability: 0.30, volume: 0.035, spatial: 'fixed', fixedPan: [0, 0, 0] },
      { kind: 'south_chimes', probability: 0.50, spatial: 'emitter' },
      { kind: 'wind_in_bushes', probability: 0.20, spatial: 'random' },
    ],
  },
  MiniBackPorch: {
    domain: 'SouthOfRastaManor',
    layers: [
      { kind: 'ambient_garden', probability: 0.30, volume: 0.035, spatial: 'fixed', fixedPan: [0, 0, 0] },
      { kind: 'south_chimes', probability: 0.50, spatial: 'emitter' },
    ],
  },
  MeditationHall: {
    domain: 'SouthOfRastaManor',
    layers: [{ kind: 'south_chimes', probability: 0.20, southZoneProbability: 0.50, spatial: 'emitter' }],
  },
  MeditationHallLibrary: {
    domain: 'SouthOfRastaManor',
    layers: [
      { kind: 'south_chimes', probability: 0.15, southZoneProbability: 0.35, spatial: 'emitter' },
      { kind: 'wind_in_bushes', probability: 0.10, spatial: 'fixed', fixedPan: [0, 0, 0] },
      { kind: 'archway_reverb', probability: 0.30, spatial: 'fixed', fixedPan: [1, 0, 0], zoneCondition: 'near_east_archway_reverb' },
    ],
  },
  Kitchen: {
    domain: 'SouthOfRastaManor',
    layers: [{ kind: 'south_chimes', probability: 0.30, spatial: 'emitter' }],
  },
  DishWasherArea: {
    domain: 'SouthOfRastaManor',
    layers: [{ kind: 'south_chimes', probability: 0.30, spatial: 'emitter' }],
  },

  // === ADVENTURE HOUSE ===
  AdventureHouseFoyer: {
    domain: 'AdventureHouse',
    layers: [{ kind: 'rocking_goat', probability: 0.40, spatial: 'fixed', fixedPan: [0, 0, 0] }],
  },
  AdventureHouseTeaRoom: {
    domain: 'AdventureHouse',
    layers: [{ kind: 'rocking_horse', probability: 0.50, spatial: 'fixed', fixedPan: [0, 0, 0] }],
  },
  AdventureHouseMusicRoom: {
    domain: 'AdventureHouse',
    layers: [{ kind: 'piano_music', probability: 1.0, spatial: 'fixed', fixedPan: [0, 0, 0] }],
  },
  AdventureHouseTrenchHallway: {
    domain: 'AdventureHouse',
    layers: [
      { kind: 'bulldog_bark', probability: 0.30, spatial: 'fixed', fixedPan: [-1, 0, 0] },
      { kind: 'yellow_poodle_bark', probability: 0.30, spatial: 'fixed', fixedPan: [1, 0, 0] },
    ],
  },

  // === FARM & COURSES ===
  PablotsFarm: {
    domain: 'AllisonsManor',
    layers: [{ kind: 'ambient_farm', probability: 1.0, spatial: 'fixed', fixedPan: [0, 0, 0] }],
  },
  PablotsPonyField: {
    domain: 'AllisonsManor',
    layers: [{ kind: 'ambient_farm', probability: 1.0, spatial: 'fixed', fixedPan: [0, 0, 0] }],
  },
  Soca_Path: {
    domain: 'Course',
    layers: [{ kind: 'wind_in_bushes', probability: 0.10, spatial: 'random' }],
  },
};

/**
 * Declarative World 1 Ambience Theme Matrix (zero switch-sprawl).
 */
export interface World1ThemeRule {
  readonly windProb?: number;
  readonly gardenProb?: number;
  readonly gardenVol?: number;
  readonly chimesProb?: number;
  readonly chimesOnlyInGoalZone?: boolean;
  readonly archwayProb?: number;
  readonly windRequiresOutdoor?: boolean;
}

export const WORLD_1_AMBIENCE_THEME_MATRIX: Readonly<Record<string, World1ThemeRule>> = {
  path_wind_bushes: { windProb: 0.38, gardenProb: 0.25, gardenVol: 0.032, chimesProb: 0.32, chimesOnlyInGoalZone: true },
  botanical_garden: { gardenProb: 1.0, gardenVol: 0.046, windProb: 0.35, chimesProb: 0.24 },
  conservatory: { gardenProb: 1.0, gardenVol: 0.046, windProb: 0.35, chimesProb: 0.24 },
  wind_courtyard: { windProb: 0.42, gardenProb: 0.28, gardenVol: 0.036, chimesProb: 0.22 },
  meadow_breeze: { windProb: 0.42, gardenProb: 0.28, gardenVol: 0.036, chimesProb: 0.22 },
  cypress_wind: { windProb: 0.42, gardenProb: 0.28, gardenVol: 0.036, chimesProb: 0.22 },
  water_plaza: { windProb: 0.28, chimesProb: 0.32, archwayProb: 0.20 },
  fountain_plaza: { windProb: 0.28, chimesProb: 0.32, archwayProb: 0.20 },
  mirror_courtyard: { windProb: 0.28, chimesProb: 0.32, archwayProb: 0.20 },
  glass_chimes: { chimesProb: 0.45, archwayProb: 0.24, windProb: 0.22, windRequiresOutdoor: true },
  grand_finale: { chimesProb: 0.45, archwayProb: 0.24, windProb: 0.22, windRequiresOutdoor: true },
};
