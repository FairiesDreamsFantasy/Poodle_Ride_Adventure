/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_18_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 18,
  id: 'Level_18',
  name: 'Obsidian Mirror Quadrangle',
  arenaStyle: 'exploratory',
  entryArea: 'World_1_Level_18',
  description: 'Symmetric reflective stone courtyard crafted for open acoustic echo exploration.',
};

export const World1Level18General: React.FC = () => {
  return (
    <div id="world-1-level-18" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 18:</span> {WORLD_1_LEVEL_18_ENTRY.name} ({WORLD_1_LEVEL_18_ENTRY.arenaStyle})
    </div>
  );
};
