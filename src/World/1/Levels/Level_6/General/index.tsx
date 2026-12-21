/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_6_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 6,
  id: 'Level_6',
  name: 'Tidal Driftwater Plaza',
  arenaStyle: 'exploratory',
  entryArea: 'World_1_Level_6',
  description: 'Coastal limestone promenade allowing free perimeter exploration around shallow reflective pools.',
};

export const World1Level6General: React.FC = () => {
  return (
    <div id="world-1-level-6" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 6:</span> {WORLD_1_LEVEL_6_ENTRY.name} ({WORLD_1_LEVEL_6_ENTRY.arenaStyle})
    </div>
  );
};
