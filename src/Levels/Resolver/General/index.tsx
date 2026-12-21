/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { WorldLevelEntry } from '@/src/World/General';
import { WORLD_0_LEVEL_0_ENTRY } from '@/src/World/0';
import { getWorld1LevelEntry, WORLD_1_LEVEL_LINEUP } from '@/src/World/1/Levels';
import { AI_GENERATED_WORLD_CONFIG } from '@/src/World/AI-Generated';

export interface LevelResolutionResult {
  found: boolean;
  worldNumber: number;
  levelNumber: number;
  entry: WorldLevelEntry;
}

export function resolveLevelForWorld(
  worldNumber: number,
  levelNumber: number
): LevelResolutionResult {
  if (worldNumber === 0) {
    return {
      found: true,
      worldNumber: 0,
      levelNumber: 0,
      entry: WORLD_0_LEVEL_0_ENTRY,
    };
  }

  if (worldNumber === 1) {
    const found = getWorld1LevelEntry(levelNumber);
    if (found) {
      return {
        found: true,
        worldNumber: 1,
        levelNumber: found.levelNumber,
        entry: found,
      };
    }
  }

  if (worldNumber === -1 || worldNumber === 999) {
    return {
      found: true,
      worldNumber,
      levelNumber,
      entry: AI_GENERATED_WORLD_CONFIG.levels[0],
    };
  }

  // Fallback to closest World 1 level or Level 1
  const defaultEntry = WORLD_1_LEVEL_LINEUP[0];
  return {
    found: false,
    worldNumber,
    levelNumber,
    entry: {
      ...defaultEntry,
      worldNumber,
      levelNumber,
      id: `World_${worldNumber}_Level_${levelNumber}`,
      name: `World ${worldNumber} Level ${levelNumber}`,
    },
  };
}

export function resolveLevelName(worldNumber: number, levelNumber: number): string {
  const result = resolveLevelForWorld(worldNumber, levelNumber);
  return result.entry.name;
}
