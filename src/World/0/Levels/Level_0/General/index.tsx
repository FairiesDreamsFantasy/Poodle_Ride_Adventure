/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_0_LEVEL_0_ENTRY: WorldLevelEntry = {
  worldNumber: 0,
  levelNumber: 0,
  id: 'Level_0',
  name: 'Rasta-Manor (Official Start)',
  arenaStyle: 'exploratory',
  entryArea: 'Foyer',
  description: 'Official starting manor featuring Foyer, Sky Ramp, Cellar, Rugged Play Field, Adventure House, and Selector House.',
  isStartingPoint: true,
  selectorGate: 'West_1',
};

export const World0Level0General: React.FC = () => {
  return (
    <div id="world-0-level-0" className="p-2 border border-emerald-500/30 rounded text-xs font-mono">
      <span className="font-bold text-emerald-300">World 0 • Level 0:</span> {WORLD_0_LEVEL_0_ENTRY.name} ({WORLD_0_LEVEL_0_ENTRY.arenaStyle})
    </div>
  );
};
