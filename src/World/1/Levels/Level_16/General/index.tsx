/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry } from '@/src/World/General';

export const WORLD_1_LEVEL_16_ENTRY: WorldLevelEntry = {
  worldNumber: 1,
  levelNumber: 16,
  id: 'Level_16',
  name: 'Marigold Conservatory Hall',
  arenaStyle: 'exploratory',
  entryArea: 'World_1_Level_16',
  description: 'Sun-warmed floral exhibition hall designed for free exploratory trotting and inspection.',
};

export const World1Level16General: React.FC = () => {
  return (
    <div id="world-1-level-16" className="p-2 border border-amber-500/30 rounded text-xs font-mono">
      <span className="font-bold text-amber-300">World 1 • Level 16:</span> {WORLD_1_LEVEL_16_ENTRY.name} ({WORLD_1_LEVEL_16_ENTRY.arenaStyle})
    </div>
  );
};
