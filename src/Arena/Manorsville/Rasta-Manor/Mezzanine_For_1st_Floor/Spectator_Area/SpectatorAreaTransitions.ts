/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction, GameState } from '@/src/System/Engine/Core/Types';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import {
  SPECTATOR_WIDTH,
  SPECTATOR_HEIGHT,
  WALKWAY_WIDTH,
  BENCH_WIDTH,
  TO_MEZZANINE_X_MIN,
  TO_MEZZANINE_X_MAX,
  TO_WEST_COMMUNAL_X_MIN,
  TO_WEST_COMMUNAL_X_MAX,
} from '@/src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Spectator_Area/SpectatorAreaConstants';

const clampToRoom = (value: number, maxDim: number, margin = 10): number =>
  Math.max(margin, Math.min(maxDim - margin, value));

export const handleSpectatorAreaTransitions = (
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  state: GameState
): TransitionResult | null => {
  const dims = AREA_DIMENSIONS.SpectatorArea || { width: SPECTATOR_WIDTH, height: SPECTATOR_HEIGHT };
  let nextArea = state.area;
  let nextLevel = level;
  let nextX_out = nextX;
  let nextY_out = nextY;
  let msg = "";
  let isBlocked = false;
  let wallDesc = "";
  let handled = false;

  // Boundary check derived from AREA_DIMENSIONS.SpectatorArea
  if (nextX < 0 || nextX > dims.width || nextY < 0 || nextY > dims.height) {
    // South Archway to Southwest Mezzanine
    if (nextY <= 0 && nextX >= TO_MEZZANINE_X_MIN && nextX <= TO_MEZZANINE_X_MAX && direction === 'South') {
      const mezzDims = AREA_DIMENSIONS.SouthwestMezzanineStairwayAndRamps;
      msg = "You exit to the Southwest Mezzanine stairway.";
      nextArea = 'SouthwestMezzanineStairwayAndRamps' as any;
      nextX_out = 10;
      nextY_out = Math.floor(mezzDims.height / 2);
      nextLevel = 'Floor';
      handled = true;
    }
    // North Archway to West Communal Space Mezzanine (Sky level)
    else if (nextY >= dims.height && nextX >= TO_WEST_COMMUNAL_X_MIN && nextX <= TO_WEST_COMMUNAL_X_MAX && direction === 'North') {
      const communalDims = AREA_DIMENSIONS.WestCommunalSpace;
      msg = "You enter the West Communal Space mezzanine.";
      nextArea = 'WestCommunalSpace' as any;
      nextX_out = clampToRoom(nextX, communalDims.width);
      nextY_out = 10;
      nextLevel = 'Sky';
      handled = true;
    } else {
      isBlocked = true;
      wallDesc = "The wall is sturdy brick with a smooth glaze.";
      handled = true;
    }
  }

  // Inner Barrier Collision (walkway perimeter)
  const isInPerimeter =
    nextX <= WALKWAY_WIDTH ||
    nextX >= dims.width - WALKWAY_WIDTH ||
    nextY <= WALKWAY_WIDTH ||
    nextY >= dims.height - WALKWAY_WIDTH;
  if (!isInPerimeter && !handled) {
    isBlocked = true;
    wallDesc = "Collision with the climb-resistant barred fence separating you from the main arena floor.";
    handled = true;
  }

  // Bench Collision
  if (isInPerimeter && !handled) {
    const isAtSouthGap = nextX >= TO_MEZZANINE_X_MIN && nextX <= TO_MEZZANINE_X_MAX && nextY <= WALKWAY_WIDTH;
    const isAtNorthGap =
      nextX >= TO_WEST_COMMUNAL_X_MIN &&
      nextX <= TO_WEST_COMMUNAL_X_MAX &&
      nextY >= dims.height - WALKWAY_WIDTH;

    const onBench =
      nextX <= BENCH_WIDTH ||
      nextX >= dims.width - BENCH_WIDTH ||
      nextY <= BENCH_WIDTH ||
      nextY >= dims.height - BENCH_WIDTH;

    if (onBench && !isAtSouthGap && !isAtNorthGap) {
      isBlocked = true;
      wallDesc = "You bump into a long blue and black spectator bench with an integrated food table.";
      handled = true;
    }
  }

  if (!handled && !isBlocked) return null;

  return {
    nextArea,
    nextX: isBlocked ? gridX : nextX_out,
    nextY: isBlocked ? gridY : nextY_out,
    nextLevel,
    nextDoorwayStep: 0,
    msg: msg || wallDesc,
    isBlocked,
    shouldBark: false,
    barkMsg: "",
    barkCount: 0,
    isRampStep: false,
    isDescending: false,
  };
};

