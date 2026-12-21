/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_10_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 10,
  id: 'Level_10',
  name: 'Starlight Glass Pavilion',
  arenaStyle: 'exploratory',
  entryArea: 'World_1_Level_10',
  description: 'Vaulted glass atrium arena with open tile quadrants for precision circular dressage exploration.',
};

export const World1Level10General: React.FC = () => {
  return (
    <div id="world-1-level-10" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 10:</span> {WORLD_1_LEVEL_10_ENTRY.name} ({WORLD_1_LEVEL_10_ENTRY.arenaStyle})
    </div>
  );
};
