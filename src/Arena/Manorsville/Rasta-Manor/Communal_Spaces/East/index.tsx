/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/Communal_Spaces/East/index.tsx
 *
 * Finalized, Flattened Rasta-Manor East Communal Space Module.
 * Consolidates 2-D, 3-D, Polygon, and Pixelation specs aligned strictly with its
 * pink-and-white checkered ceramic floor (`pink_white_ceramic_checkered`) and
 * glazed brick walls (`BRICKS`) so 1st Floor and Mezzanine render seamlessly.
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

export const EastCommunalSpace3D = createScientificManor3DModule({
  id: 'EastCommunalSpace',
  name: 'East Communal Space 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 28,
  floorPattern: 'checkered_pink_white',
  floorPrimaryColor: '#f9a8d4',
  floorSecondaryColor: '#ffffff',
  wallColorDay: '#b35d4d',
  wallColorNight: '#2c1e1b',
  trimColor: '#c9a227',
  lighting: {
    ambientDay: '#faf8f2',
    ambientNight: '#1a1e26',
    ceilingColorDay: '#ebe6dc',
    ceilingColorNight: '#161a21',
    lampCount: 6,
    lampColors: ['#fff4cc'],
    skylightCount: 16,
  },
  features: [
    { wall: 'North', kind: 'window_row', label: 'Clerestory Windows & Gathering Benches', primaryColor: '#bae6fd', accentColor: '#c9a227', count: 5 },
    { wall: 'East', kind: 'window_row', label: 'East Manor Grounds Overlook', primaryColor: '#bae6fd', accentColor: '#c9a227', count: 4 },
    { wall: 'South', kind: 'balcony_overlook', label: 'East Communal Space Mezzanine Gallery Above', primaryColor: '#c9a227' },
  ],
});

export const EastCommunalSpace2D = createScientificManor2DModule(EastCommunalSpace3D.spec);
export const EastCommunalSpacePolygons = createScientificManorPolygonModule(EastCommunalSpace3D.spec);
export const EastCommunalSpacePixelations = createScientificManorPixelationModule(EastCommunalSpace3D.spec, 4);

export const EastCommunalSpaceAnimations = {
  name: 'East Communal Space Finalized Module',
  EastCommunalSpace3D,
  EastCommunalSpace2D,
  EastCommunalSpacePolygons,
  EastCommunalSpacePixelations,
} as const;

export function drawEastCommunalSpace(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  _time: number
): void {
  const { gridX, gridY } = state;
  const areaDims = PlaceResolverGeneralEngine.getDimensions('EastCommunalSpace');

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

  ctx.restore();
}
