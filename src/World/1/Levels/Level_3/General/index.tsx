/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_3_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 3,
  id: 'Level_3',
  name: 'Emerald Ribbon Straightaway',
  arenaStyle: 'path-based',
  entryArea: 'World_1_Level_3',
  description: 'Directed three-lane sprint corridor emphasizing rhythmic gallop transitions and hurdle timing.',
};

export const World1Level3General: React.FC = () => {
  return (
    <div id="world-1-level-3" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 3:</span> {WORLD_1_LEVEL_3_ENTRY.name} ({WORLD_1_LEVEL_3_ENTRY.arenaStyle})
    </div>
  );
};
