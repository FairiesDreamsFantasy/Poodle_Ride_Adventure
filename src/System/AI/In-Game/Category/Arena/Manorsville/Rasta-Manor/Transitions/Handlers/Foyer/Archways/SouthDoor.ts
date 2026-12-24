/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction } from '@/src/System/Engine/Core/Types';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import { isSouthward } from '@/src/System/Engine/Core/Utils/Direction';
import { evaluateDoorwayCadenceStep } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/DoorwayCadenceAI';

export const handleSouthDoorTransition = (
  direction: Direction,
  isAtSouthDoor: boolean,
  level: string,
  nextX: number,
  currentDims: { width: number; height: number },
  nextDoorwayStep: number
): TransitionResult | null => {
  // Only allow South Door transitions on Floor level (Sky Foyer sits above the rainbow glass doors)
  if (isSouthward(direction) && level === 'Floor' && isAtSouthDoor) {
    const relX = nextX / currentDims.width;
    return evaluateDoorwayCadenceStep({
      cadenceId: 'foyer_south_door',
      currentArea: 'Foyer',
      currentDoorwayStep: nextDoorwayStep,
      level: 'Floor',
      arrivalLevel: 'Floor',
      holdX: nextX,
      holdY: 0,
      arrivalX: Math.floor(relX * AREA_DIMENSIONS.RuggedPlayField.width),
      arrivalY: AREA_DIMENSIONS.RuggedPlayField.height - 10,
    });
  }
  return null;
};
