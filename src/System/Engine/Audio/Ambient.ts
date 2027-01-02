/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { SoundManager } from '@/src/System/Sound/SoundManager';
import {
  resolveGardenNorthChimeSpatialParams,
  resolveGardenSouthSubwaySpatialParams,
  resolveChimesVolume,
  resolveNorthStreetSoundParams,
  orchestrateAreaAmbience,
} from '@/src/System/AI/In-Game/Category/Audio/Ambience/index.tsx';

/**
 * Ambient environmental sound logic (Engine/Audio/Ambient).
 * Delegates cleanly to the zero-hardcode scientific Ambience AI subsystem
 * under System/AI/In-Game/Category/Audio/Ambience/.
 */

export function computeGardenNorthChimeSpatialParams(gameState: GameState): {
  x: number;
  y: number;
  z: number;
  volume: number;
} {
  return resolveGardenNorthChimeSpatialParams(gameState);
}

/** Backwards-compatible alias for older imports. */
export const computeSouthChimeSpatialParams = computeGardenNorthChimeSpatialParams;

export function computeGardenSouthSubwaySpatialParams(gameState: GameState) {
  return resolveGardenSouthSubwaySpatialParams(gameState);
}

export function getChimesVolume(gameState: GameState): number {
  return resolveChimesVolume(gameState);
}

export function getStreetSoundParams(gameState: GameState): {
  volume: number;
  filterFreq: number;
  x?: number;
  y?: number;
  z?: number;
} | null {
  const sol = resolveNorthStreetSoundParams(gameState);
  if (!sol) return null;
  return {
    volume: sol.volume,
    filterFreq: sol.filterFreq,
    x: sol.x,
    y: sol.y,
    z: sol.z,
  };
}

export function triggerAmbientSounds(gameState: GameState, audio: SoundManager): void {
  orchestrateAreaAmbience(gameState, audio);
}
