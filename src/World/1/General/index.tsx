/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLineupMetadata, filterLevelsByArenaStyle } from '@/src/World/General';
import { WORLD_1_LEVEL_LINEUP, getWorld1LevelEntry } from '@/src/World/1/Levels';

export const WORLD_1_LINEUP: WorldLineupMetadata = {
  worldId: 'World_1',
  worldNumber: 1,
  worldName: 'World 1 — Arena-Based Adventure (20 Levels)',
  kind: 'arena-game',
  totalLevels: WORLD_1_LEVEL_LINEUP.length,
  levels: WORLD_1_LEVEL_LINEUP,
};

export const WORLD_1_EXPLORATORY_LEVELS = filterLevelsByArenaStyle(WORLD_1_LEVEL_LINEUP, 'exploratory');
export const WORLD_1_PATH_BASED_LEVELS = filterLevelsByArenaStyle(WORLD_1_LEVEL_LINEUP, 'path-based');

export interface World1RootProps {
  activeLevel?: number;
}

export const World1RootGeneral: React.FC<World1RootProps> = ({ activeLevel = 1 }) => {
  const current = getWorld1LevelEntry(activeLevel) || WORLD_1_LEVEL_LINEUP[0];
  return (
    <div id="world-1-root-container" className="p-2 border border-amber-500/30 rounded-lg text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 ({WORLD_1_LINEUP.totalLevels} Levels):</span>{' '}
      Level {current.levelNumber} — {current.name} [{current.arenaStyle}]
    </div>
  );
};
