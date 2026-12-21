/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { TransitionResult } from '@/src/System/Engine/Transitions';

export const handleManorPathTransitions = (
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number, height: number },
  side: 'East' | 'West'
): TransitionResult | null => {
  let nextArea = side === 'West' ? 'WestManorPath' : 'EastManorPath';
  let nextX_out = nextX;
  let nextY_out = nextY;
  let nextLevel = level;
  let nextDoorwayStep = doorwayStep;
  let msg = "";
  let isBlocked = false;
  let shouldBark = false;
  let barkMsg = "";
  let barkCount = 1;
  let isRampStep = false;
  let isDescending = false;
  let handled = false;

  // Boundary Checks
  if (nextY <= 0) {
      msg = "You reach the southern end of the brick path, connecting to the Back Porch.";
      nextArea = 'BackPorch';
      nextX_out = side === 'West' ? 10 : AREA_DIMENSIONS.BackPorch.width - 10;
      nextY_out = 10; 
      nextDoorwayStep = 0;
      handled = true;
  } else if (nextY >= currentDims.height) {
      msg = "You reach the northern end of the brick path, connecting to the Front Porch.";
      nextArea = 'FrontPorch';
      nextX_out = side === 'West' ? 10 : AREA_DIMENSIONS.FrontPorch.width - 10;
      nextY_out = 240;
      nextDoorwayStep = 0;
      handled = true;
  }

  // Declarative West Manor Path -> Rasta-Manor side doors (eliminates hardcoded scattered coordinates)
  const WEST_MANOR_SIDE_DOORS = [
    {
      yMin: 735,
      yMax: 765,
      stepsRequired: 8,
      targetArea: 'LobbyStairwayAndRamps',
      targetX: 10,
      targetY: 500,
      enterMsg: "You open the glass door and enter the Stairways and Ramps Southwest.",
    },
    {
      yMin: 1485,
      yMax: 1515,
      stepsRequired: 6,
      targetArea: 'CommunalStore',
      targetX: 20,
      targetY: 1000,
      enterMsg: "The automatic glass sliding doors partition open, and you enter the massive Communal Store.",
    },
    {
      yMin: 3235,
      yMax: 3265,
      stepsRequired: 8,
      targetArea: 'NarrowDressageGym',
      targetX: 10,
      targetY: 1000,
      enterMsg: "You push open the side door and re-enter the Narrow Dressage Gym.",
    },
  ];

  // Transitions into the Manor
  if (!handled && side === 'West' && direction === 'East' && nextX >= currentDims.width - 1) {
      const matchedDoor = WEST_MANOR_SIDE_DOORS.find(d => nextY >= d.yMin && nextY <= d.yMax);
      if (matchedDoor) {
          if (nextDoorwayStep >= matchedDoor.stepsRequired) {
              msg = matchedDoor.enterMsg;
              nextArea = matchedDoor.targetArea;
              nextX_out = matchedDoor.targetX;
              nextY_out = matchedDoor.targetY;
              nextDoorwayStep = 0;
              handled = true;
          } else {
              shouldBark = true;
              barkMsg = "The Poodle Barks Elegantly";
              nextDoorwayStep = nextDoorwayStep + 1;
              nextX_out = currentDims.width - 1;
              handled = true;
          }
      } else {
          msg = "The manor wall is solid here.";
          isBlocked = true;
          handled = true;
      }
  }

  if (!handled && side === 'East' && direction === 'West' && nextX <= 1) {
      // Future connections to East Manor rooms
      msg = "The manor wall is solid here.";
      isBlocked = true;
      handled = true;
  }

  if (!handled) return null;

  return {
    nextArea: nextArea as any, nextX: nextX_out, nextY: nextY_out, nextLevel, nextDoorwayStep,
    msg, isBlocked, shouldBark, barkMsg, barkCount, isRampStep, isDescending
  };
};
