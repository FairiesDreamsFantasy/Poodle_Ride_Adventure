/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Spectator_Area/index.tsx
 *
 * Finalized, Flattened Rasta-Manor Spectator Area Module (25 ft above Narrow Dressage Gym).
 * Visually blends the 20-foot glass-floored perimeter walkway directly over the
 * Narrow Dressage Gym arena below, using System/Building_Blocks/ & System/Items/Objects/:
 * - Barriers: 10ft climb-resistant barred safety fence (`drawBarredSafetyFence`)
 * - Furniture: Long ergonomic blue/black spectator benches (`drawSpectatorBench2D`)
 * - Glass & Metal: `GLASS_BLOCKS` + `METAL_BARS`
 */

import type { Direction, GameState } from '@/src/System/Engine/Core/Types';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import type { TransitionResult } from '@/src/System/Engine/Transitions';
import { TILES, GLASS_BLOCKS, METAL_BARS } from '@/src/System/Building_Blocks/BlocksConstants';
import { drawBarredSafetyFence } from '@/src/System/Building_Blocks/Walls_and_Barriers';
import { drawSpectatorBench2D } from '@/src/System/Items/Objects/Furniture';
import { drawFloorTiling } from '@/src/System/Engine/Science/Graphical_Renderer/General';
import {
  SPECTATOR_WIDTH,
  SPECTATOR_HEIGHT,
  WALKWAY_WIDTH,
  BENCH_WIDTH,
  TO_MEZZANINE_X_MIN,
  TO_MEZZANINE_X_MAX,
  TO_MEZZANINE_Y,
  TO_WEST_COMMUNAL_X_MIN,
  TO_WEST_COMMUNAL_X_MAX,
  TO_WEST_COMMUNAL_Y,
  SPECTATOR_DESCRIPTIONS,
} from '@/src/System/Registry/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Spectator_Area';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export {
  SPECTATOR_WIDTH,
  SPECTATOR_HEIGHT,
  WALKWAY_WIDTH,
  BENCH_WIDTH,
  TO_MEZZANINE_X_MIN,
  TO_MEZZANINE_X_MAX,
  TO_MEZZANINE_Y,
  TO_WEST_COMMUNAL_X_MIN,
  TO_WEST_COMMUNAL_X_MAX,
  TO_WEST_COMMUNAL_Y,
  SPECTATOR_DESCRIPTIONS,
};

export const SpectatorArea3D = createScientificManor3DModule({
  id: 'SpectatorArea',
  name: 'Spectator Area Mezzanine 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 20,
  floorPattern: 'ceramic_white',
  floorPrimaryColor: '#a8d5ec',
  floorSecondaryColor: '#7eb8d6',
  wallColorDay: '#b35d4d',
  wallColorNight: '#2c1e1b',
  trimColor: '#d4af37',
  hasGlassBarrier: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#f8fafc',
    ambientNight: '#18202c',
    ceilingColorDay: '#e5e7eb',
    ceilingColorNight: '#111827',
    lampCount: 6,
    lampColors: ['#ffffff', '#ffe6b8'],
    skylightCount: 16,
  },
  features: [
    { wall: 'South', kind: 'archway', label: 'Southwest Mezzanine Archway & TV Screen', primaryColor: '#d4af37' },
    { wall: 'North', kind: 'archway', label: 'West Communal Space Mezzanine Archway', primaryColor: '#d4af37' },
    { wall: 'Center', kind: 'balcony_overlook', label: '20ft Glass-Floored Overlook of Narrow Dressage Gym Below', primaryColor: '#bae6fd', accentColor: '#c0c0c0' },
  ],
});

export const SpectatorArea2D = createScientificManor2DModule(SpectatorArea3D.spec);
export const SpectatorAreaPolygons = createScientificManorPolygonModule(SpectatorArea3D.spec);
export const SpectatorAreaPixelations = createScientificManorPixelationModule(SpectatorArea3D.spec, 4);

const clampToRoom = (value: number, maxDim: number, margin = 10): number =>
  Math.max(margin, Math.min(maxDim - margin, value));

export function drawSpectatorArea(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  _time: number
): void {
  const dims = PlaceResolverGeneralEngine.getDimensions('SpectatorArea');
  const roomW = dims.width || SPECTATOR_WIDTH;
  const roomH = dims.height || SPECTATOR_HEIGHT;
  const viewScale = Math.min(width / roomW, height / roomH) * 0.95;
  const offsetX = (width - roomW * viewScale) / 2;
  const offsetY = (height - roomH * viewScale) / 2;

  // Blended Lower Arena Floor: Dressage Gym hardwood & white gallop lines visible beneath glass walkway
  ctx.save();
  ctx.translate(offsetX, offsetY);
  const hardwood = TILES.find((t) => t.id === 'hardwood_plank') || TILES[0];
  ctx.globalAlpha = 0.42;
  drawFloorTiling(ctx, hardwood, roomW * viewScale, roomH * viewScale, 0, 0, Math.max(4, viewScale * 10));
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.setLineDash([10, 6]);
  ctx.lineWidth = 1.2;
  for (let x = 100; x < roomW; x += 200) {
    ctx.beginPath();
    ctx.moveTo(x * viewScale, 0);
    ctx.lineTo(x * viewScale, roomH * viewScale);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();

  // Darken arena drop well slightly to convey 25ft elevation
  ctx.fillStyle = 'rgba(10, 14, 22, 0.48)';
  ctx.fillRect(
    offsetX + WALKWAY_WIDTH * viewScale,
    offsetY + WALKWAY_WIDTH * viewScale,
    (roomW - 2 * WALKWAY_WIDTH) * viewScale,
    (roomH - 2 * WALKWAY_WIDTH) * viewScale
  );

  // 20ft Glass-Floored Perimeter Walkway (canonical GLASS_BLOCKS)
  const glassSquare = GLASS_BLOCKS.find((g) => g.id === 'glass_square_2x2');
  ctx.fillStyle = glassSquare?.color || 'rgba(100, 150, 200, 0.22)';
  ctx.fillRect(offsetX, offsetY, roomW * viewScale, WALKWAY_WIDTH * viewScale);
  ctx.fillRect(offsetX, offsetY + (roomH - WALKWAY_WIDTH) * viewScale, roomW * viewScale, WALKWAY_WIDTH * viewScale);
  ctx.fillRect(offsetX, offsetY, WALKWAY_WIDTH * viewScale, roomH * viewScale);
  ctx.fillRect(offsetX + (roomW - WALKWAY_WIDTH) * viewScale, offsetY, WALKWAY_WIDTH * viewScale, roomH * viewScale);

  ctx.strokeStyle = 'rgba(200, 230, 255, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let x = 0; x <= roomW; x += 50) {
    if (x <= WALKWAY_WIDTH || x >= roomW - WALKWAY_WIDTH) {
      ctx.moveTo(offsetX + x * viewScale, offsetY);
      ctx.lineTo(offsetX + x * viewScale, offsetY + roomH * viewScale);
    } else {
      ctx.moveTo(offsetX + x * viewScale, offsetY);
      ctx.lineTo(offsetX + x * viewScale, offsetY + WALKWAY_WIDTH * viewScale);
      ctx.moveTo(offsetX + x * viewScale, offsetY + (roomH - WALKWAY_WIDTH) * viewScale);
      ctx.lineTo(offsetX + x * viewScale, offsetY + roomH * viewScale);
    }
  }
  for (let y = 0; y <= roomH; y += 50) {
    if (y <= WALKWAY_WIDTH || y >= roomH - WALKWAY_WIDTH) {
      ctx.moveTo(offsetX, offsetY + y * viewScale);
      ctx.lineTo(offsetX + roomW * viewScale, offsetY + y * viewScale);
    } else {
      ctx.moveTo(offsetX, offsetY + y * viewScale);
      ctx.lineTo(offsetX + WALKWAY_WIDTH * viewScale, offsetY + y * viewScale);
      ctx.moveTo(offsetX + (roomW - WALKWAY_WIDTH) * viewScale, offsetY + y * viewScale);
      ctx.lineTo(offsetX + roomW * viewScale, offsetY + y * viewScale);
    }
  }
  ctx.stroke();

  // Long Blue & Black Ergonomic Benches (canonical Furniture)
  drawSpectatorBench2D(ctx, offsetX + 5 * viewScale, offsetY + 2 * viewScale, (roomW - 10) * viewScale, BENCH_WIDTH * viewScale, '#1e3a5f');
  drawSpectatorBench2D(
    ctx,
    offsetX + 5 * viewScale,
    offsetY + (roomH - BENCH_WIDTH - 2) * viewScale,
    (roomW - 10) * viewScale,
    BENCH_WIDTH * viewScale,
    '#1e3a5f'
  );

  // 10ft Climb-Resistant Safety Barrier (canonical Walls_and_Barriers)
  const brassBar = METAL_BARS.find((m) => m.id === 'brass_bar_10ft');
  drawBarredSafetyFence(
    ctx,
    offsetX + WALKWAY_WIDTH * viewScale,
    offsetY + WALKWAY_WIDTH * viewScale,
    (roomW - 2 * WALKWAY_WIDTH) * viewScale,
    (roomH - 2 * WALKWAY_WIDTH) * viewScale,
    brassBar?.color || '#c0c0c0'
  );

  // Live Rider Marker
  const playerX = offsetX + state.gridX * viewScale;
  const playerY = offsetY + (roomH - state.gridY) * viewScale;
  ctx.fillStyle = '#ffcc00';
  ctx.beginPath();
  ctx.arc(playerX, playerY, Math.max(4, 8 * viewScale), 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = `${Math.max(10, 24 * viewScale)}px "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('SPECTATOR PERIMETER WALKWAY (OVERLOOKING NARROW DRESSAGE GYM)', width / 2, offsetY + Math.max(20, 60 * viewScale));
}

export const handleSpectatorAreaTransitions = (
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  _doorwayStep: number,
  state: GameState
): TransitionResult | null => {
  const dims = PlaceResolverGeneralEngine.getDimensions('SpectatorArea');
  const roomW = dims.width || SPECTATOR_WIDTH;
  const roomH = dims.height || SPECTATOR_HEIGHT;
  let nextArea = state.area;
  let nextLevel = level;
  let nextXOut = nextX;
  let nextYOut = nextY;
  let msg = '';
  let isBlocked = false;
  let wallDesc = '';
  let handled = false;

  if (nextX < 0 || nextX > roomW || nextY < 0 || nextY > roomH) {
    if (nextY <= 0 && nextX >= TO_MEZZANINE_X_MIN && nextX <= TO_MEZZANINE_X_MAX && direction === 'South') {
      const mezzDims = PlaceResolverGeneralEngine.getDimensions('SouthwestMezzanineStairwayAndRamps');
      msg = 'You exit to the Southwest Mezzanine stairway.';
      nextArea = 'SouthwestMezzanineStairwayAndRamps';
      nextXOut = 10;
      nextYOut = Math.floor(mezzDims.height / 2);
      nextLevel = 'Floor';
      handled = true;
    } else if (nextY >= roomH && nextX >= TO_WEST_COMMUNAL_X_MIN && nextX <= TO_WEST_COMMUNAL_X_MAX && direction === 'North') {
      const communalDims = PlaceResolverGeneralEngine.getDimensions('WestCommunalSpace');
      msg = 'You enter the West Communal Space mezzanine.';
      nextArea = 'WestCommunalSpace';
      nextXOut = clampToRoom(nextX, communalDims.width);
      nextYOut = 10;
      nextLevel = 'Sky';
      handled = true;
    } else {
      isBlocked = true;
      wallDesc = 'The wall is sturdy brick with a smooth glaze.';
      handled = true;
    }
  }

  const isInPerimeter =
    nextX <= WALKWAY_WIDTH ||
    nextX >= roomW - WALKWAY_WIDTH ||
    nextY <= WALKWAY_WIDTH ||
    nextY >= roomH - WALKWAY_WIDTH;
  if (!isInPerimeter && !handled) {
    isBlocked = true;
    wallDesc = 'Collision with the climb-resistant barred fence separating you from the main arena floor.';
    handled = true;
  }

  if (isInPerimeter && !handled) {
    const isAtSouthGap = nextX >= TO_MEZZANINE_X_MIN && nextX <= TO_MEZZANINE_X_MAX && nextY <= WALKWAY_WIDTH;
    const isAtNorthGap = nextX >= TO_WEST_COMMUNAL_X_MIN && nextX <= TO_WEST_COMMUNAL_X_MAX && nextY >= roomH - WALKWAY_WIDTH;
    const onBench =
      nextX <= BENCH_WIDTH ||
      nextX >= roomW - BENCH_WIDTH ||
      nextY <= BENCH_WIDTH ||
      nextY >= roomH - BENCH_WIDTH;

    if (onBench && !isAtSouthGap && !isAtNorthGap) {
      isBlocked = true;
      wallDesc = 'You bump into a long blue and black spectator bench with an integrated food table.';
      handled = true;
    }
  }

  if (!handled && !isBlocked) return null;

  return {
    nextArea,
    nextX: isBlocked ? gridX : nextXOut,
    nextY: isBlocked ? gridY : nextYOut,
    nextLevel,
    nextDoorwayStep: 0,
    msg: msg || wallDesc,
    isBlocked,
    shouldBark: false,
    barkMsg: '',
    barkCount: 0,
    isRampStep: false,
    isDescending: false,
  };
};
