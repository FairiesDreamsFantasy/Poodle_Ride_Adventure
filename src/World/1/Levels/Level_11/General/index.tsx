/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_11_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 11,
  id: 'Level_11',
  name: 'Saffron Brick Promenade',
  arenaStyle: 'path-based',
  entryArea: 'World_1_Level_11',
  description: 'Structured heritage brick avenue leading smoothly from west threshold to east victory gate.',
};

export const World1Level11General: React.FC = () => {
  return (
    <div id="world-1-level-11" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 11:</span> {WORLD_1_LEVEL_11_ENTRY.name} ({WORLD_1_LEVEL_11_ENTRY.arenaStyle})
    </div>
  );
};
