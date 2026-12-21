/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_14_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 14,
  id: 'Level_14',
  name: 'Whispering Cypress Grove',
  arenaStyle: 'exploratory',
  entryArea: 'World_1_Level_14',
  description: 'Shaded parkland glade offering open-field navigation between ancient cypress stands.',
};

export const World1Level14General: React.FC = () => {
  return (
    <div id="world-1-level-14" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 14:</span> {WORLD_1_LEVEL_14_ENTRY.name} ({WORLD_1_LEVEL_14_ENTRY.arenaStyle})
    </div>
  );
};
