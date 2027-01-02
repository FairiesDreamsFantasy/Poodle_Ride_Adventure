/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/East_Communal_Space_Mezzanine/index.tsx
 *
 * Finalized, Flattened Rasta-Manor East Communal Space Mezzanine Module.
 * Visually blends the upper stone-flagstone mezzanine balcony directly over the
 * pink-and-white checkered ceramic floor of the East Communal Space below.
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

export const EAST_COMMUNAL_MEZZANINE_3D_SPEC: Manor3DSpec = {
  id: 'EastCommunalSpaceMezzanine',
  name: 'East Communal Space Mezzanine',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 20,
  floorPattern: 'stone_flagstone',
  floorPrimaryColor: '#c7c2b8',
  floorSecondaryColor: '#aba599',
  wallColorDay: '#ece8df',
  wallColorNight: '#212630',
  trimColor: '#c9a227',
  hasGlassBarrier: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#f8fafc',
    ambientNight: '#1d2230',
    ceilingColorDay: '#e6e2d8',
    ceilingColorNight: '#1b202b',
    lampCount: 4,
    lampColors: ['#fff5cc'],
    skylightCount: 16,
  },
  features: [
    { wall: 'South', kind: 'balcony_overlook', label: 'East Communal Space Pink-and-White Checkered Atrium Overlook', primaryColor: '#c9a227' },
    { wall: 'East', kind: 'window_row', label: 'East Manorsville Clerestory Windows', primaryColor: '#b3e0ff', accentColor: '#c9a227', count: 5 },
    { wall: 'North', kind: 'pillar_row', label: 'Stone Mezzanine Pillars', primaryColor: '#d9d5cc', accentColor: '#c9a227', count: 4 },
    { wall: 'West', kind: 'archway', label: 'Central Mezzanine Passage', primaryColor: '#c9a227' },
  ],
};

export const EastCommunalSpaceMezzanine3D = createScientificManor3DModule(EAST_COMMUNAL_MEZZANINE_3D_SPEC);
export const EastCommunalSpaceMezzanine2D = createScientificManor2DModule(EAST_COMMUNAL_MEZZANINE_3D_SPEC);
export const EastCommunalSpaceMezzaninePolygons = createScientificManorPolygonModule(EAST_COMMUNAL_MEZZANINE_3D_SPEC);
export const EastCommunalSpaceMezzaninePixelations = createScientificManorPixelationModule(EAST_COMMUNAL_MEZZANINE_3D_SPEC, 4);

export const EastCommunalSpaceMezzanineAnimations = {
  name: 'East Communal Space Mezzanine Finalized Module',
  EAST_COMMUNAL_MEZZANINE_3D_SPEC,
  EastCommunalSpaceMezzanine3D,
  EastCommunalSpaceMezzanine2D,
  EastCommunalSpaceMezzaninePolygons,
  EastCommunalSpaceMezzaninePixelations,
} as const;

export function drawEastCommunalMezzanine(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
): void {
  renderManor3DScene(ctx, width, height, state, time, EAST_COMMUNAL_MEZZANINE_3D_SPEC);

  // Blended Lower-Floor Atrium Overlook (Pink & White Checkered Ceramic Floor below)
  const lighting: LightingCondition =
    state.lightingMode === 'Night' ? 'Night' : state.lightingMode === 'Evening' ? 'Evening' : 'Day';
  const wellX = width * 0.24;
  const wellW = width * 0.52;
  const wellY = height * 0.66;
  const wellH = height * 0.22;
  const miniTile = Math.max(12, Math.floor(wellW / 14));

  ctx.save();
  ctx.globalAlpha = lighting === 'Night' ? 0.28 : 0.42;
  for (let x = wellX; x < wellX + wellW; x += miniTile) {
    for (let y = wellY + 6; y < wellY + wellH; y += miniTile) {
      const idx = Math.floor((x - wellX) / miniTile) + Math.floor((y - wellY) / miniTile);
      ctx.fillStyle = idx % 2 === 0 ? '#f9a8d4' : '#ffffff';
      ctx.fillRect(x, y, Math.min(miniTile, wellX + wellW - x), Math.min(miniTile, wellY + wellH - y));
    }
  }
  ctx.globalAlpha = 1;
  drawBrassRailingSegment(ctx, wellX, wellX + wellW, wellY, 14, 28, '#c9a227');
  ctx.restore();
}
