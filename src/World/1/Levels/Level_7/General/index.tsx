/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_7_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 7,
  id: 'Level_7',
  name: 'Crimson Lantern Ridge Trail',
  arenaStyle: 'path-based',
  entryArea: 'World_1_Level_7',
  description: 'Elevated ridge path aligned along warm red lantern markers and measured straightaways.',
};

export const World1Level7General: React.FC = () => {
  return (
    <div id="world-1-level-7" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 7:</span> {WORLD_1_LEVEL_7_ENTRY.name} ({WORLD_1_LEVEL_7_ENTRY.arenaStyle})
    </div>
  );
};
