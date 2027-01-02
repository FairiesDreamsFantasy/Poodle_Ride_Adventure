/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/West_Communal_Space_Mezzanine/index.tsx
 *
 * Finalized, Flattened Rasta-Manor West Communal Space Mezzanine Module.
 * Visually blends the upper stone-flagstone mezzanine balcony directly over the
 * pink-and-white checkered ceramic floor of the West Communal Space below and mirrors
 * the South archway portal to the Spectator Area walkway.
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

export const WEST_COMMUNAL_MEZZANINE_3D_SPEC: Manor3DSpec = {
  id: 'WestCommunalSpaceMezzanine',
  name: 'West Communal Space Mezzanine',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 20,
  floorPattern: 'stone_flagstone',
  floorPrimaryColor: '#c4bfb6',
  floorSecondaryColor: '#a6a095',
  wallColorDay: '#e9e4da',
  wallColorNight: '#202531',
  trimColor: '#c9a227',
  hasGlassBarrier: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#f7f5f0',
    ambientNight: '#1c212d',
    ceilingColorDay: '#e3ded4',
    ceilingColorNight: '#1a1f2a',
    lampCount: 4,
    lampColors: ['#fff4c4'],
    skylightCount: 16,
  },
  features: [
    { wall: 'South', kind: 'balcony_overlook', label: 'West Communal Space Checkered Atrium & Spectator Walkway Link', primaryColor: '#c9a227' },
    { wall: 'West', kind: 'window_row', label: 'West Grounds Panoramic Windows', primaryColor: '#b3e0ff', accentColor: '#c9a227', count: 5 },
    { wall: 'East', kind: 'archway', label: 'Grand Playground Mezzanine Archway', primaryColor: '#c9a227' },
    { wall: 'North', kind: 'pillar_row', label: 'Stone Mezzanine Pillars', primaryColor: '#d9d4cb', accentColor: '#c9a227', count: 4 },
  ],
};

export const WestCommunalSpaceMezzanine3D = createScientificManor3DModule(WEST_COMMUNAL_MEZZANINE_3D_SPEC);
export const WestCommunalSpaceMezzanine2D = createScientificManor2DModule(WEST_COMMUNAL_MEZZANINE_3D_SPEC);
export const WestCommunalSpaceMezzaninePolygons = createScientificManorPolygonModule(WEST_COMMUNAL_MEZZANINE_3D_SPEC);
export const WestCommunalSpaceMezzaninePixelations = createScientificManorPixelationModule(WEST_COMMUNAL_MEZZANINE_3D_SPEC, 4);

export const WestCommunalSpaceMezzanineAnimations = {
  name: 'West Communal Space Mezzanine Finalized Module',
  WEST_COMMUNAL_MEZZANINE_3D_SPEC,
  WestCommunalSpaceMezzanine3D,
  WestCommunalSpaceMezzanine2D,
  WestCommunalSpaceMezzaninePolygons,
  WestCommunalSpaceMezzaninePixelations,
} as const;

export function drawWestCommunalMezzanine(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
): void {
  renderManor3DScene(ctx, width, height, state, time, WEST_COMMUNAL_MEZZANINE_3D_SPEC);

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
