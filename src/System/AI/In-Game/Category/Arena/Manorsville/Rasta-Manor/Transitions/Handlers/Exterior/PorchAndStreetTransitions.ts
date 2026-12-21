/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/Exterior/PorchAndStreetTransitions.ts
 *
 * Computer-Science Portal-Graph-Powered Transition Engine for:
 * - FrontPorch (North -> Sidewalk, South -> Foyer & CommunalStore, West/East -> Brick Manor Paths)
 * - BackPorch (North -> MeditationHall & Kitchen, South -> Garden, West/East -> Brick Manor Paths)
 * - Sidewalk (North -> Street, South -> FrontPorch)
 * - Street (North -> AdventureHouseFoyer, South -> Sidewalk)
 *
 * Replaces fragmented legacy FrontPorchTransitions.ts, BackPorchTransitions.ts,
 * and hardcoded Sidewalk/Street branches in Transitions/General/index.tsx.
 */

import { Direction } from '@/src/System/Engine/Core/Types';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import { evaluatePortalGraphTransition } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/SpatialPortalGraph';

export const handleExteriorPorchAndStreetTransitions = (
  area: 'FrontPorch' | 'BackPorch' | 'Sidewalk' | 'Street',
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number; height: number }
): TransitionResult | null => {
  return evaluatePortalGraphTransition(
    area,
    nextX,
    nextY,
    level,
    direction,
    doorwayStep,
    currentDims
  );
};
