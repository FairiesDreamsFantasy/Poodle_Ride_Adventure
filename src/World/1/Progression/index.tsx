/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/World/1/Progression/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * World 1 (Levels 1-20) Progression, Metadata Blueprint & Goal-Gate Auto-Advance Engine.
 *
 * Ensures that:
 * 1. Path-based arenas terminate cleanly at their Goal Gate and automatically advance
 *    into the next level (e.g., Level 1 Do_You_Remember_This -> Level 2 World_1_Level_2).
 * 2. Even-numbered exploratory arenas are driven cleanly from metadata so new arenas
 *    drafted offline plug in immediately without hardcoded conditionals or dead-ends.
 */

import type { Direction } from '@/src/types';
import type { Area } from '@/src/System/Engine/Core/Types/Areas';
import { WORLD_1_LEVEL_LINEUP, getWorld1LevelEntry } from '@/src/World/1/Levels';
import type { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_EIGHT_CARDINAL_TOUR_BEARINGS: readonly number[] = [
  90,  // East
  45,  // Northeast
  0,   // North
  315, // Northwest
  270, // West
  225, // Southwest
  180, // South
  135, // Southeast
  90,  // East (Final Gate approach)
];

export function computeWorld1PathZoneMetrics(levelNumber: number): {
  lengthFeet: number;
  startZoneLength: number;
  goalZoneStart: number;
} {
  const lengthFeet = levelNumber === 1 ? 15000 : 8000 + levelNumber * 500;
  const startZoneLength = levelNumber === 1 ? 750 : 600;
  return {
    lengthFeet,
    startZoneLength,
    goalZoneStart: lengthFeet - startZoneLength,
  };
}

export function getWorld1PathInitialBearing(levelNumber: number): {
  bearingDeg: number;
  direction: Direction;
} {
  if (levelNumber === 1) {
    return { bearingDeg: 90, direction: 'East' };
  }
  const bearingDeg = WORLD_1_EIGHT_CARDINAL_TOUR_BEARINGS[levelNumber % 8] ?? 90;
  const map: Record<number, Direction> = {
    0: 'North',
    45: 'Northeast',
    90: 'East',
    135: 'Southeast',
    180: 'South',
    225: 'Southwest',
    270: 'West',
    315: 'Northwest',
  };
  return { bearingDeg, direction: map[bearingDeg] ?? 'East' };
}

export interface World1ArenaBlueprint {
  levelNumber: number;
  areaId: Area;
  name: string;
  arenaStyle: 'exploratory' | 'path-based';
  width: number;
  height: number;
  lengthFeet: number;
  startZoneLength?: number;
  goalZoneStart?: number;
  material: 'Hardwood' | 'Grass' | 'Carpet' | 'Stone' | 'Dirt' | 'Concrete' | 'CeramicTile' | 'Marble' | 'Rug';
  surfaceId: string;
  isOutdoor: boolean;
  spawnX: number;
  spawnY: number;
  spawnDirection: Direction;
  spawnRotation: number;
  ambienceTheme: 'wind_courtyard' | 'botanical_garden' | 'water_plaza' | 'meadow_breeze' | 'glass_chimes' | 'fountain_plaza' | 'cypress_wind' | 'conservatory' | 'mirror_courtyard' | 'grand_finale' | 'path_wind_bushes';
  primaryColor: string;
  accentColor: string;
  northGateWidthFeet: number;
}

const EXPLORATORY_SPECS: Readonly<Record<number, Omit<World1ArenaBlueprint, 'levelNumber' | 'areaId' | 'name' | 'arenaStyle'>>> = {
  2: {
    width: 800,
    height: 800,
    lengthFeet: 800,
    material: 'Stone',
    surfaceId: 'cobblestone',
    isOutdoor: true,
    spawnX: 400,
    spawnY: 24,
    spawnDirection: 'North',
    spawnRotation: 0,
    ambienceTheme: 'wind_courtyard',
    primaryColor: '#D7CCC8',
    accentColor: '#FFD54F',
    northGateWidthFeet: 80,
  },
  4: {
    width: 1000,
    height: 1000,
    lengthFeet: 1000,
    material: 'Grass',
    surfaceId: 'grass',
    isOutdoor: true,
    spawnX: 500,
    spawnY: 24,
    spawnDirection: 'North',
    spawnRotation: 0,
    ambienceTheme: 'botanical_garden',
    primaryColor: '#2E7D32',
    accentColor: '#A5D6A7',
    northGateWidthFeet: 80,
  },
  6: {
    width: 1100,
    height: 1100,
    lengthFeet: 1100,
    material: 'Stone',
    surfaceId: 'stone',
    isOutdoor: true,
    spawnX: 550,
    spawnY: 24,
    spawnDirection: 'North',
    spawnRotation: 0,
    ambienceTheme: 'water_plaza',
    primaryColor: '#0288D1',
    accentColor: '#81D4FA',
    northGateWidthFeet: 80,
  },
  8: {
    width: 1200,
    height: 1200,
    lengthFeet: 1200,
    material: 'Grass',
    surfaceId: 'grass',
    isOutdoor: true,
    spawnX: 600,
    spawnY: 24,
    spawnDirection: 'North',
    spawnRotation: 0,
    ambienceTheme: 'meadow_breeze',
    primaryColor: '#558B2F',
    accentColor: '#DCE775',
    northGateWidthFeet: 80,
  },
  10: {
    width: 1000,
    height: 1000,
    lengthFeet: 1000,
    material: 'CeramicTile',
    surfaceId: 'ceramic_tile',
    isOutdoor: false,
    spawnX: 500,
    spawnY: 24,
    spawnDirection: 'North',
    spawnRotation: 0,
    ambienceTheme: 'glass_chimes',
    primaryColor: '#37474F',
    accentColor: '#80DEEA',
    northGateWidthFeet: 80,
  },
  12: {
    width: 1200,
    height: 1200,
    lengthFeet: 1200,
    material: 'Marble',
    surfaceId: 'marble',
    isOutdoor: true,
    spawnX: 600,
    spawnY: 24,
    spawnDirection: 'North',
    spawnRotation: 0,
    ambienceTheme: 'fountain_plaza',
    primaryColor: '#1565C0',
    accentColor: '#90CAF9',
    northGateWidthFeet: 80,
  },
  14: {
    width: 1300,
    height: 1300,
    lengthFeet: 1300,
    material: 'Grass',
    surfaceId: 'grass',
    isOutdoor: true,
    spawnX: 650,
    spawnY: 24,
    spawnDirection: 'North',
    spawnRotation: 0,
    ambienceTheme: 'cypress_wind',
    primaryColor: '#1B5E20',
    accentColor: '#81C784',
    northGateWidthFeet: 80,
  },
  16: {
    width: 1200,
    height: 1200,
    lengthFeet: 1200,
    material: 'CeramicTile',
    surfaceId: 'ceramic_tile',
    isOutdoor: true,
    spawnX: 600,
    spawnY: 24,
    spawnDirection: 'North',
    spawnRotation: 0,
    ambienceTheme: 'conservatory',
    primaryColor: '#F57F17',
    accentColor: '#FFE082',
    northGateWidthFeet: 80,
  },
  18: {
    width: 1400,
    height: 1400,
    lengthFeet: 1400,
    material: 'Stone',
    surfaceId: 'stone',
    isOutdoor: true,
    spawnX: 700,
    spawnY: 24,
    spawnDirection: 'North',
    spawnRotation: 0,
    ambienceTheme: 'mirror_courtyard',
    primaryColor: '#212121',
    accentColor: '#B39DDB',
    northGateWidthFeet: 80,
  },
  20: {
    width: 1600,
    height: 1600,
    lengthFeet: 1600,
    material: 'Marble',
    surfaceId: 'marble',
    isOutdoor: true,
    spawnX: 800,
    spawnY: 24,
    spawnDirection: 'North',
    spawnRotation: 0,
    ambienceTheme: 'grand_finale',
    primaryColor: '#4A148C',
    accentColor: '#FFD700',
    northGateWidthFeet: 100,
  },
};

export const WORLD_1_ARENA_BLUEPRINTS: readonly World1ArenaBlueprint[] = WORLD_1_LEVEL_LINEUP.map((entry) => {
  if (entry.arenaStyle === 'path-based') {
    const { lengthFeet, startZoneLength, goalZoneStart } = computeWorld1PathZoneMetrics(entry.levelNumber);
    const { bearingDeg, direction } = getWorld1PathInitialBearing(entry.levelNumber);
    const isStoneOrBrick = entry.levelNumber === 1 || entry.levelNumber === 11 || entry.levelNumber === 15;
    const isWood = entry.levelNumber === 5 || entry.levelNumber === 9 || entry.levelNumber === 13;
    const material: World1ArenaBlueprint['material'] =
      entry.levelNumber === 1 ? 'Concrete' : isStoneOrBrick ? 'Stone' : isWood ? 'Hardwood' : 'Dirt';
    const surfaceId =
      entry.levelNumber === 1 ? 'asphalt' : isStoneOrBrick ? 'cobblestone' : isWood ? 'hardwood' : 'dirt';

    return {
      levelNumber: entry.levelNumber,
      areaId: entry.entryArea as Area,
      name: entry.name,
      arenaStyle: 'path-based',
      width: 15,
      height: lengthFeet,
      lengthFeet,
      startZoneLength,
      goalZoneStart,
      material,
      surfaceId,
      isOutdoor: true,
      spawnX: 0,
      spawnY: 200,
      spawnDirection: direction,
      spawnRotation: bearingDeg,
      ambienceTheme: 'path_wind_bushes',
      primaryColor: entry.levelNumber === 3 ? '#2E7D32' : entry.levelNumber === 7 ? '#B71C1C' : '#6D4C41',
      accentColor: '#FFEA00',
      northGateWidthFeet: 15,
    };
  }

  const spec = EXPLORATORY_SPECS[entry.levelNumber] ?? EXPLORATORY_SPECS[2];
  return {
    levelNumber: entry.levelNumber,
    areaId: entry.entryArea as Area,
    name: entry.name,
    arenaStyle: 'exploratory',
    ...spec,
  };
});

const BLUEPRINT_BY_AREA = new Map<string, World1ArenaBlueprint>(
  WORLD_1_ARENA_BLUEPRINTS.map((bp) => [bp.areaId, bp])
);

export function getWorld1BlueprintByArea(areaId: string): World1ArenaBlueprint | undefined {
  return BLUEPRINT_BY_AREA.get(areaId);
}

export function isWorld1ExploratoryArea(areaId: string): boolean {
  const bp = BLUEPRINT_BY_AREA.get(areaId);
  return Boolean(bp && bp.arenaStyle === 'exploratory');
}

export function isWorld1PathArea(areaId: string): boolean {
  const bp = BLUEPRINT_BY_AREA.get(areaId);
  return Boolean(bp && bp.arenaStyle === 'path-based');
}

export interface World1ProgressionTransition {
  fromArea: string;
  fromLevelNumber: number;
  nextArea: Area;
  nextWorldNumber: number;
  nextLevelNumber: number;
  nextEntry?: WorldLevelEntry;
  nextX: number;
  nextY: number;
  nextRotation: number;
  nextDirection: Direction;
  pathDistanceFeet: number;
  isStrafingEnabled: boolean;
  arrowKeyTurningMode: 'FourDirection' | 'EightDirection' | 'Full360';
  msg: string;
}

export function resolveWorld1GoalGateAdvance(currentArea: string): World1ProgressionTransition | null {
  const currentBp = BLUEPRINT_BY_AREA.get(currentArea);
  if (!currentBp) return null;

  const nextLevelNumber = currentBp.levelNumber + 1;
  const nextEntry = getWorld1LevelEntry(nextLevelNumber);

  if (!nextEntry) {
    return {
      fromArea: currentArea,
      fromLevelNumber: currentBp.levelNumber,
      nextArea: 'SelectorHouse',
      nextWorldNumber: 0,
      nextLevelNumber: 0,
      nextX: 1980,
      nextY: 1000,
      nextRotation: 270,
      nextDirection: 'West',
      pathDistanceFeet: 0,
      isStrafingEnabled: false,
      arrowKeyTurningMode: 'Full360',
      msg: `Grand Finale Complete! Returning through the Portal Gate to Selector House.`,
    };
  }

  const nextBp = BLUEPRINT_BY_AREA.get(nextEntry.entryArea);
  const isNextPath = nextEntry.arenaStyle === 'path-based';
  const gateVerb =
    currentBp.arenaStyle === 'path-based'
      ? `You ride through the Goal Gate of Level ${currentBp.levelNumber} (${currentBp.name})!`
      : `You step through the North Portal Gate of Level ${currentBp.levelNumber} (${currentBp.name})!`;

  return {
    fromArea: currentArea,
    fromLevelNumber: currentBp.levelNumber,
    nextArea: nextEntry.entryArea as Area,
    nextWorldNumber: 1,
    nextLevelNumber: nextEntry.levelNumber,
    nextEntry,
    nextX: nextBp?.spawnX ?? (isNextPath ? 0 : 400),
    nextY: nextBp?.spawnY ?? (isNextPath ? 0 : 24),
    nextRotation: nextBp?.spawnRotation ?? (isNextPath ? 90 : 0),
    nextDirection: nextBp?.spawnDirection ?? (isNextPath ? 'East' : 'North'),
    pathDistanceFeet: 0,
    isStrafingEnabled: isNextPath,
    arrowKeyTurningMode: 'Full360',
    msg: `${gateVerb} Advancing automatically to World 1, Level ${nextEntry.levelNumber}: ${nextEntry.name} (${nextEntry.arenaStyle === 'exploratory' ? 'Exploratory Arena' : 'Path-Based Course'}).`,
  };
}
