import { Direction } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { AREA_DIMENSIONS } from '@/src/System/Engine/Core/Constants';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import { checkEmployeeDoorClearance } from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Grand_Ballroom/Logic_and_Algorithms/Logic/GrandBallroomCollision';

const EMPLOYEE_DOOR_Y = { min: 485, max: 515 } as const;

const clampToRoom = (value: number, maxDim: number, margin = 10): number =>
  Math.max(margin, Math.min(maxDim - margin, value));

export const handleGrandBallroomTransitions = (
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number; height: number },
  state?: any
): TransitionResult | null => {
  let nextArea = 'GrandBallroom';
  let nextX_out = nextX;
  let nextY_out = nextY;
  let nextLevel = level;
  let nextDoorwayStep = doorwayStep;
  let msg = "";
  let isBlocked = false;
  let shouldBark = false;
  let barkMsg = "";
  let barkCount = 7; // Seven barks per gallop
  let isRampStep = false;
  let isDescending = false;
  let handled = false;

  const westSkyNorthMin = currentDims.height - 16;
  const westSkyNorthMax = currentDims.height - 6;
  const southDoorMinX = currentDims.width - 20;

  // West to Foyer (Sky archways)
  const isAtFoyerSkyNorthArchway = level === 'Sky' && nextY >= westSkyNorthMin && nextY <= westSkyNorthMax;
  const isAtFoyerSkySouthArchway = level === 'Sky' && nextY >= 1 && nextY <= 10;

  if (direction === 'West' && nextX <= 1 && (isAtFoyerSkyNorthArchway || isAtFoyerSkySouthArchway)) {
    if (nextDoorwayStep === 8) {
      msg = "You return to the Foyer.";
      nextArea = 'Foyer';
      nextX_out = AREA_DIMENSIONS.Foyer.width - 10;
      nextY_out = clampToRoom(nextY, AREA_DIMENSIONS.Foyer.height);
      nextDoorwayStep = 0;
      handled = true;
    } else {
      shouldBark = true;
      barkMsg = "The Poodle Barks Elegantly";
      nextDoorwayStep = nextDoorwayStep + 1;
      nextX_out = 1;
      handled = true;
    }
  }

  // South to East Grand Arcade (Southeast corner of Ballroom, matches Northeast of Arcade)
  const isAtSouthDoor = nextX >= southDoorMinX && nextX <= currentDims.width && nextY <= 1;
  if (!handled && direction === 'South' && isAtSouthDoor) {
    if (nextDoorwayStep === 4) { // Four barks for exiting the ballroom south end
      msg = "You exit the Grand Ballroom and enter the East Grand Arcade.";
      nextArea = 'EastGrandArcade';
      nextY_out = AREA_DIMENSIONS.EastGrandArcade.height - 10;
      nextX_out = clampToRoom(nextX, AREA_DIMENSIONS.EastGrandArcade.width);
      nextDoorwayStep = 0;
      handled = true;
    } else {
      shouldBark = true;
      barkMsg = "The Poodle Barks Elegantly";
      barkCount = 4;
      nextDoorwayStep = nextDoorwayStep + 1;
      nextY_out = 1;
      handled = true;
    }
  }

  // East to Employees' Living Quarters (Doors at y=485 to 515, 8-foot head-height clearance enforced)
  const isAtEastDoor =
    level === 'Floor' &&
    nextX >= currentDims.width - 1 &&
    nextY >= EMPLOYEE_DOOR_Y.min &&
    nextY <= EMPLOYEE_DOOR_Y.max;
  if (!handled && direction === 'East' && isAtEastDoor) {
    const clearance = checkEmployeeDoorClearance(state);
    if (clearance.isBlocked) {
      isBlocked = true;
      msg = clearance.wallDesc;
      nextX_out = gridX;
      nextY_out = gridY;
      handled = true;
    } else {
      msg = "You slide open the wooden Rastafari-themed doors and enter the Employees' Living Quarters.";
      nextArea = 'EmployeesLivingQuarters';
      nextX_out = 10;
      nextY_out = clampToRoom(nextY, AREA_DIMENSIONS.EmployeesLivingQuarters.height);
      handled = true;
    }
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
    isDescending,
  };
};

