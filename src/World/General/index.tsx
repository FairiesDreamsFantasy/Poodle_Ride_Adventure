/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/World/General/index.tsx
 *
 * Root World sorting, arena classification (exploratory vs path-based),
 * and Selector House East (Arena World 1 Level 1) vs North (Main Game) routing metadata.
 */

export type ArenaStyle = 'exploratory' | 'path-based';

export type WorldEntryKind =
  | 'official-start'
  | 'arena-game'
  | 'main-game'
  | 'ai-generated'
  | 'delimiter';

export interface WorldLevelEntry {
  worldNumber: number;
  levelNumber: number;
  id: string;
  name: string;
  arenaStyle: ArenaStyle;
  entryArea: string;
  description: string;
  isStartingPoint?: boolean;
  selectorGate?: 'East' | 'North' | 'West_1' | 'West_2';
}

export interface WorldLineupMetadata {
  worldId: string;
  worldNumber: number | 'N' | 'AI';
  worldName: string;
  kind: WorldEntryKind;
  totalLevels: number;
  levels: WorldLevelEntry[];
}

export interface SelectorHouseRouteTarget {
  gate: 'East' | 'North' | 'West_1' | 'West_2';
  gameMode: 'arena-based' | 'main-game' | 'official-start' | 'ai-generated';
  worldNumber: number | null;
  levelNumber: number | null;
  worldId: string;
  levelId: string;
  entryArea: string;
  sourceModule: string;
}

export const SELECTOR_HOUSE_ROUTES: Record<'East' | 'North' | 'West_1' | 'West_2', SelectorHouseRouteTarget> = {
  East: {
    gate: 'East',
    gameMode: 'arena-based',
    worldNumber: 1,
    levelNumber: 1,
    worldId: 'World_1',
    levelId: 'Level_1',
    entryArea: 'Do_You_Remember_This',
    sourceModule: 'src/World/1/Levels/Level_1',
  },
  North: {
    gate: 'North',
    gameMode: 'main-game',
    worldNumber: 1,
    levelNumber: 1,
    worldId: 'Main_Game/World/1',
    levelId: 'Level_1',
    entryArea: 'PortalTunnel',
    sourceModule: 'src/Main_Game/World/1/Levels/Level_1',
  },
  West_1: {
    gate: 'West_1',
    gameMode: 'official-start',
    worldNumber: 0,
    levelNumber: 0,
    worldId: 'World_0',
    levelId: 'Level_0',
    entryArea: 'RuggedPlayField',
    sourceModule: 'src/World/0/Levels/Level_0',
  },
  West_2: {
    gate: 'West_2',
    gameMode: 'ai-generated',
    worldNumber: 1,
    levelNumber: 1,
    worldId: 'AI-Generated',
    levelId: 'AIGeneratedLevel',
    entryArea: 'AIGeneratedLevel',
    sourceModule: 'src/World/AI-Generated',
  },
};

export function resolveSelectorHouseExit(
  gate: 'East' | 'North' | 'West_1' | 'West_2'
): SelectorHouseRouteTarget {
  return SELECTOR_HOUSE_ROUTES[gate];
}

export function sortWorldLevelsByNumber(levels: WorldLevelEntry[]): WorldLevelEntry[] {
  return [...levels].sort((a, b) => {
    if (a.worldNumber !== b.worldNumber) {
      return a.worldNumber - b.worldNumber;
    }
    return a.levelNumber - b.levelNumber;
  });
}

export function filterLevelsByArenaStyle(
  levels: WorldLevelEntry[],
  arenaStyle: ArenaStyle
): WorldLevelEntry[] {
  return sortWorldLevelsByNumber(levels).filter((lvl) => lvl.arenaStyle === arenaStyle);
}
