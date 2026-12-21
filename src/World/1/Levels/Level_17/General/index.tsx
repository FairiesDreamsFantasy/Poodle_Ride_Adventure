/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_17_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 17,
  id: 'Level_17',
  name: 'Velvet Canyon Switchback',
  arenaStyle: 'path-based',
  entryArea: 'World_1_Level_17',
  description: 'Scenic terracotta canyon trail with crisp directional switchbacks toward the east overlook.',
};

export const World1Level17General: React.FC = () => {
  return (
    <div id="world-1-level-17" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 17:</span> {WORLD_1_LEVEL_17_ENTRY.name} ({WORLD_1_LEVEL_17_ENTRY.arenaStyle})
    </div>
  );
};
