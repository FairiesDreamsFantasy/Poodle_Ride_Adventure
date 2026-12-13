import { GameState, AREA_DIMENSIONS, GRID_SIZE, FOYER_DESCRIPTIONS, getWallDescription } from '../../../../AI/In-Game/Logic/GameLogic';
import { getSkyFoyerWestArchwayDescription, getSkyFoyerGlassBarrierAheadDescription } from '../../../../../Description_List/Algorithms/F/FoyerSkyAlgorithms';
import { convertText } from '../../../../Engine/Mathematics/Measurement';
import { resolveArenaDescription } from '../../../../AI/In-Game/Category/Accessibility/Narration/Arena';
import { buildPositionReport } from '../../../../AI/In-Game/Category/Accessibility/Narration/Position';
import { computeForwardNavigationTarget } from '../../../../AI/In-Game/Category/Accessibility/Key_Taps/Forward_Obstacle';

import {
  SW_RECT_Y_MAX,
  RAMP_Y_MIN,
  RAMP_Y_MAX
} from '../../../../../Arena/Manorsville/Rasta-Manor/1st_Floor/Foyer/FoyerConstants';

/**
 * Multi-tap activation logic (e.g., A-A-A on Cedella or U-U-U on Arden Denis).
 * Refactored to General/index.tsx under Keyboards_and_Controllers/Keyboard/Multitap.
 */

export function handleShiftMultiTap(
  count: number, 
  state: GameState, 
  speak: (t: string, l?: string) => void, 
  announce: (t: string) => void
) {
  if (count !== 3) return;

  const { direction, gridX, gridY, level, area, measurementSystem } = state;
  const mt = (t: string) => convertText(t, measurementSystem);
  const currentDims = AREA_DIMENSIONS[area] || { width: GRID_SIZE, height: GRID_SIZE };
  const doorMin = currentDims.width * 0.48;
  const doorMax = currentDims.width * 0.52;
  let desc = "";
  
  if (area === 'Foyer') {
    const isSky = level === 'Sky';
    const areaName = isSky ? "Sky Foyer" : "Floor Foyer";

    // Tarsis Rampway Algorithm (North facing, x1-20, y<=1341)
    if (isSky && direction === 'North' && gridX >= 1 && gridX <= 20 && gridY <= 1341) {
      desc = "Ahead is a tarsis rampway that leads back to Floor Foyer.";
    } 
    // Archway to Grand Playground Perimeter (West facing, y1320-1340, x1-90)
    else if (isSky && direction === 'West' && gridX >= 1 && gridX <= 90 && gridY >= 1320 && gridY <= 1340) {
      desc = getSkyFoyerWestArchwayDescription(gridX, gridY);
    }
    // High-level Western Barrier (West facing, y1341-1980, x70-90)
    else if (isSky && direction === 'West' && gridX >= 70 && gridX <= 90 && gridY >= 1341 && gridY <= 1980) {
      desc = "A barrier is ahead.";
    }
    // Perimeter Walkway Glass Barriers (90ft wide perimeter)
    else if (isSky) {
      if ((direction === 'East' && gridX <= 90 && gridY >= 90 && gridY <= 1910) ||
          (direction === 'North' && gridY <= 90 && gridX >= 90 && gridX <= 1910) ||
          (direction === 'West' && gridX >= 1910 && gridY >= 90 && gridY <= 1910) ||
          (direction === 'South' && gridY >= 1910 && gridX >= 90 && gridX <= 1910)) {
        desc = getSkyFoyerGlassBarrierAheadDescription(direction);
      }
    }

    if (!desc) {
      if (gridY === 1980 && gridX <= 20 && direction === 'South') {
        desc = `${FOYER_DESCRIPTIONS.RHINO_BARRIER}`;
      } else if (gridX <= 10) {
        if (gridY >= 1 && gridY <= 7) {
          desc = `On the west wall here is a ${FOYER_DESCRIPTIONS.LIONS_PICTURE}`;
        } else {
          desc = `You are at the West wall of the ${areaName}.`;
        }
      } else if (gridY <= 36) {
        if (isSky) {
          desc = "You are at the South wall of the Sky Foyer. It is a solid wall high above the South doors.";
        } else {
          desc = `You are at the South wall: ${FOYER_DESCRIPTIONS.SOUTH_DOOR} and ${FOYER_DESCRIPTIONS.SOUTH_WINDOWS}.`;
        }
      } else if (gridX <= 20 && gridY >= 1 && gridY <= 1320) {
        desc = `You are in the Southwest Rectangle. ${FOYER_DESCRIPTIONS.SOUTHWEST_RECTANGLE}`;
      } else if (isSky) {
        if (gridY >= currentDims.height - 36) {
          if (gridX >= 300 && gridX <= 700) {
            desc = `On the North wall of the Sky Foyer here is the ${FOYER_DESCRIPTIONS.LIONS_PICTURE}`;
          } else if (gridX >= 1300 && gridX <= 1700) {
            desc = `On the North wall of the Sky Foyer here are the ${FOYER_DESCRIPTIONS.RABBIT_CARVINGS}`;
          } else {
            desc = `You are at the North wall of the Sky Foyer. Relocated artwork is displayed nearby.`;
          }
        }
      }
    }
    if (desc) {
      speak(mt(desc), 'EN_US');
      announce(mt(desc));
      return;
    }
  }

  if (level === 'Floor') {
    if (direction === 'South' && gridX <= 36 && gridY >= SW_RECT_Y_MAX) {
      desc = "You are facing south in the northwest corner of the foyer. On your right, the west wall features an elegant brass railing. Just ahead, the brass-railed ramp begins its ascent south to the upper foyer. To your left is the vast, open expanse of the main foyer floor. The ceiling above the center is a staggering 45 feet high, while the upper foyer floor straddles the doors 25 feet above you.";
    } else if (gridX <= 36 && gridY >= RAMP_Y_MIN) {
      let artwork = "";
      if (gridX === 1 && gridY >= 1 && gridY <= 7) {
        artwork = ` On the west wall here is a ${FOYER_DESCRIPTIONS.LIONS_PICTURE}`;
      } else if (gridY === currentDims.height && gridX >= doorMin && gridX <= doorMax) {
        artwork = ` On the north wall here are ${FOYER_DESCRIPTIONS.RABBIT_CARVINGS}`;
      } else if (gridY === RAMP_Y_MAX && gridX >= 1 && gridX <= 8) {
        artwork = ` To your south is the ${FOYER_DESCRIPTIONS.RHINO_BARRIER}`;
      } else if (gridX === 8 && gridY >= RAMP_Y_MIN && gridY <= RAMP_Y_MAX) {
        artwork = ` To your west is the ${FOYER_DESCRIPTIONS.RHINO_BARRIER}`;
      }
      desc = `You are in the northwest corner area of the foyer. Position: ${gridX}x, ${gridY}y. Facing ${direction.toLowerCase()}.${artwork}`;
    } else {
      desc = getWallDescription(direction, area, gridX, gridY, level);
    }
  } else {
    desc = getWallDescription(direction, area, gridX, gridY, level);
  }
  
  if (desc) {
    speak(mt(desc), 'EN_US');
    announce(mt(desc));
  }
}

export function handleRegularMultiTap(
  count: number, 
  state: GameState, 
  speak: (t: string, l?: string) => void, 
  announce: (t: string) => void
) {
  const mt = (t: string) => convertText(t, state.measurementSystem);

  if (count === 2) {
    const desc = resolveArenaDescription(state);
    if (desc) {
      speak(mt(desc), 'EN_US');
      announce(mt(desc));
    }
  } else if (count === 3) {
    const target = computeForwardNavigationTarget(state);
    const msg = buildPositionReport(
      state,
      target.aheadText,
      target.obstacleMsg,
      target.laneMsg,
      target.progressMsg
    );
    speak(mt(msg), 'EN_US');
    announce(mt(msg));
  }
}
