/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Grand_Playgrounds_Mezzanine/index.tsx
 *
 * Finalized, Flattened Rasta-Manor Grand Playgrounds Mezzanine Module.
 * Visually blends the upper mezzanine overlook with The Grand Playground below
 * (revealing the green floral architectural rug, spiral pillar tops, and South
 * brass-railed glass overlook balustrade).
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { type LightingCondition } from '@/src/System/Building_Blocks/Tiles';
import { drawArchitecturalFloralRug } from '@/src/System/Building_Blocks/Flooring/Rugs';
import { drawBrassRailingSegment } from '@/src/System/Building_Blocks/Walls_and_Barriers';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
  renderManor3DScene,
  type Manor3DSpec,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const GRAND_PLAYGROUNDS_MEZZANINE_3D_SPEC: Manor3DSpec = {
  id: 'GrandPlaygroundsMezzanine',
  name: 'Grand Playground Mezzanine',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 22,
  floorPattern: 'ceramic_white',
  floorPrimaryColor: '#f4f7f5',
  floorSecondaryColor: '#e1ede6',
  wallColorDay: '#87CEEB',
  wallColorNight: '#172638',
  trimColor: '#2e8b57',
  hasGlassBarrier: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#f2fcf5',
    ambientNight: '#14241c',
    ceilingColorDay: '#e2f2e7',
    ceilingColorNight: '#121f19',
    lampCount: 6,
    lampColors: ['#ffffff', '#e0ffe8'],
    skylightCount: 24,
  },
  features: [
    { wall: 'South', kind: 'balcony_overlook', label: 'Grand Indoor Playground Floral Rug Overlook', primaryColor: '#d4af37', accentColor: '#228B22' },
    { wall: 'East', kind: 'archway', label: 'Sky Foyer Connecting Archway', primaryColor: '#2e8b57' },
    { wall: 'North', kind: 'window_row', label: 'Skylight Clerestory Windows', primaryColor: '#bce6ff', accentColor: '#2e8b57', count: 5 },
    { wall: 'West', kind: 'pillar_row', label: 'Spiral Playground Columns Extending Below', primaryColor: '#d4af37', accentColor: '#22c55e', count: 4 },
  ],
};

export const GrandPlaygroundsMezzanine3D = createScientificManor3DModule(GRAND_PLAYGROUNDS_MEZZANINE_3D_SPEC);
export const GrandPlaygroundsMezzanine2D = createScientificManor2DModule(GRAND_PLAYGROUNDS_MEZZANINE_3D_SPEC);
export const GrandPlaygroundsMezzaninePolygons = createScientificManorPolygonModule(GRAND_PLAYGROUNDS_MEZZANINE_3D_SPEC);
export const GrandPlaygroundsMezzaninePixelations = createScientificManorPixelationModule(GRAND_PLAYGROUNDS_MEZZANINE_3D_SPEC, 4);

export const GrandPlaygroundsMezzanineAnimations = {
  name: 'Grand Playgrounds Mezzanine Finalized Module',
  GRAND_PLAYGROUNDS_MEZZANINE_3D_SPEC,
  GrandPlaygroundsMezzanine3D,
  GrandPlaygroundsMezzanine2D,
  GrandPlaygroundsMezzaninePolygons,
  GrandPlaygroundsMezzaninePixelations,
} as const;

export function drawGrandPlaygroundsMezzanine(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
): void {
  renderManor3DScene(ctx, width, height, state, time, GRAND_PLAYGROUNDS_MEZZANINE_3D_SPEC);

  // Blended Lower-Floor Playground Overlook (Floral Rug & Spiral Column Crowns)
  const lighting: LightingCondition =
    state.lightingMode === 'Night' ? 'Night' : state.lightingMode === 'Evening' ? 'Evening' : 'Day';
  const wellX = width * 0.2;
  const wellW = width * 0.6;
  const wellY = height * 0.65;
  const wellH = height * 0.24;

  ctx.save();
  ctx.globalAlpha = lighting === 'Night' ? 0.35 : 0.48;
  drawArchitecturalFloralRug(ctx, wellX, wellY + 6, wellW, wellH - 6, 'playground_floral_rug_green', lighting, 90);
  ctx.globalAlpha = 1;

  // Gold/red/green spiral pillar tops visible around the overlook perimeter
  const spiralColors = ['#d4af37', '#ff0000', '#008000'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = spiralColors[i % spiralColors.length];
    ctx.beginPath();
    ctx.arc(wellX + 40 + i * ((wellW - 80) / 3), wellY + 12, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  drawBrassRailingSegment(ctx, wellX, wellX + wellW, wellY, 14, 28, '#d4af37');
  ctx.restore();
}
