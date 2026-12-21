/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/World/Smart_World/General/index.tsx
 *
 * Gemini Smart_World orchestrator: organizes sorted generated arenas into
 * coherent World blocks (World 0, World 1 [20 levels], World N, AI-Generated)
 * and integrates Selector House East (Arena World 1 Level 1) vs North (Main Game) targets.
 */

import { SmartArenaConfig } from '@/src/System/AI/External/Gemini/Smart_Arenas/Types';
import {
  SortedGeneratedLevelBlock,
  SmartLevelSortStrategy,
  SmartLevelsSorter,
  LEVELS_PER_ARENA_WORLD,
} from '@/src/System/AI/External/Gemini/World/Smart_Levels';
import {
  SelectorHouseRouteTarget,
  WorldLineupMetadata,
  resolveSelectorHouseExit,
} from '@/src/World/General';
import { WORLD_0_LINEUP } from '@/src/World/0';
import { WORLD_1_LINEUP } from '@/src/World/1';
import { createWorldBlockDescriptor } from '@/src/World/N';
import { AI_GENERATED_WORLD_CONFIG } from '@/src/World/AI-Generated';

export interface SmartWorldBlock {
  worldNumber: number;
  worldId: string;
  worldName: string;
  levels: SortedGeneratedLevelBlock[];
  exploratoryCount: number;
  pathBasedCount: number;
}

export class SmartWorldManager {
  public static getBaseWorldLineups(): WorldLineupMetadata[] {
    return [WORLD_0_LINEUP, WORLD_1_LINEUP, AI_GENERATED_WORLD_CONFIG];
  }

  public static getSelectorGatewayTarget(
    gate: 'East' | 'North' | 'West_1' | 'West_2'
  ): SelectorHouseRouteTarget {
    return resolveSelectorHouseExit(gate);
  }

  public static buildSmartWorldDirectory(
    arenas: SmartArenaConfig[],
    strategy: SmartLevelSortStrategy = 'id'
  ): SmartWorldBlock[] {
    const sorted = SmartLevelsSorter.sortGeneratedArenas(arenas, strategy);
    const byWorld = new Map<number, SortedGeneratedLevelBlock[]>();

    for (const block of sorted) {
      const worldNum = block.slot.worldNumber;
      const group = byWorld.get(worldNum) ?? [];
      group.push(block);
      byWorld.set(worldNum, group);
    }

    return Array.from(byWorld.entries())
      .sort(([a], [b]) => a - b)
      .map(([worldNumber, levels]) => ({
        worldNumber,
        worldId: `World_${worldNumber}`,
        worldName:
          worldNumber === 1
            ? 'World 1 — Generated Arena Lineup'
            : `World ${worldNumber} — Smart Expansion Block`,
        levels,
        exploratoryCount: levels.filter((l) => l.arenaStyle === 'exploratory').length,
        pathBasedCount: levels.filter((l) => l.arenaStyle === 'path-based').length,
      }));
  }

  public static toWorldMetadata(block: SmartWorldBlock): WorldLineupMetadata {
    return createWorldBlockDescriptor(
      block.worldNumber,
      block.worldName,
      block.levels.map((entry) => ({
        worldNumber: block.worldNumber,
        levelNumber: entry.slot.levelNumber,
        id: entry.slot.levelId,
        name: entry.name,
        arenaStyle: entry.arenaStyle,
        entryArea: entry.arena.sectors[0]?.placeId || 'AIGeneratedLevel',
        description: entry.arena.sectors[0]?.longDescription || entry.theme,
      }))
    );
  }

  public static buildLiveSmartWorldDirectory(
    strategy: SmartLevelSortStrategy = 'id'
  ): SmartWorldBlock[] {
    const sortedLive = SmartLevelsSorter.getSortedActiveAndSavedArenas(strategy);
    return this.buildSmartWorldDirectory(
      sortedLive.map((s) => s.arena),
      strategy
    );
  }

  public static getMaxLevelsPerWorld(): number {
    return LEVELS_PER_ARENA_WORLD;
  }
}
