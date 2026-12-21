/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLineupMetadata } from '@/src/World/General';
import { WORLD_0_LEVEL_0_ENTRY, World0Level0General } from '@/src/World/0/Levels/Level_0';

export const WORLD_0_LINEUP: WorldLineupMetadata = {
  worldId: 'World_0',
  worldNumber: 0,
  worldName: 'World 0 — Rasta-Manor Official Start',
  kind: 'official-start',
  totalLevels: 1,
  levels: [WORLD_0_LEVEL_0_ENTRY],
};

export const World0RootGeneral: React.FC = () => {
  return (
    <div id="world-0-root-container" className="p-2 border border-emerald-500/30 rounded-lg">
      <World0Level0General />
    </div>
  );
};
