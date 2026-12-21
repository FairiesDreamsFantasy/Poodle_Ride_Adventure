/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_15_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 15,
  id: 'Level_15',
  name: 'Azure Skybridge Crossing',
  arenaStyle: 'path-based',
  entryArea: 'World_1_Level_15',
  description: 'High-altitude panoramic lane bridge emphasizing steady pace and directional alignment.',
};

export const World1Level15General: React.FC = () => {
  return (
    <div id="world-1-level-15" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 15:</span> {WORLD_1_LEVEL_15_ENTRY.name} ({WORLD_1_LEVEL_15_ENTRY.arenaStyle})
    </div>
  );
};
