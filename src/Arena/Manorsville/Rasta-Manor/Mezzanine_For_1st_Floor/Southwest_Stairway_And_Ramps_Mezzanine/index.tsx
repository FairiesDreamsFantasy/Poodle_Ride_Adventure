/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Southwest_Stairway_And_Ramps_Mezzanine/index.tsx
 *
 * Finalized, Flattened Rasta-Manor Southwest Stairway & Ramps Mezzanine Module.
 * Consolidates MezzanineConstants, MezzanineRenderer, MezzanineCollision,
 * MezzanineTransitions, and aligned 2-D/3-D/Polygon/Pixelation suites:
 * - Flooring: Deep Red (#8B0000) Plush Tile Carpet with Pink (#FFD1DC) micro dots
 * - Lighting: Warm pink ceiling globes
 * - NW Wing Ramps (X 1..220): Dual West & East Wing 1st/2nd floor ramps behind X=220 brass railing
 * - NE Corner: Steel Elevator Shaft (X >= 980, Y >= 980) with West-facing sliding doors
 * - West Archway (Y=495..505): Direct link to Narrow Dressage Gym Spectator Area
 */

import type { Direction, GameState } from '@/src/System/Engine/Core/Types';
import type { TransitionResult } from '@/src/System/Engine/Transitions';
import { drawBrassRailingSegment } from '@/src/System/Building_Blocks/Walls_and_Barriers';
import {
  createSeededPRNG,
  getCachedLocalRadialGradient,
} from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';
import {
  MEZZANINE_WIDTH,
  MEZZANINE_HEIGHT,
  ELEVATOR_X_MIN,
  ELEVATOR_Y_MIN,
  GYM_DOOR_MIN_Y,
  GYM_DOOR_MAX_Y,
  RAMP_BARRIER_X,
  RAMP_BARRIER_MAX_Y,
} from '@/src/System/Registry/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Southwest_Stairway_And_Ramps_Mezzanine';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export {
  MEZZANINE_WIDTH,
  MEZZANINE_HEIGHT,
  ELEVATOR_X_MIN,
  ELEVATOR_Y_MIN,
  GYM_DOOR_MIN_Y,
  GYM_DOOR_MAX_Y,
  RAMP_BARRIER_X,
  RAMP_BARRIER_MAX_Y,
};

const TARSIS_WARP_PRNG = createSeededPRNG(0x4d455a5a);
const TARSIS_WARP_SPARKS = Array.from({ length: 30 }, () => ({
  u: TARSIS_WARP_PRNG(),
  v: TARSIS_WARP_PRNG(),
}));

const PINK_CARPET_DOTS_PRNG = createSeededPRNG(0x52454443);
const PINK_CARPET_DOTS = Array.from({ length: 50 }, () => ({
  u: PINK_CARPET_DOTS_PRNG(),
  v: PINK_CARPET_DOTS_PRNG(),
}));

export const SouthwestStairwayAndRampsMezzanine3D = createScientificManor3DModule({
  id: 'SouthwestMezzanineStairwayAndRamps',
  name: 'Southwest Stairway and Ramps Mezzanine 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 22,
  floorPattern: 'carpet_plush',
  floorPrimaryColor: '#8B0000',
  floorSecondaryColor: '#5c0000',
  wallColorDay: '#f0f0f0',
  wallColorNight: '#111111',
  trimColor: '#DAA520',
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#fff2f5',
    ambientNight: '#1a1116',
    ceilingColorDay: '#e5dfe3',
    ceilingColorNight: '#151014',
    lampCount: 4,
    lampColors: ['#FFD1DC'],
    skylightCount: 8,
  },
  features: [
    { wall: 'North', kind: 'double_door', label: 'Northeast Steel Mezzanine Elevator & Wing Ramps', primaryColor: '#c0c0c0', accentColor: '#DAA520' },
    { wall: 'West', kind: 'archway', label: 'Narrow Dressage Gym Spectator Area Archway & Manor Window', primaryColor: '#d4af37', accentColor: '#87CEEB' },
    { wall: 'South', kind: 'window_row', label: 'Tall Back Porch Overlook Windows', primaryColor: '#c8c8ff', accentColor: '#d4af37', count: 4 },
    { wall: 'East', kind: 'window_row', label: "Meditation Hall's Library Overlook", primaryColor: '#a7f3d0', accentColor: '#d4af37', count: 3 },
  ],
});

export const SouthwestStairwayAndRampsMezzanine2D = createScientificManor2DModule(SouthwestStairwayAndRampsMezzanine3D.spec);
export const SouthwestStairwayAndRampsMezzaninePolygons = createScientificManorPolygonModule(SouthwestStairwayAndRampsMezzanine3D.spec);
export const SouthwestStairwayAndRampsMezzaninePixelations = createScientificManorPixelationModule(SouthwestStairwayAndRampsMezzanine3D.spec, 4);

export const SouthwestStairwayAndRampsMezzanineAnimations = {
  name: 'Southwest Stairway and Ramps Mezzanine Finalized Module',
  SouthwestStairwayAndRampsMezzanine3D,
  SouthwestStairwayAndRampsMezzanine2D,
  SouthwestStairwayAndRampsMezzaninePolygons,
  SouthwestStairwayAndRampsMezzaninePixelations,
} as const;

export function drawMezzanineStairwayAndRamps(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  _time: number
): void {
  const horizon = height / 2;
  const isNight = state.lightingMode === 'Night';

  ctx.save();

  // Floor: Deep Red carpet with deterministic pink micro dots
  ctx.fillStyle = '#8B0000';
  ctx.fillRect(0, horizon, width, height - horizon);

  ctx.fillStyle = '#FFD1DC';
  ctx.beginPath();
  for (let i = 0; i < PINK_CARPET_DOTS.length; i++) {
    const dotX = PINK_CARPET_DOTS[i].u * width;
    const dotY = horizon + PINK_CARPET_DOTS[i].v * (height - horizon);
    ctx.moveTo(dotX + 1, dotY);
    ctx.arc(dotX, dotY, 1, 0, Math.PI * 2);
  }
  ctx.fill();

  // Walls
  ctx.fillStyle = isNight ? '#111111' : '#f0f0f0';
  ctx.fillRect(0, 0, width, horizon);

  // Pink Ceiling Lights (shared cached radial gradient)
  const pinkLightGrad = getCachedLocalRadialGradient(
    ctx,
    'mezzanine_pink_light|60',
    0,
    0,
    0,
    0,
    0,
    60,
    [
      [0, 'rgba(255, 192, 203, 0.8)'],
      [1, 'rgba(255, 192, 203, 0)'],
    ]
  );
  const lyPos = horizon * 0.2;
  [0.2, 0.5, 0.8].forEach((lx) => {
    ctx.save();
    ctx.translate(lx * width, lyPos);
    ctx.fillStyle = pinkLightGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  if (state.direction === 'West') {
    ctx.fillStyle = 'rgba(135, 206, 235, 0.3)';
    ctx.fillRect(width * 0.2, horizon * 0.2, width * 0.6, horizon * 0.5);
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 4;
    ctx.strokeRect(width * 0.2, horizon * 0.2, width * 0.6, horizon * 0.5);

    const doorW = 120;
    const doorH = 240;
    ctx.fillStyle = '#333333';
    ctx.fillRect(width / 2 - doorW / 2, horizon - doorH, doorW, doorH);
  }

  if (state.direction === 'South') {
    ctx.fillStyle = 'rgba(200, 200, 255, 0.4)';
    ctx.fillRect(width * 0.1, horizon * 0.1, width * 0.8, horizon * 0.6);
    ctx.strokeStyle = '#aaaaaa';
    ctx.strokeRect(width * 0.1, horizon * 0.1, width * 0.8, horizon * 0.6);
  }

  if (state.direction === 'East') {
    ctx.save();
    const scale = 300 / (Math.abs(state.gridX - 1000) + 50);
    const windowW = 600 * scale;
    const windowH = 400 * scale;
    ctx.fillStyle = 'rgba(100, 255, 100, 0.14)';
    ctx.fillRect(width / 2 - windowW / 2, horizon - windowH, windowW, windowH);
    ctx.restore();
  }

  if (state.direction === 'North') {
    const dist = Math.abs(state.gridY - 1000);
    const scale = 400 / (dist + 50);

    if (state.gridX >= 700) {
      const elevatorX = width / 2 + (state.gridX - 990) * scale;
      const elevatorW = 50 * scale;
      const elevatorH = 150 * scale;
      ctx.fillStyle = '#c0c0c0';
      ctx.fillRect(elevatorX - elevatorW / 2, horizon - elevatorH, elevatorW, elevatorH);
    }

    if (state.gridX <= 300) {
      const enclosureX = width / 2 - (state.gridX - 110) * scale;
      const enclosureW = 220 * scale;
      const enclosureH = 200 * scale;

      ctx.save();
      ctx.fillStyle = '#404040';
      ctx.fillRect(enclosureX, horizon - enclosureH, enclosureW, enclosureH);

      // West Wing Ramps (X 1..110)
      ctx.fillStyle = '#4682B4';
      ctx.fillRect(enclosureX + 2 * scale, horizon - 50 * scale, 53 * scale, 45 * scale);
      ctx.fillStyle = '#8B0000';
      ctx.fillRect(enclosureX + 56 * scale, horizon - 50 * scale, 53 * scale, 45 * scale);

      // East Wing Ramps (X 111..220)
      ctx.fillStyle = '#4682B4';
      ctx.fillRect(enclosureX + 111 * scale, horizon - 50 * scale, 53 * scale, 45 * scale);
      ctx.fillStyle = '#8B0000';
      ctx.fillRect(enclosureX + 166 * scale, horizon - 50 * scale, 53 * scale, 45 * scale);

      // Brass Railing Barrier at X=220 (canonical Walls_and_Barriers accent)
      drawBrassRailingSegment(ctx, enclosureX + 220 * scale - 2, enclosureX + 220 * scale + 2, horizon - 150 * scale, 150 * scale, 16, '#DAA520');
      ctx.restore();
    }
  }

  // Deterministic Tarsis Warp Animation (zero Math.random flicker)
  if (state.isRampStep) {
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate(Math.PI / 4);
    ctx.translate(-width / 2, -height / 2);

    ctx.fillStyle = 'rgba(255, 192, 203, 0.3)';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#FFC0CB';
    for (let i = 0; i < TARSIS_WARP_SPARKS.length; i++) {
      ctx.beginPath();
      ctx.arc(TARSIS_WARP_SPARKS[i].u * width, TARSIS_WARP_SPARKS[i].v * height, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

export function handleMezzanineCollision(
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  state?: { isElevatorDoorOpen?: boolean }
): { isBlocked: boolean; wallDesc: string; msg?: string } {
  if (nextX < 0 || nextX > MEZZANINE_WIDTH || nextY < 0 || nextY > MEZZANINE_HEIGHT) {
    return { isBlocked: true, wallDesc: 'The wall of the stairway and ramps mezzanine level.' };
  }

  const inShaft = nextX >= ELEVATOR_X_MIN && nextY >= ELEVATOR_Y_MIN;
  const wasInShaft = gridX >= ELEVATOR_X_MIN && gridY >= ELEVATOR_Y_MIN;
  const crossingWestElevatorDoor =
    ((gridX < ELEVATOR_X_MIN && nextX >= ELEVATOR_X_MIN) ||
      (gridX >= ELEVATOR_X_MIN && nextX < ELEVATOR_X_MIN)) &&
    nextY >= 982 &&
    nextY <= 998;

  if (inShaft && !wasInShaft) {
    if (crossingWestElevatorDoor) {
      if (!state?.isElevatorDoorOpen) {
        return {
          isBlocked: true,
          wallDesc: 'The mezzanine elevator doors are closed. Press Interact to open the elevator.',
        };
      }
    } else {
      return {
        isBlocked: true,
        wallDesc: 'The solid steel wall of the elevator shaft blocks your path. The elevator doors face West.',
      };
    }
  }

  if (wasInShaft && !inShaft) {
    if (!crossingWestElevatorDoor) {
      return {
        isBlocked: true,
        wallDesc: 'The solid elevator wall blocks you. Exit West through the elevator doors.',
      };
    } else if (state && state.isElevatorDoorOpen === false) {
      return {
        isBlocked: true,
        wallDesc: 'The elevator doors are closed. Press Interact to open them before exiting West.',
      };
    }
  }

  if (Math.abs(nextX - RAMP_BARRIER_X) < 4 && nextY >= 976) {
    return { isBlocked: true, wallDesc: 'A sturdy brass railing.' };
  }

  return { isBlocked: false, wallDesc: '' };
}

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
  let nextXOut = nextX;
  let nextYOut = nextY;
  let msg = '';
  let isDescending = false;
  let handled = false;

  // NW Corner Wing Ramps (X 1..220, Corridor Y 950..975, Ramp Entry North Y >= 976)
  if (direction === 'North' && nextY >= 976 && gridY >= 950 && nextX <= RAMP_BARRIER_X) {
    if (nextX <= 110) {
      if (nextX <= 55) {
        msg = state.hasAnnouncedLobbyRampRide
          ? ''
          : 'You ride up the Westernmost ramp of the West Wing to the Rasta-Manor Second Floor.';
        nextArea = 'RastaManor2ndFloor';
        nextLevel = 'Sky';
        nextXOut = nextX;
        nextYOut = 960;
        handled = true;
      } else {
        msg = state.hasAnnouncedLobbyRampRide
          ? ''
          : 'You ride down the Eastern ramp of the West Wing back to the Lobby Level.';
        nextArea = 'LobbyStairwayAndRamps';
        nextLevel = 'Floor';
        nextXOut = nextX;
        nextYOut = 960;
        isDescending = true;
        handled = true;
      }
    } else if (nextX >= 166) {
      msg = state.hasAnnouncedLobbyRampRide
        ? ''
        : 'You ride down the Easternmost ramp of the East Wing back to the Lobby Level.';
      nextArea = 'LobbyStairwayAndRamps';
      nextLevel = 'Floor';
      nextXOut = nextX;
      nextYOut = 960;
      isDescending = true;
      handled = true;
    } else {
      msg = state.hasAnnouncedLobbyRampRide
        ? ''
        : 'You ride up the Western ramp of the East Wing to the Rasta-Manor Second Floor.';
      nextArea = 'RastaManor2ndFloor';
      nextLevel = 'Sky';
      nextXOut = nextX;
      nextYOut = 960;
      handled = true;
    }
  }

  // NE Corner Elevator Shaft
  if (!handled && doorwayStep === 0) {
    const enteringViaWestDoor =
      gridX < ELEVATOR_X_MIN &&
      nextX >= ELEVATOR_X_MIN &&
      nextY >= 982 &&
      nextY <= 998 &&
      direction === 'East';
    const alreadyInsideDescending =
      gridX >= ELEVATOR_X_MIN &&
      gridY >= ELEVATOR_Y_MIN &&
      (direction === 'South' || direction === 'North' || direction === 'East');

    if ((enteringViaWestDoor && state.isElevatorDoorOpen) || alreadyInsideDescending) {
      msg = 'You take the elevator down to the 1st Floor Lobby and step out onto the landing.';
      nextArea = 'LobbyStairwayAndRamps';
      nextLevel = 'Floor';
      nextXOut = 975;
      nextYOut = 990;
      isDescending = true;
      handled = true;
    }
  }

  // West Wall Archway to Narrow Dressage Gym Spectator Area
  if (!handled && doorwayStep === 0) {
    if (nextX <= 1 && nextY >= GYM_DOOR_MIN_Y && nextY <= GYM_DOOR_MAX_Y && direction === 'West') {
      msg = 'Entering the Narrow Dressage Gym spectator area.';
      nextArea = 'SpectatorArea';
      nextXOut = 495;
      nextYOut = 10;
      handled = true;
    }
  }

  if (!handled) return null;

  return {
    nextArea,
    nextX: nextXOut,
    nextY: nextYOut,
    nextLevel,
    nextDoorwayStep: 0,
    msg,
    isBlocked: false,
    shouldBark: false,
    barkMsg: '',
    barkCount: 1,
    isRampStep: false,
    isDescending,
  };
};
