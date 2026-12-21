/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_4_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 4,
  id: 'Level_4',
  name: 'Botanical Terrace Sanctuary',
  arenaStyle: 'exploratory',
  entryArea: 'World_1_Level_4',
  description: 'Tiered conservatory grounds with multiple radial walkways and open plaza exploration.',
};

export const World1Level4General: React.FC = () => {
  return (
    <div id="world-1-level-4" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 4:</span> {WORLD_1_LEVEL_4_ENTRY.name} ({WORLD_1_LEVEL_4_ENTRY.arenaStyle})
    </div>
  );
};
