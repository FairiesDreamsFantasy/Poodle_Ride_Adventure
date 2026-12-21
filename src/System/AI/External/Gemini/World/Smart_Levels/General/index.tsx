/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/World/Smart_Levels/General/index.tsx
 *
 * In charge of sorting arenas that are generated (both active RAM-disk arenas
 * and saved local-storage arenas), classifying exploratory vs path-based styles,
 * and assigning ordered world/level slots across World 1 and World N.
 */

import { SmartArenaConfig, StoredArenaSummary } from '@/src/System/AI/External/Gemini/Smart_Arenas/Types';
import { SmartArenaRamDisk } from '@/src/System/AI/External/Gemini/Smart_Arenas/RamDisk';
import { GeminiLocalArenaStore } from '@/src/System/AI/External/Gemini/Smart_Arenas/LocalArenaStoreBridge';
import { buildPredictableArenaName } from '@/src/System/AI/External/Gemini/Smart_Arenas/Naming';
import { ArenaStyle } from '@/src/World/General';

export type SmartLevelSortStrategy = 'id' | 'name' | 'style' | 'newest';

export interface SmartLevelSlotAssignment {
  worldNumber: number;
  levelNumber: number;
  worldId: string;
  levelId: string;
}

export interface SortedGeneratedLevelBlock {
  arenaId: number;
  predictableName: string;
  name: string;
  theme: string;
  arenaStyle: ArenaStyle;
  isAIGenerated: boolean;
  generatedAt: string;
  slot: SmartLevelSlotAssignment;
  arena: SmartArenaConfig;
}

export const LEVELS_PER_ARENA_WORLD = 20;

export class SmartLevelsSorter {
  public static classifyArenaStyle(arena: SmartArenaConfig): ArenaStyle {
    const primarySector = arena.sectors?.[0];
    return primarySector?.movementMode === 'Path' ? 'path-based' : 'exploratory';
  }

  public static assignWorldLevelSlot(ordinalIndex: number): SmartLevelSlotAssignment {
    const safeIdx = Number.isFinite(ordinalIndex) ? Math.max(0, Math.floor(ordinalIndex)) : 0;
    const worldNumber = Math.floor(safeIdx / LEVELS_PER_ARENA_WORLD) + 1;
    const levelNumber = (safeIdx % LEVELS_PER_ARENA_WORLD) + 1;
    return {
      worldNumber,
      levelNumber,
      worldId: `World_${worldNumber}`,
      levelId: `Level_${levelNumber}`,
    };
  }

  public static sortGeneratedArenas(
    arenas: SmartArenaConfig[],
    strategy: SmartLevelSortStrategy = 'id'
  ): SortedGeneratedLevelBlock[] {
    const deduped = new Map<number, SmartArenaConfig>();
    for (const arena of arenas) {
      if (arena && Number.isFinite(arena.id)) {
        deduped.set(arena.id, arena);
      }
    }

    const list = Array.from(deduped.values());
    list.sort((a, b) => {
      if (strategy === 'name') {
        return (a.name || '').localeCompare(b.name || '') || a.id - b.id;
      }
      if (strategy === 'style') {
        const styleA = this.classifyArenaStyle(a);
        const styleB = this.classifyArenaStyle(b);
        return styleA.localeCompare(styleB) || a.id - b.id;
      }
      if (strategy === 'newest') {
        const timeA = a.generatedAt ? Date.parse(a.generatedAt) : 0;
        const timeB = b.generatedAt ? Date.parse(b.generatedAt) : 0;
        return timeB - timeA || b.id - a.id;
      }
      return a.id - b.id;
    });

    return list.map((arena, idx) => ({
      arenaId: arena.id,
      predictableName: arena.predictableName || buildPredictableArenaName(arena.id, arena.name),
      name: arena.name,
      theme: arena.theme,
      arenaStyle: this.classifyArenaStyle(arena),
      isAIGenerated: Boolean(arena.isAIGenerated),
      generatedAt: arena.generatedAt || new Date(0).toISOString(),
      slot: this.assignWorldLevelSlot(idx),
      arena,
    }));
  }

  public static sortStoredArenaSummaries(
    summaries: StoredArenaSummary[],
    strategy: Exclude<SmartLevelSortStrategy, 'style'> = 'id'
  ): StoredArenaSummary[] {
    const list = [...summaries];
    list.sort((a, b) => {
      if (strategy === 'name') {
        return a.name.localeCompare(b.name) || a.arenaId - b.arenaId;
      }
      if (strategy === 'newest') {
        return Date.parse(b.createdAt) - Date.parse(a.createdAt) || b.arenaId - a.arenaId;
      }
      return a.arenaId - b.arenaId;
    });
    return list;
  }

  public static partitionByArenaStyle(
    arenas: SmartArenaConfig[],
    strategy: SmartLevelSortStrategy = 'id'
  ): {
    exploratory: SortedGeneratedLevelBlock[];
    pathBased: SortedGeneratedLevelBlock[];
  } {
    const sorted = this.sortGeneratedArenas(arenas, strategy);
    return {
      exploratory: sorted.filter((block) => block.arenaStyle === 'exploratory'),
      pathBased: sorted.filter((block) => block.arenaStyle === 'path-based'),
    };
  }

  public static getSortedActiveAndSavedArenas(
    strategy: SmartLevelSortStrategy = 'id'
  ): SortedGeneratedLevelBlock[] {
    const collected: SmartArenaConfig[] = [];

    for (const summary of SmartArenaRamDisk.listSummaries()) {
      const loaded = SmartArenaRamDisk.get(summary.arenaId);
      if (loaded) collected.push(loaded);
    }

    if (typeof localStorage !== 'undefined') {
      for (const summary of GeminiLocalArenaStore.listSavedArenas()) {
        const loaded = GeminiLocalArenaStore.loadArena(summary.arenaId);
        if (loaded) collected.push(loaded);
      }
    }

    return this.sortGeneratedArenas(collected, strategy);
  }
}
