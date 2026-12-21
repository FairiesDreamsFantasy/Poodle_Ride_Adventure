/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_19_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 19,
  id: 'Level_19',
  name: 'Golden Horizon Speedway',
  arenaStyle: 'path-based',
  entryArea: 'World_1_Level_19',
  description: 'Long celebratory straightaway preparing riders for the World 1 finale plaza.',
};

export const World1Level19General: React.FC = () => {
  return (
    <div id="world-1-level-19" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 19:</span> {WORLD_1_LEVEL_19_ENTRY.name} ({WORLD_1_LEVEL_19_ENTRY.arenaStyle})
    </div>
  );
};
