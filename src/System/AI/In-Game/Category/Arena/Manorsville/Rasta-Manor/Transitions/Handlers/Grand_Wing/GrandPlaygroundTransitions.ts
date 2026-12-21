/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import { handlePlaygroundEastArchways } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/Grand_Wing/Archways/EastArchways';
import { handlePlaygroundRamps } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Transitions/Handlers/Grand_Wing/Ramps/PlaygroundRamps';

const clampToRoom = (value: number, maxDim: number, margin = 10): number =>
  Math.max(margin, Math.min(maxDim - margin, value));

export const handleGrandPlaygroundTransitions = (
  area: string,
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number; height: number }
): TransitionResult | null => {
  // 1. Delegate to archway handlers
  const eastRes = handlePlaygroundEastArchways(direction, level, currentDims, nextX, nextY, doorwayStep);
  if (eastRes) return eastRes;

  // 2. Delegate to ramp handlers
  const rampRes = handlePlaygroundRamps(area, direction, level, nextX, nextY, doorwayStep);
  if (rampRes) return rampRes;

  const centerY = Math.floor(currentDims.height / 2);

  // West transition to Communal Store (centered at height / 2 ± 10)
  if (direction === 'West' && nextX <= 5 && nextY >= centerY - 10 && nextY <= centerY + 10) {
    if (doorwayStep === 6) {
      const storeDims = AREA_DIMENSIONS.CommunalStore;
      return {
        nextArea: 'CommunalStore' as any,
        nextX: storeDims.width - 20,
        nextY: clampToRoom(nextY, storeDims.height),
        nextLevel: 'Floor',
        nextDoorwayStep: 0,
        msg: "The automatic glass sliding doors glide apart beautifully, letting you enter the Communal Store.",
        isBlocked: false,
        shouldBark: false,
        barkMsg: "",
        barkCount: 1,
        isRampStep: false,
        isDescending: false,
      };
    }
    return {
      nextArea: 'TheGrandPlayground' as any,
      nextX: 5,
      nextY,
      nextLevel: level as any,
      nextDoorwayStep: doorwayStep + 1,
      msg: "",
      isBlocked: false,
      shouldBark: true,
      barkMsg: "The Poodle Barks Elegantly",
      barkCount: 1,
      isRampStep: false,
      isDescending: false,
    };
  }

  // 3. South transitions to West Grand Arcade (x: 0..10 or width-10..width)
  const isAtSouthArcadeOpening =
    (nextX >= 0 && nextX <= 10) || (nextX >= currentDims.width - 10 && nextX <= currentDims.width);
  if (direction === 'South' && nextY <= 1 && isAtSouthArcadeOpening) {
    const arcadeDims = AREA_DIMENSIONS.WestGrandArcade;
    return {
      nextArea: 'WestGrandArcade' as any,
      nextX: clampToRoom(nextX, arcadeDims.width),
      nextY: arcadeDims.height - 10,
      nextLevel: 'Floor',
      nextDoorwayStep: 0,
      msg: "You enter the West Grand Arcade.",
      isBlocked: false,
      shouldBark: false,
      barkMsg: "",
      barkCount: 1,
      isRampStep: false,
      isDescending: false,
    };
  }

  return null;
};

