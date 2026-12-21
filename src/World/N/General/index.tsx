/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { WorldLevelEntry, WorldLineupMetadata, sortWorldLevelsByNumber } from '@/src/World/General';

export const WORLD_N_DELIMITER = 'N' as const;

export function isWorldBoundaryDelimiter(token: string | number): boolean {
  return String(token).trim().toUpperCase() === WORLD_N_DELIMITER;
}

export function createWorldBlockDescriptor(
  worldNumber: number,
  worldName: string,
  levels: WorldLevelEntry[]
): WorldLineupMetadata {
  const sorted = sortWorldLevelsByNumber(levels);
  return {
    worldId: `World_${worldNumber}`,
    worldNumber,
    worldName,
    kind: 'arena-game',
    totalLevels: sorted.length,
    levels: sorted,
  };
}

export const WORLD_N_CONFIG: WorldLineupMetadata = {
  worldId: 'World_N',
  worldNumber: 'N',
  worldName: 'World N Delimiter & Multi-World Expansion',
  kind: 'delimiter',
  totalLevels: 0,
  levels: [],
};

export interface WorldNRootProps {
  worldNumber?: number;
  worldName?: string;
  activeLevel?: number;
}

export const WorldNRootGeneral: React.FC<WorldNRootProps> = ({
  worldNumber = 2,
  worldName = 'World N Expansion Block',
  activeLevel = 1,
}) => {
  return (
    <div id={`world-root-${worldNumber}`} className="p-2 border border-cyan-500/30 rounded text-xs font-mono">
      <span className="font-bold text-cyan-300">World {worldNumber} [{WORLD_N_DELIMITER}]:</span> {worldName} (Level {activeLevel})
    </div>
  );
};
