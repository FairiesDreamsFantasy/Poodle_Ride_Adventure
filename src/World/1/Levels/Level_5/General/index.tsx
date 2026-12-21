/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_5_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 5,
  id: 'Level_5',
  name: 'Bamboo Echo Corridor',
  arenaStyle: 'path-based',
  entryArea: 'World_1_Level_5',
  description: 'Resonant wooden boardwalk path featuring acoustic bamboo groves and directional checkpoints.',
};

export const World1Level5General: React.FC = () => {
  return (
    <div id="world-1-level-5" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 5:</span> {WORLD_1_LEVEL_5_ENTRY.name} ({WORLD_1_LEVEL_5_ENTRY.arenaStyle})
    </div>
  );
};
