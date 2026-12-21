/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_2_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 2,
  id: 'Level_2',
  name: 'Sunlit Courtyard Promenade',
  arenaStyle: 'exploratory',
  entryArea: 'World_1_Level_2',
  description: 'Open cobblestone garden arena designed for free-roaming exploratory riding and chime discovery.',
};

export const World1Level2General: React.FC = () => {
  return (
    <div id="world-1-level-2" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 2:</span> {WORLD_1_LEVEL_2_ENTRY.name} ({WORLD_1_LEVEL_2_ENTRY.arenaStyle})
    </div>
  );
};
