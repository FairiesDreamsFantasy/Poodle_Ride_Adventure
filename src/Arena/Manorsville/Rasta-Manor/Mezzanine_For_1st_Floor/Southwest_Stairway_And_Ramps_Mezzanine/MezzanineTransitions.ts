/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Direction, GameState } from '@/src/System/Engine/Core/Types';
import { TransitionResult } from '@/src/System/Engine/Transitions';

export const handleMezzanineTransitions = (
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  state: GameState
): TransitionResult | null => {
  let nextArea = state.area;
  let nextLevel = level;
  let nextX_out = nextX;
  let nextY_out = nextY;
  let msg = "";
  let shouldBark = false;
  let barkMsg = "";
  let nextDoorwayStep = 0;
  let isRampStep = false;
  let isDescending = false;
  let handled = false;

  // --- Tarsis Effects / Ramps (Northwest Corner Ramp System: X 1-220, Corridor Y 950-975, Ramp Entry North at Y >= 976) ---
  if (!handled && direction === 'North' && nextY >= 976 && gridY >= 950 && nextX <= 220) {
      // West Wing (1-110)
      if (nextX <= 110) {
          if (nextX <= 55) {
              // Ramp 1: 2nd Floor
              msg = state.hasAnnouncedLobbyRampRide ? "" : "You ride up the Westernmost ramp of the West Wing to the Rasta-Manor Second Floor.";
              nextArea = 'RastaManor2ndFloor' as any;
              nextLevel = 'Sky';
              nextX_out = nextX;
              nextY_out = 960;
              handled = true;
          } else {
              // Ramp 2: 1st Floor (Lobby)
              msg = state.hasAnnouncedLobbyRampRide ? "" : "You ride down the Eastern ramp of the West Wing back to the Lobby Level.";
              nextArea = 'LobbyStairwayAndRamps' as any;
              nextLevel = 'Floor';
              nextX_out = nextX;
              nextY_out = 960;
              isDescending = true;
              handled = true;
          }
      }
      // East Wing (111-220)
      else {
          if (nextX >= 166) {
              // Ramp 1: 1st Floor (Lobby)
              msg = state.hasAnnouncedLobbyRampRide ? "" : "You ride down the Easternmost ramp of the East Wing back to the Lobby Level.";
              nextArea = 'LobbyStairwayAndRamps' as any;
              nextLevel = 'Floor';
              nextX_out = nextX;
              nextY_out = 960;
              isDescending = true;
              handled = true;
          } else {
              // Ramp 2: 2nd Floor
              msg = state.hasAnnouncedLobbyRampRide ? "" : "You ride up the Western ramp of the East Wing to the Rasta-Manor Second Floor.";
              nextArea = 'RastaManor2ndFloor' as any;
              nextLevel = 'Sky';
              nextX_out = nextX;
              nextY_out = 960;
              handled = true;
          }
      }
  }

  // Elevator (NE Corner: x >= 980, y >= 980; entrance faces West at y = 982..998)
  if (!handled && doorwayStep === 0) {
     const enteringViaWestDoor =
       gridX < 980 &&
       nextX >= 980 &&
       nextY >= 982 &&
       nextY <= 998 &&
       direction === 'East';
     const alreadyInsideDescending =
       gridX >= 980 &&
       gridY >= 980 &&
       (direction === 'South' || direction === 'North' || direction === 'East');

     if ((enteringViaWestDoor && state.isElevatorDoorOpen) || alreadyInsideDescending) {
        msg = "You take the elevator down to the 1st Floor Lobby and step out onto the landing.";
        nextArea = 'LobbyStairwayAndRamps' as any;
        nextLevel = 'Floor';
        // Land cleanly outside the West elevator doors on the 1st floor so player never clips or gets trapped
        nextX_out = 975;
        nextY_out = 990;
        isDescending = true;
        handled = true;
     }
  }

  if (!handled && doorwayStep === 0) {
    // Archway to spectator area of narrow dressage gym (West wall door)
    if (nextX <= 1 && nextY >= 495 && nextY <= 505 && direction === 'West') {
      msg = "Entering the Narrow Dressage Gym spectator area.";
      nextArea = 'SpectatorArea';
      nextX_out = 495; // Entry point in SpectatorArea (South end archway)
      nextY_out = 10;
      handled = true;
    }
  }

  if (!handled) return null;

  return {
    nextArea,
    nextX: nextX_out,
    nextY: nextY_out,
    nextLevel,
    nextDoorwayStep,
    msg,
    isBlocked: false,
    shouldBark,
    barkMsg,
    barkCount: 1,
    isRampStep,
    isDescending
  };
};
