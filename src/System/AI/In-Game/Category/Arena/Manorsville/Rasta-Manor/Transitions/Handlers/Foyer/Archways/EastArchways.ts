/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction } from '@/src/System/Engine/Core/Types';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import { isEastward } from '@/src/System/Engine/Core/Utils/Direction';
import { evaluateDoorwayCadenceStep } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/DoorwayCadenceAI';

export const handleEastArchwayTransitions = (
  direction: Direction,
  level: string,
  currentDims: { width: number; height: number },
  nextX: number,
  nextY: number,
  nextDoorwayStep: number
): TransitionResult | null => {
  if (level !== 'Sky' || !isEastward(direction)) return null;

  const isAtBallroomSkyNorth = nextX >= currentDims.width && nextY >= 1984 && nextY <= 1994;
  const isAtBallroomSkySouth = nextX >= currentDims.width && nextY >= 1 && nextY <= 10;

  if (isAtBallroomSkyNorth || isAtBallroomSkySouth) {
    return evaluateDoorwayCadenceStep({
      cadenceId: 'foyer_east_archway',
      currentArea: 'Foyer',
      currentDoorwayStep: nextDoorwayStep,
      level: 'Sky',
      arrivalLevel: 'Sky',
      holdX: currentDims.width - 1,
      holdY: nextY,
      arrivalX: 10,
      arrivalY: nextY,
    });
  }

  return null;
};
