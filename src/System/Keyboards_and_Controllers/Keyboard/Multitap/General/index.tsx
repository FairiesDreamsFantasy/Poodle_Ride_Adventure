import { GameState, FOYER_DESCRIPTIONS, getWallDescription } from '../../../../AI/In-Game/Logic/GameLogic';
import { PlaceResolverGeneralEngine } from '../../../../Engine/Resolver/Place';
import { getSkyFoyerWestArchwayDescription, getSkyFoyerGlassBarrierAheadDescription } from '../../../../../Description_List/Algorithms/F/FoyerSkyAlgorithms';
import { convertText } from '../../../../Engine/Mathematics/Measurement';
import { resolveArenaDescription } from '../../../../AI/In-Game/Category/Accessibility/Narration/Arena';
import { buildPositionReport } from '../../../../AI/In-Game/Category/Accessibility/Narration/Position';
import { computeForwardNavigationTarget } from '../../../../AI/In-Game/Category/Accessibility/Key_Taps/Forward_Obstacle';

import {
  SW_RECT_X_MAX,
  SW_RECT_Y_MAX,
  RAMP_Y_MIN,
  RAMP_Y_MAX,
  FOYER_SKY_WARP_Y_MIN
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
  const currentDims = PlaceResolverGeneralEngine.getDimensions(area);
  const doorMin = currentDims.width * 0.48;
  const doorMax = currentDims.width * 0.52;
  const skyWalkwayWidth = Math.min(90, Math.round(Math.min(currentDims.width, currentDims.height) * 0.045));
  const skyWalkwayXMax = currentDims.width - skyWalkwayWidth;
  const skyWalkwayYMax = currentDims.height - skyWalkwayWidth;
  const proxMargin = Math.min(36, Math.max(4, Math.floor(Math.min(currentDims.width, currentDims.height) * 0.018)));
  let desc = "";
  
  if (area === 'Foyer') {
    const isSky = level === 'Sky';
    const areaName = isSky ? "Sky Foyer" : "Floor Foyer";

    // Tarsis Rampway Algorithm (North facing, West ramp corridor)
    if (isSky && direction === 'North' && gridX >= 1 && gridX <= SW_RECT_X_MAX && gridY <= FOYER_SKY_WARP_Y_MIN + 1) {
      desc = "Ahead is a tarsis rampway that leads back to Floor Foyer.";
    } 
    // Archway to Grand Playground Perimeter
    else if (isSky && direction === 'West' && gridX >= 1 && gridX <= skyWalkwayWidth && gridY >= RAMP_Y_MIN && gridY <= FOYER_SKY_WARP_Y_MIN) {
      desc = getSkyFoyerWestArchwayDescription(gridX, gridY);
    }
    // High-level Western Barrier
    else if (isSky && direction === 'West' && gridX >= 70 && gridX <= skyWalkwayWidth && gridY >= FOYER_SKY_WARP_Y_MIN + 1 && gridY <= RAMP_Y_MAX - 20) {
      desc = "A barrier is ahead.";
    }
    // Perimeter Walkway Glass Barriers
    else if (isSky) {
      if ((direction === 'East' && gridX <= skyWalkwayWidth && gridY >= skyWalkwayWidth && gridY <= skyWalkwayYMax) ||
          (direction === 'North' && gridY <= skyWalkwayWidth && gridX >= skyWalkwayWidth && gridX <= skyWalkwayXMax) ||
          (direction === 'West' && gridX >= skyWalkwayXMax && gridY >= skyWalkwayWidth && gridY <= skyWalkwayYMax) ||
          (direction === 'South' && gridY >= skyWalkwayYMax && gridX >= skyWalkwayWidth && gridX <= skyWalkwayXMax)) {
        desc = getSkyFoyerGlassBarrierAheadDescription(direction);
      }
    }

    if (!desc) {
      if (gridY === RAMP_Y_MAX - 20 && gridX <= SW_RECT_X_MAX && direction === 'South') {
        desc = `${FOYER_DESCRIPTIONS.RHINO_BARRIER}`;
      } else if (gridX <= Math.min(10, proxMargin)) {
        if (gridY >= 1 && gridY <= 7) {
          desc = `On the west wall here is a ${FOYER_DESCRIPTIONS.LIONS_PICTURE}`;
        } else {
          desc = `You are at the West wall of the ${areaName}.`;
        }
      } else if (gridY <= proxMargin) {
        if (isSky) {
          desc = "You are at the South wall of the Sky Foyer. It is a solid wall high above the South doors.";
        } else {
          desc = `You are at the South wall: ${FOYER_DESCRIPTIONS.SOUTH_DOOR} and ${FOYER_DESCRIPTIONS.SOUTH_WINDOWS}.`;
        }
      } else if (gridX <= SW_RECT_X_MAX && gridY >= 1 && gridY <= SW_RECT_Y_MAX) {
        desc = `You are in the Southwest Rectangle. ${FOYER_DESCRIPTIONS.SOUTHWEST_RECTANGLE}`;
      } else if (isSky) {
        if (gridY >= currentDims.height - proxMargin) {
          if (gridX >= currentDims.width * 0.15 && gridX <= currentDims.width * 0.35) {
            desc = `On the North wall of the Sky Foyer here is the ${FOYER_DESCRIPTIONS.LIONS_PICTURE}`;
          } else if (gridX >= currentDims.width * 0.65 && gridX <= currentDims.width * 0.85) {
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
    if (direction === 'South' && gridX <= proxMargin && gridY >= SW_RECT_Y_MAX) {
      desc = "You are facing south in the northwest corner of the foyer. On your right, the west wall features an elegant brass railing. Just ahead, the brass-railed ramp begins its ascent south to the upper foyer. To your left is the vast, open expanse of the main foyer floor. The ceiling above the center is a staggering 45 feet high, while the upper foyer floor straddles the doors 25 feet above you.";
    } else if (gridX <= proxMargin && gridY >= RAMP_Y_MIN) {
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
      desc = `You are in the northwest corner area of the foyer. Position: ${Math.round(gridX)}x, ${Math.round(gridY)}y. Facing ${direction.toLowerCase()}.${artwork}`;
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
