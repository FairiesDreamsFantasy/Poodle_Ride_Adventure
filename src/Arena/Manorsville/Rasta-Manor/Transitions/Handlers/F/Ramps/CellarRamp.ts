import { Direction, GameState } from '@/src/System/Engine/Core/Types';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import {
  CELLAR_FLOOR_WARP_Y_MIN,
  CELLAR_FLOOR_WARP_Y_MAX,
  CELLAR_B1_WARP_Y_MIN,
  CELLAR_B1_WARP_Y_MAX,
  CELLAR_TARCIST_WIDTH as TARCIST_WIDTH
} from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Foyer/FoyerConstants';

export const handleCellarRampTransitions = (
  direction: Direction,
  level: string,
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  doorwayStep: number,
  state: GameState
 ): TransitionResult | null => {
  // Floor Foyer -> Cellar (Teleport North across 50-foot Tarcist zone 1340..1390)
  const isInFloorWarpZone =
    level === 'Floor' &&
    nextX <= TARCIST_WIDTH &&
    ((nextY >= CELLAR_FLOOR_WARP_Y_MIN && nextY <= CELLAR_FLOOR_WARP_Y_MAX) ||
      (doorwayStep > 0 && gridY >= CELLAR_FLOOR_WARP_Y_MIN && gridY <= CELLAR_FLOOR_WARP_Y_MAX) ||
      (direction === 'North' && gridY <= CELLAR_FLOOR_WARP_Y_MAX && nextY >= CELLAR_FLOOR_WARP_Y_MIN && nextY <= CELLAR_FLOOR_WARP_Y_MAX + 50));
  
  if (direction === 'North' && isInFloorWarpZone) {
    const safeClampedX = Math.min(18, Math.max(2, nextX));
    if (doorwayStep === 10) {
      return {
        nextArea: 'Cellar' as any,
        nextX: safeClampedX,
        nextY: 1950, // Land in Cellar (North part near Indigo Landing)
        nextLevel: 'Cellar',
        nextDoorwayStep: 0,
        msg: state.hasAnnouncedCellarRampUsed ? "" : "You have used the Tarcist teleportation zone to descend to the Cellar.",
        isBlocked: false,
        shouldBark: false,
        barkMsg: "",
        barkCount: 1,
        isRampStep: false,
        isDescending: false
      };
    } else {
      const stepY = CELLAR_FLOOR_WARP_Y_MIN + (doorwayStep * 5);
      return {
        nextArea: 'Foyer' as any,
        nextX: safeClampedX,
        nextY: stepY,
        nextLevel: 'Floor',
        nextDoorwayStep: doorwayStep + 1,
        msg: "",
        isBlocked: false,
        shouldBark: true,
        barkMsg: "The Poodle Barks Elegantly",
        barkCount: 1,
        isRampStep: true,
        isDescending: true
      };
    }
  }

  // Cellar Ramp North boundary -> Re-enter Cellar room cleanly
  if (level === 'Cellar' && direction === 'North' && nextX <= 20 && nextY >= 2000) {
    return {
      nextArea: 'Cellar' as any,
      nextX: Math.min(18, Math.max(2, nextX)),
      nextY: 1975,
      nextLevel: 'Cellar',
      nextDoorwayStep: 0,
      msg: "You step off the cellar ramp onto the northwest indigo landing square in the Cellar.",
      isBlocked: false,
      shouldBark: false,
      barkMsg: "",
      barkCount: 1,
      isRampStep: false,
      isDescending: false
    };
  }

  // Cellar -> Floor Foyer (Teleport South across 50-foot Tarcist zone 1930..1980)
  const isInCellarWarpZone =
    level === 'Cellar' &&
    nextX <= TARCIST_WIDTH &&
    ((nextY >= CELLAR_B1_WARP_Y_MIN && nextY <= CELLAR_B1_WARP_Y_MAX) ||
      (doorwayStep > 0 && gridY >= CELLAR_B1_WARP_Y_MIN && gridY <= CELLAR_B1_WARP_Y_MAX) ||
      (direction === 'South' && gridY >= CELLAR_B1_WARP_Y_MIN && nextY <= CELLAR_B1_WARP_Y_MAX && nextY >= CELLAR_B1_WARP_Y_MIN - 50));

  if (direction === 'South' && isInCellarWarpZone) {
    const safeClampedX = Math.min(18, Math.max(2, nextX));
    if (doorwayStep === 10) {
      return {
        nextArea: 'Foyer' as any,
        nextX: safeClampedX,
        nextY: 1315, // Land cleanly on the Cellar Landing Square South of the Cellar Doors
        nextLevel: 'Floor',
        nextDoorwayStep: 0,
        msg: state.hasAnnouncedCellarRampUsed ? "" : "You have used the Tarcist teleportation zone to return to the Floor Foyer.",
        isBlocked: false,
        shouldBark: false,
        barkMsg: "",
        barkCount: 1,
        isRampStep: false,
        isDescending: false
      };
    } else {
      const stepY = CELLAR_B1_WARP_Y_MAX - (doorwayStep * 5);
      return {
        nextArea: 'Cellar' as any,
        nextX: safeClampedX,
        nextY: stepY,
        nextLevel: 'Cellar',
        nextDoorwayStep: doorwayStep + 1,
        msg: "",
        isBlocked: false,
        shouldBark: true,
        barkMsg: "The Poodle Barks Elegantly",
        barkCount: 1,
        isRampStep: true,
        isDescending: false
      };
    }
  }

  return null;
};
