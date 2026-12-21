/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_9_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 9,
  id: 'Level_9',
  name: 'Cedar Archway Run',
  arenaStyle: 'path-based',
  entryArea: 'World_1_Level_9',
  description: 'Timber-framed linear course guiding riders through rhythmic arched checkpoints.',
};

export const World1Level9General: React.FC = () => {
  return (
    <div id="world-1-level-9" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 9:</span> {WORLD_1_LEVEL_9_ENTRY.name} ({WORLD_1_LEVEL_9_ENTRY.arenaStyle})
    </div>
  );
};
