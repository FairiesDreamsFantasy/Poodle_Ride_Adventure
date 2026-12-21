/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_8_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 8,
  id: 'Level_8',
  name: 'Highland Meadow Commons',
  arenaStyle: 'exploratory',
  entryArea: 'World_1_Level_8',
  description: 'Wide rolling turf commons suited for unstructured exploratory gallops and panoramic turns.',
};

export const World1Level8General: React.FC = () => {
  return (
    <div id="world-1-level-8" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 8:</span> {WORLD_1_LEVEL_8_ENTRY.name} ({WORLD_1_LEVEL_8_ENTRY.arenaStyle})
    </div>
  );
};
