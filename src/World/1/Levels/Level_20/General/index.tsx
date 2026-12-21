/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_20_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 20,
  id: 'Level_20',
  name: 'World 1 Grand Finale Arena',
  arenaStyle: 'exploratory',
  entryArea: 'World_1_Level_20',
  description: 'Culminating ceremonial World 1 arena celebrating both exploratory mastery and path precision.',
};

export const World1Level20General: React.FC = () => {
  return (
    <div id="world-1-level-20" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 20:</span> {WORLD_1_LEVEL_20_ENTRY.name} ({WORLD_1_LEVEL_20_ENTRY.arenaStyle})
    </div>
  );
};
