/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import { evaluateDoorwayCadenceStep } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/DoorwayCadenceAI';

export const handleGardenTransitions = (
  _gridX: number,
  _gridY: number,
  nextX: number,
  _nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number; height: number },
  isAtNorthDoor: boolean
): TransitionResult | null => {
  // North Door to Back Porch
  if (direction === 'North' && isAtNorthDoor) {
    const relX = nextX / currentDims.width;
    return evaluateDoorwayCadenceStep({
      cadenceId: 'garden_to_back_porch',
      currentArea: 'Garden',
      currentDoorwayStep: doorwayStep,
      level,
      arrivalLevel: level,
      holdX: nextX,
      holdY: currentDims.height,
      arrivalX: Math.floor(relX * AREA_DIMENSIONS.BackPorch.width),
      arrivalY: 10,
    });
  }

  return null;
};
