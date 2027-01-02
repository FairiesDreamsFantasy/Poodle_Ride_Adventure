/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Dining_Room_Mezzanine/index.tsx
 *
 * Finalized, Flattened Rasta-Manor Dining Room Mezzanine Module.
 * Visually blends the upper mezzanine overlook with the forest-themed Grand Dining Room
 * below (showing the checkered floor atrium, tree canopy tint, and 40ft tree-trunk pillar
 * tops behind the South brass balcony railing).
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { type LightingCondition } from '@/src/System/Building_Blocks/Tiles';
import { drawBrassRailingSegment } from '@/src/System/Building_Blocks/Walls_and_Barriers';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
  renderManor3DScene,
  type Manor3DSpec,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const DINING_ROOM_MEZZANINE_3D_SPEC: Manor3DSpec = {
  id: 'DiningRoomMezzanine',
  name: 'Dining Room Mezzanine',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 20,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#8d5524',
  floorSecondaryColor: '#6f421b',
  wallColorDay: '#228B22',
  wallColorNight: '#0c2a12',
  trimColor: '#d4af37',
  hasGlassBarrier: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#fff8eb',
    ambientNight: '#112214',
    ceilingColorDay: '#ece0cc',
    ceilingColorNight: '#0b1e10',
    lampCount: 5,
    lampColors: ['#ffe9a8'],
    skylightCount: 8,
  },
  features: [
    { wall: 'South', kind: 'balcony_overlook', label: 'Overlook into Checkered Forest Grand Dining Room Below', primaryColor: '#d4af37', accentColor: '#228B22' },
    { wall: 'North', kind: 'window_row', label: 'Mezzanine Arched Forest-Canopy Windows', primaryColor: '#a8dcff', accentColor: '#d4af37', count: 4 },
    { wall: 'East', kind: 'pillar_row', label: 'Tree-Trunk Crown Columns Rising from 1st Floor', primaryColor: '#5D4037', accentColor: '#d4af37', count: 4 },
    { wall: 'West', kind: 'archway', label: 'West Gallery & Tarsis Sky Ramp Landing', primaryColor: '#d4af37' },
  ],
};

export const DiningRoomMezzanine3D = createScientificManor3DModule(DINING_ROOM_MEZZANINE_3D_SPEC);
export const DiningRoomMezzanine2D = createScientificManor2DModule(DINING_ROOM_MEZZANINE_3D_SPEC);
export const DiningRoomMezzaninePolygons = createScientificManorPolygonModule(DINING_ROOM_MEZZANINE_3D_SPEC);
export const DiningRoomMezzaninePixelations = createScientificManorPixelationModule(DINING_ROOM_MEZZANINE_3D_SPEC, 4);

export const DiningRoomMezzanineAnimations = {
  name: 'Dining Room Mezzanine Finalized Module',
  DINING_ROOM_MEZZANINE_3D_SPEC,
  DiningRoomMezzanine3D,
  DiningRoomMezzanine2D,
  DiningRoomMezzaninePolygons,
  DiningRoomMezzaninePixelations,
} as const;

export function drawDiningRoomMezzanine(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
): void {
  renderManor3DScene(ctx, width, height, state, time, DINING_ROOM_MEZZANINE_3D_SPEC);

  // Blended Lower-Floor Atrium Overlook (Checkered Tile & Forest Trunk Crowns below South Rail)
  const lighting: LightingCondition =
    state.lightingMode === 'Night' ? 'Night' : state.lightingMode === 'Evening' ? 'Evening' : 'Day';
  const wellX = width * 0.22;
  const wellW = width * 0.56;
  const wellY = height * 0.64;
  const wellH = height * 0.24;

  ctx.save();
  ctx.fillStyle = lighting === 'Night' ? 'rgba(6, 20, 10, 0.72)' : 'rgba(20, 68, 28, 0.22)';
  ctx.fillRect(wellX, wellY, wellW, wellH);

  // Subtle checkered dining floor miniature beneath glass overlook
  const miniTile = Math.max(12, Math.floor(wellW / 16));
  ctx.globalAlpha = lighting === 'Night' ? 0.26 : 0.42;
  for (let x = wellX; x < wellX + wellW; x += miniTile) {
    for (let y = wellY + 8; y < wellY + wellH; y += miniTile) {
      const idx = Math.floor((x - wellX) / miniTile) + Math.floor((y - wellY) / miniTile);
      ctx.fillStyle = idx % 2 === 0 ? '#000000' : '#ffffff';
      ctx.fillRect(x, y, Math.min(miniTile, wellX + wellW - x), Math.min(miniTile, wellY + wellH - y));
    }
  }
  ctx.globalAlpha = 1;

  // Top tips of the 40ft triangular brown tree-trunk pillars below
  ctx.fillStyle = '#5D4037';
  for (let px = wellX + 24; px < wellX + wellW - 24; px += 90) {
    ctx.beginPath();
    ctx.arc(px, wellY + 12, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brass Overlook Railing (canonical Walls_and_Barriers)
  drawBrassRailingSegment(ctx, wellX, wellX + wellW, wellY, 14, 28, '#d4af37');
  ctx.restore();
}
