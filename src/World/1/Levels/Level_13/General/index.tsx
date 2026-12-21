/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_13_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 13,
  id: 'Level_13',
  name: 'Copper Bell Causeway',
  arenaStyle: 'path-based',
  entryArea: 'World_1_Level_13',
  description: 'Elevated stone causeway lined with copper resonance chimes along a clear forward track.',
};

export const World1Level13General: React.FC = () => {
  return (
    <div id="world-1-level-13" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 13:</span> {WORLD_1_LEVEL_13_ENTRY.name} ({WORLD_1_LEVEL_13_ENTRY.arenaStyle})
    </div>
  );
};
