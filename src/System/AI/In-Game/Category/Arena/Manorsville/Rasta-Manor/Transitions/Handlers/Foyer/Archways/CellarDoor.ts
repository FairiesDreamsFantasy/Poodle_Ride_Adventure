/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction } from '@/src/System/Engine/Core/Types';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import { isNorthward, isSouthward } from '@/src/System/Engine/Core/Utils/Direction';
import {
  CELLAR_DOOR_Y,
  CELLAR_DOOR_X_MIN,
  CELLAR_DOOR_X_MAX
} from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Foyer/FoyerConstants';

export const handleCellarDoorTransition = (
  direction: Direction,
  level: string,
  gridY: number,
  nextX: number,
  nextY: number
): TransitionResult | null => {
  const isAtCellarDoorX = nextX >= CELLAR_DOOR_X_MIN && nextX <= CELLAR_DOOR_X_MAX;
  if (level === 'Floor' && isAtCellarDoorX) {
    const crossedNorth = isNorthward(direction) && gridY <= CELLAR_DOOR_Y && nextY > CELLAR_DOOR_Y;
    const crossedSouth = isSouthward(direction) && gridY >= CELLAR_DOOR_Y && nextY < CELLAR_DOOR_Y;
    if (crossedNorth || crossedSouth) {
      return {
        nextArea: 'Foyer' as any,
        nextX,
        nextY,
        nextLevel: 'Floor',
        nextDoorwayStep: 0,
        msg: "You pass through the double cellar doors. They have diamond-patterned grates over the upper windows.",
        isBlocked: false,
        shouldBark: false,
        barkMsg: "",
        barkCount: 1,
        isRampStep: false,
        isDescending: false
      };
    }
  }
  return null;
};
