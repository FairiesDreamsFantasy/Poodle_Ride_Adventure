/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import { WALL_CLEARANCE_FEET } from '@/src/System/Engine/Core/Constants/Movement';
import { isNorthward, isSouthward } from '@/src/System/Engine/Core/Utils/Direction';
import {
  CELLAR_TARCIST_WIDTH,
  CELLAR_B1_WARP_Y_MAX
} from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Foyer/FoyerConstants';

export const handleCellarTransitions = (
  _gridX: number,
  _gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number, height: number }
): TransitionResult | null => {
  let nextArea = 'Cellar';
  let nextX_out = nextX;
  let nextY_out = nextY;
  const nextLevel = level;
  const nextDoorwayStep = doorwayStep;
  let msg = "";
  let isBlocked = false;
  const shouldBark = false;
  const barkMsg = "";
  const barkCount = 1;
  const isRampStep = false;
  const isDescending = false;
  let handled = false;

  const northMaxY = currentDims.height - WALL_CLEARANCE_FEET;

  // North Exit / Direction check in Cellar (Ascending requires traveling South)
  if (isNorthward(direction) && nextY > northMaxY) {
    const isAtLanding = nextX <= CELLAR_TARCIST_WIDTH + 0.5 && nextY >= CELLAR_B1_WARP_Y_MAX;
    nextY_out = northMaxY;
    isBlocked = true;
    handled = true;
    msg = isAtLanding
      ? "You have reached the North limit of the Cellar. To ascend back to the Floor Foyer, you must travel South."
      : "You have reached the North wall of the Cellar.";
  }

  // South Exit to B2 Boiler Room
  if (isSouthward(direction) && nextY <= WALL_CLEARANCE_FEET && nextX >= 980 && nextX <= 1020) {
    msg = "You open the heavy maintenance door and descend into the B2 Boiler Room.";
    nextArea = 'BoilerRoom';
    nextX_out = 4000;
    nextY_out = 6980; // Entry at the North end of B2
    handled = true;
  }

  if (!handled) return null;

  return {
    nextArea: nextArea as any,
    nextX: nextX_out,
    nextY: nextY_out,
    nextLevel,
    nextDoorwayStep,
    msg,
    isBlocked,
    shouldBark,
    barkMsg,
    barkCount,
    isRampStep,
    isDescending
  };
};
