/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction } from '@/src/System/Engine/Core/Types';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import { isWestward } from '@/src/System/Engine/Core/Utils/Direction';
import { evaluateDoorwayCadenceStep } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/DoorwayCadenceAI';

export const handleWestArchwayTransitions = (
  direction: Direction,
  level: string,
  nextX: number,
  nextY: number,
  nextDoorwayStep: number
): TransitionResult | null => {
  if (!isWestward(direction)) return null;

  const isAtPlaygroundFloorNW = level === 'Floor' && nextX <= 1 && nextY >= 1980 && nextY <= 2000;
  const isAtPlaygroundFloorArchway = level === 'Floor' && nextX <= 1 && nextY >= 410 && nextY <= 430;
  const isAtPlaygroundSkyArchway =
    (level === 'Sky' || (level === 'Floor' && nextY >= 1320 && nextY <= 1340)) &&
    nextX <= 1 &&
    nextY >= 1320 &&
    nextY <= 1340;

  if (isAtPlaygroundFloorNW || isAtPlaygroundFloorArchway || isAtPlaygroundSkyArchway) {
    return evaluateDoorwayCadenceStep({
      cadenceId: 'foyer_west_archway',
      currentArea: 'Foyer',
      currentDoorwayStep: nextDoorwayStep,
      level: level as 'Floor' | 'Sky' | 'Cellar',
      arrivalLevel: isAtPlaygroundSkyArchway ? 'Sky' : 'Floor',
      holdX: 1,
      holdY: nextY,
      arrivalX: AREA_DIMENSIONS.TheGrandPlayground.width - 10,
      arrivalY: nextY,
    });
  }

  return null;
};
