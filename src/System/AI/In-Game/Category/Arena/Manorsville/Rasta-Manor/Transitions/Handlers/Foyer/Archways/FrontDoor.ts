/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction } from '@/src/System/Engine/Core/Types';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import { isNorthward } from '@/src/System/Engine/Core/Utils/Direction';
import { evaluateDoorwayCadenceStep } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/DoorwayCadenceAI';

export const handleFrontDoorTransition = (
  direction: Direction,
  isAtNorthDoor: boolean,
  level: string,
  nextX: number,
  currentDims: { width: number; height: number },
  nextDoorwayStep: number
): TransitionResult | null => {
  // Only allow Front Door transitions on Floor level (Sky Foyer has grand upper windows)
  if (isNorthward(direction) && level === 'Floor' && isAtNorthDoor) {
    const relX = Math.max(0, Math.min(1, nextX / currentDims.width));
    return evaluateDoorwayCadenceStep({
      cadenceId: 'foyer_to_front_porch',
      currentArea: 'Foyer',
      currentDoorwayStep: nextDoorwayStep,
      level: 'Floor',
      arrivalLevel: 'Floor',
      holdX: nextX,
      holdY: currentDims.height,
      arrivalX: Math.floor(relX * AREA_DIMENSIONS.FrontPorch.width),
      arrivalY: 10,
    });
  }
  return null;
};
