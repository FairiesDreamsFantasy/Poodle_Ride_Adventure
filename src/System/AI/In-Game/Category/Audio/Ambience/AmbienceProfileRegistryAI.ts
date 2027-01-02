/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Audio/Ambience/AmbienceProfileRegistryAI.ts
 *
 * Declarative, Zero-Hardcode Ambience Registry for the entire game.
 *
 * Canonical Acoustic Geography of Rasta-Manor:
 * - North of Rasta-Manor: Car-free Street, Sidewalk, Front Porch.
 * - North of Garden (adjacent to Back Porch & South of Meditation Hall):
 *     Hanging Wind Chimes (`GARDEN_NORTH_CHIME_ACOUSTIC_PROFILES`).
 * - South Barrier of Garden ONLY (NOT Simulated Garden):
 *     40-foot safety barrier overlooking the running subterranean subway
 *     (`GARDEN_SOUTH_SUBWAY_ACOUSTIC_PROFILES`).
 */

import { DirectionalEmitterProfile } from './AmbienceSpatialAcousticsAI';

export type AmbienceSoundActionKind =
  | 'wind_in_bushes'
  | 'ambient_garden'
  | 'garden_north_chimes'
  | 'south_chimes'
  | 'railway_rumble'
  | 'subway_pass'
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
  /** Optional probability when near the room's acoustic approach zone (South 60% for Meditation Wing). */
  readonly southZoneProbability?: number;
  readonly volume?: number;
  /** Spatial mode: 'random' scatters panX/panZ, 'emitter' uses spatial acoustic vector, 'fixed' uses fixedPan. */
  readonly spatial?: 'random' | 'emitter' | 'fixed';
  readonly fixedPan?: readonly [number, number, number];
  /** Optional spatial trigger condition. */
  readonly zoneCondition?:
    | 'south_edge_20pct'
    | 'south_edge_35pct'
    | 'near_east_archway_reverb'
    | 'nocturnal_cst';
}

export interface AreaAmbienceProfile {
  readonly domain:
    | 'NorthOfRastaManor'
    | 'SouthOfRastaManor'
    | 'RastaManorInterior'
    | 'AdventureHouse'
    | 'AllisonsManor'
    | 'WarpHouse'
    | 'Course';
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
 */
export const NORTH_STREET_ACOUSTIC_PROFILES: Readonly<Record<string, DirectionalEmitterProfile>> = {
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
 * Declarative Wind Chime acoustic emitters anchored strictly to the NORTH of Rasta-Manor's Garden.
 * - Inside Garden / MiniGarden: anchor is 'North' (y = height, bordering Back Porch).
 * - Inside BackPorch, MeditationHall, Kitchen, DishWasherArea (which sit North of the Garden):
 *   the Garden's North wind chimes lie to their South, attenuating naturally with real physical distance.
 */
export const GARDEN_NORTH_CHIME_ACOUSTIC_PROFILES: Readonly<Record<string, DirectionalEmitterProfile>> = {
  Garden: { anchor: 'North', boundaryOffsetY: 0, baseVolume: 0.058, minVolume: 0.005, refDistance: 520, openFilterHz: 4800, occludedFilterHz: 2400 },
  MiniGarden: { anchor: 'North', boundaryOffsetY: 0, baseVolume: 0.055, minVolume: 0.006, refDistance: 500, openFilterHz: 4600, occludedFilterHz: 2400 },
  BackPorch: { anchor: 'South', boundaryOffsetY: -20, baseVolume: 0.052, minVolume: 0.014, refDistance: 360, openFilterHz: 4200, occludedFilterHz: 2200 },
  MiniBackPorch: { anchor: 'South', boundaryOffsetY: -20, baseVolume: 0.050, minVolume: 0.012, refDistance: 350, openFilterHz: 4200, occludedFilterHz: 2200 },
  MeditationHall: { anchor: 'South', boundaryOffsetY: -160, baseVolume: 0.044, minVolume: 0.003, refDistance: 260, doorwayBoostVolume: 0.075, openFilterHz: 3200, occludedFilterHz: 1600 },
  MeditationHallLibrary: { anchor: 'South', boundaryOffsetY: -260, baseVolume: 0.032, minVolume: 0.002, refDistance: 250, openFilterHz: 2400, occludedFilterHz: 1200 },
  Kitchen: { anchor: 'South', boundaryOffsetY: -180, baseVolume: 0.026, minVolume: 0.003, refDistance: 320, openFilterHz: 2200, occludedFilterHz: 1100 },
  DishWasherArea: { anchor: 'South', boundaryOffsetY: -340, baseVolume: 0.018, minVolume: 0.002, refDistance: 380, openFilterHz: 1800, occludedFilterHz: 950 },
};

/** Backwards-compatible alias preserving older imports cleanly. */
export const SOUTH_CHIME_ACOUSTIC_PROFILES = GARDEN_NORTH_CHIME_ACOUSTIC_PROFILES;

/**
 * Declarative Subterranean Subway acoustic emitter anchored strictly to the SOUTH barrier
 * of Rasta-Manor's Garden (NEVER SimulatedGardenArea).
 */
export const GARDEN_SOUTH_SUBWAY_ACOUSTIC_PROFILES: Readonly<Record<string, DirectionalEmitterProfile>> = {
  Garden: {
    anchor: 'South',
    boundaryOffsetY: -40,
    baseVolume: 0.16,
    minVolume: 0.012,
    refDistance: 260,
    openFilterHz: 320,
    occludedFilterHz: 145,
  },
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
      { kind: 'garden_north_chimes', probability: 1.0, spatial: 'emitter' },
      { kind: 'ambient_garden', probability: 1.0, volume: 0.045, spatial: 'fixed', fixedPan: [0, 0, -1] },
      { kind: 'railway_rumble', probability: 1.0, spatial: 'emitter', zoneCondition: 'south_edge_35pct' },
      { kind: 'subway_pass', probability: 0.32, spatial: 'emitter', zoneCondition: 'south_edge_35pct' },
      { kind: 'wind_in_bushes', probability: 0.25, spatial: 'random' },
      { kind: 'opossum_hunt', probability: 0.10, spatial: 'random', zoneCondition: 'nocturnal_cst' },
    ],
  },
  MiniGarden: {
    domain: 'SouthOfRastaManor',
    layers: [
      { kind: 'garden_north_chimes', probability: 1.0, spatial: 'emitter' },
      { kind: 'ambient_garden', probability: 1.0, volume: 0.04, spatial: 'fixed', fixedPan: [0, 0, -1] },
      { kind: 'wind_in_bushes', probability: 0.22, spatial: 'random' },
    ],
  },
  BackPorch: {
    domain: 'SouthOfRastaManor',
    layers: [
      { kind: 'ambient_garden', probability: 0.30, volume: 0.035, spatial: 'fixed', fixedPan: [0, 0, 0] },
      { kind: 'garden_north_chimes', probability: 0.55, spatial: 'emitter' },
      { kind: 'wind_in_bushes', probability: 0.20, spatial: 'random' },
    ],
  },
  MiniBackPorch: {
    domain: 'SouthOfRastaManor',
    layers: [
      { kind: 'ambient_garden', probability: 0.30, volume: 0.035, spatial: 'fixed', fixedPan: [0, 0, 0] },
      { kind: 'garden_north_chimes', probability: 0.50, spatial: 'emitter' },
    ],
  },
  MeditationHall: {
    domain: 'SouthOfRastaManor',
    layers: [{ kind: 'garden_north_chimes', probability: 0.20, southZoneProbability: 0.50, spatial: 'emitter' }],
  },
  MeditationHallLibrary: {
    domain: 'SouthOfRastaManor',
    layers: [
      { kind: 'garden_north_chimes', probability: 0.15, southZoneProbability: 0.35, spatial: 'emitter' },
      { kind: 'wind_in_bushes', probability: 0.10, spatial: 'fixed', fixedPan: [0, 0, 0] },
      { kind: 'archway_reverb', probability: 0.30, spatial: 'fixed', fixedPan: [1, 0, 0], zoneCondition: 'near_east_archway_reverb' },
    ],
  },
  Kitchen: {
    domain: 'SouthOfRastaManor',
    layers: [{ kind: 'garden_north_chimes', probability: 0.25, spatial: 'emitter' }],
  },
  DishWasherArea: {
    domain: 'SouthOfRastaManor',
    layers: [{ kind: 'garden_north_chimes', probability: 0.20, spatial: 'emitter' }],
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
