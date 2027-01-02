/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/Communal_Spaces/West/index.tsx
 *
 * Finalized, Flattened Rasta-Manor West Communal Space Module.
 * Consolidates 2-D, 3-D, Polygon, Pixelation, panoramic West windows, and the Sky-level
 * South archway + Cowboy/Pony TV screen linking smoothly to the Spectator Area walkway.
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { TILES, BRICKS } from '@/src/System/Building_Blocks/BlocksConstants';
import { drawFloorTiling } from '@/src/System/Engine/Science/Graphical_Renderer/General';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const WestCommunalSpace3D = createScientificManor3DModule({
  id: 'WestCommunalSpace',
  name: 'West Communal Space 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 28,
  floorPattern: 'checkered_pink_white',
  floorPrimaryColor: '#f9a8d4',
  floorSecondaryColor: '#ffffff',
  wallColorDay: '#b35d4d',
  wallColorNight: '#2c1e1b',
  trimColor: '#c9a227',
  lighting: {
    ambientDay: '#f8f6f0',
    ambientNight: '#191d25',
    ceilingColorDay: '#e8e2d7',
    ceilingColorNight: '#151920',
    lampCount: 6,
    lampColors: ['#fff3c4'],
    skylightCount: 16,
  },
  features: [
    { wall: 'North', kind: 'furniture', label: 'Wood-Paneled Seating Alcoves', primaryColor: '#8d5524', accentColor: '#c9a227' },
    { wall: 'West', kind: 'window_row', label: '10x10 Panoramic West Manor Grounds Windows', primaryColor: '#bae6fd', accentColor: '#c9a227', count: 5 },
    { wall: 'South', kind: 'archway', label: 'Upper Spectator Area Archway & TV Screen', primaryColor: '#d4af37', accentColor: '#87CEEB' },
  ],
});

export const WestCommunalSpace2D = createScientificManor2DModule(WestCommunalSpace3D.spec);
export const WestCommunalSpacePolygons = createScientificManorPolygonModule(WestCommunalSpace3D.spec);
export const WestCommunalSpacePixelations = createScientificManorPixelationModule(WestCommunalSpace3D.spec, 4);

export const WestCommunalSpaceAnimations = {
  name: 'West Communal Space Finalized Module',
  WestCommunalSpace3D,
  WestCommunalSpace2D,
  WestCommunalSpacePolygons,
  WestCommunalSpacePixelations,
} as const;

export function drawWestCommunalSpace(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  _time: number
): void {
  const { gridX, gridY, level } = state;
  const areaDims = PlaceResolverGeneralEngine.getDimensions('WestCommunalSpace');

  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(0, 0, width, height);

  const viewScale = 0.5;
  ctx.save();
  ctx.translate(width / 2 - gridX * viewScale, height / 2 - gridY * viewScale);

  const checkered = TILES.find((t) => t.id === 'pink_white_ceramic_checkered') || TILES[0];
  drawFloorTiling(ctx, checkered, areaDims.width * viewScale, areaDims.height * viewScale, 0, 0, viewScale * 10);

  const brick = BRICKS[0];
  ctx.fillStyle = brick.color || '#b35d4d';
  ctx.fillRect(0, -10, areaDims.width * viewScale, 10);
  ctx.fillRect(0, areaDims.height * viewScale, areaDims.width * viewScale, 10);
  ctx.fillRect(-10, 0, 10, areaDims.height * viewScale);
  ctx.fillRect(areaDims.width * viewScale, 0, 10, areaDims.height * viewScale);

  // West End Panoramic Windows (10x10 intervals)
  ctx.fillStyle = 'rgba(135, 206, 235, 0.4)';
  const windowSpacing = 50 * viewScale;
  const windowWidth = 10 * viewScale;
  for (let y = 100 * viewScale; y < areaDims.height * viewScale; y += windowSpacing) {
    ctx.fillRect(-2, y, 4, windowWidth);
  }

  // Sky Level South Archway Visuals connecting to Spectator Area
  if (level === 'Sky') {
    const archX = 485 * viewScale;
    const archW = (499 - 485) * viewScale;
    const archY = 0;

    ctx.fillStyle = '#FFD700';
    ctx.font = `bold ${12 * viewScale}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('SPECTATOR AREA', archX + archW / 2, archY + 40 * viewScale);

    const tvX = archX - 5 * viewScale;
    const tvY = archY + 15 * viewScale;
    const tvW = archW + 10 * viewScale;
    const tvH = 20 * viewScale;

    ctx.fillStyle = '#333333';
    ctx.fillRect(tvX, tvY, tvW, tvH);
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(tvX + 2, tvY + 2, tvW - 4, (tvH - 4) / 2);
    ctx.fillStyle = '#228B22';
    ctx.fillRect(tvX + 2, tvY + 2 + (tvH - 4) / 2, tvW - 4, (tvH - 4) / 2);

    ctx.fillStyle = '#8B4513';
    ctx.fillRect(tvX + 5 * viewScale, tvY + 12 * viewScale, 4 * viewScale, 3 * viewScale);
    ctx.fillStyle = '#CD853F';
    ctx.fillRect(tvX + 15 * viewScale, tvY + 14 * viewScale, 4 * viewScale, 3 * viewScale);
    ctx.fillStyle = '#000000';
    ctx.fillRect(tvX + 6 * viewScale, tvY + 10 * viewScale, 2 * viewScale, 4 * viewScale);
    ctx.fillRect(tvX + 16 * viewScale, tvY + 12 * viewScale, 2 * viewScale, 4 * viewScale);
  }

  ctx.restore();
}
