/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_12_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 12,
  id: 'Level_12',
  name: 'Sapphire Fountain Basin',
  arenaStyle: 'exploratory',
  entryArea: 'World_1_Level_12',
  description: 'Octagonal courtyard plaza centered around shimmering acoustic water basins.',
};

export const World1Level12General: React.FC = () => {
  return (
    <div id="world-1-level-12" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 12:</span> {WORLD_1_LEVEL_12_ENTRY.name} ({WORLD_1_LEVEL_12_ENTRY.arenaStyle})
    </div>
  );
};
