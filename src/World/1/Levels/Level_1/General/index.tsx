/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_1_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 1,
  id: 'Level_1',
  name: 'Do You Remember This — Gateway Block',
  arenaStyle: 'path-based',
  entryArea: 'Do_You_Remember_This',
  description: 'Entry block of World 1 for the arena-based game, opened directly from Selector House East centered doors.',
  selectorGate: 'East',
};

export const World1Level1General: React.FC = () => {
  return (
    <div id="world-1-level-1" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 1:</span> {WORLD_1_LEVEL_1_ENTRY.name} ({WORLD_1_LEVEL_1_ENTRY.arenaStyle})
    </div>
  );
};
